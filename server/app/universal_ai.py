import os
import json
import re
from google import genai
from google.genai import types

def get_client():
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        return None
    return genai.Client(api_key=api_key)

def resolve_valid_models(client) -> list[str]:
    models = []
    try:
        for m in client.models.list():
            actions = getattr(m, "supported_actions", []) or []
            name = m.name.replace("models/", "")
            if "generateContent" in actions and "flash" in name.lower():
                models.append(name)
    except Exception:
        pass

    fallbacks = ["gemini-3.8-flash", "gemini-2.5-flash", "gemini-2.0-flash"]
    for f in fallbacks:
        if f not in models:
            models.append(f)
    return models

SYSTEM_PROMPT = """
You are MediSense AI, an expert clinical diagnostic report and handwritten prescription interpreter.
Analyze the provided medical document (printed lab report, smartphone photo, or handwritten note) for a {age}-year-old {gender} patient.

Extract EVERY SINGLE biomarker/test present in the document (e.g., TSH, Free T3, Free T4, Total Cholesterol, Triglycerides, LDL, HDL, CBC, HbA1c, Creatinine, SGPT, Ultrasound findings, etc.).

Return ONLY a valid JSON object matching this exact structure (no markdown, no extra text):
{{
  "report_type": "string (e.g. Ultrasound Report)",
  "findings": [
    {{
      "test": "string (exact test name)",
      "value": 0.0,
      "unit": "string",
      "min": 0.0,
      "max": 0.0,
      "status": "LOW or HIGH or NORMAL",
      "description": "short plain-language description of what this test measures",
      "interpretation": "clear clinical interpretation in English",
      "interpretation_bn": "clear, natural Bangladeshi Bangla interpretation of this test value"
    }}
  ],
  "ml_insight": {{
    "category": "Primary clinical pattern in English",
    "category_bn": "Primary clinical pattern in natural Bangladeshi Bangla",
    "confidence": 94.5,
    "detailed_explanation": "Clear 3-4 sentence explanation of the overall report in English.",
    "detailed_explanation_bn": "Clear 3-4 sentence explanation of the overall report in natural Bangladeshi Bangla.",
    "possible_conditions": ["Condition 1 in English"],
    "possible_conditions_bn": ["সম্ভাব্য অবস্থা ১ বাংলায়"],
    "recommendations": ["Actionable step 1 in English", "Actionable step 2 in English"],
    "recommendations_bn": ["করণীয় পরামর্শ ১ সহজ বাংলায়", "করণীয় পরামর্শ ২ সহজ বাংলায়"]
  }}
}}

Rules:
- For qualitative/handwritten findings (e.g. Normal Pelvic Ultrasound, Dengue NS1: Positive), set value=1 (if abnormal/positive) or 0 (if normal), min=0, max=0, unit="Qualitative", status="HIGH" or "NORMAL".
- Use biological sex-calibrated normal reference ranges for a {age}-year-old {gender}.
- Ensure all `_bn` fields are written in warm, easy-to-understand Bangladeshi Bangla (avoid overly complex Sanskritized words).
"""

def _parse_json_safe(text: str) -> dict:
    cleaned = re.sub(r"^```(?:json)?\s*|\s*```$", "", text.strip(), flags=re.MULTILINE)
    return json.loads(cleaned)

def analyze_file_multimodal(file_bytes: bytes, mime_type: str, age: int, gender: str) -> dict | None:
    client = get_client()
    if not client:
        return None

    prompt = SYSTEM_PROMPT.format(age=age, gender=gender)

    for model_name in resolve_valid_models(client):
        try:
            response = client.models.generate_content(
                model=model_name,
                contents=[
                    types.Part.from_bytes(data=file_bytes, mime_type=mime_type),
                    prompt,
                ],
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    temperature=0.1,
                ),
            )
            if response.text:
                parsed = _parse_json_safe(response.text)
                return {
                    "patient": {"age": age, "gender": gender},
                    "report_type": parsed.get("report_type", "Medical Diagnostic Report"),
                    "findings": parsed.get("findings", []),
                    "ml_insight": parsed["ml_insight"],
                }
        except Exception as e:
            print(f"Multimodal failed on {model_name}: {e}")
            continue

    return None

def analyze_text_universal(raw_text: str, age: int, gender: str) -> dict | None:
    client = get_client()
    if not client:
        return None

    prompt = SYSTEM_PROMPT.format(age=age, gender=gender) + f"\n\nReport Text:\n\"\"\"{raw_text}\"\"\""

    for model_name in resolve_valid_models(client):
        try:
            response = client.models.generate_content(
                model=model_name,
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    temperature=0.1,
                ),
            )
            if response.text:
                parsed = _parse_json_safe(response.text)
                return {
                    "patient": {"age": age, "gender": gender},
                    "report_type": parsed.get("report_type", "Medical Diagnostic Report"),
                    "findings": parsed.get("findings", []),
                    "ml_insight": parsed["ml_insight"],
                }
        except Exception as e:
            print(f"Text failed on {model_name}: {e}")
            continue

    return None