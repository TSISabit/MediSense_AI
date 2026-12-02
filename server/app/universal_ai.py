import os
import json
from google import genai
from google.genai import types
from pydantic import BaseModel

class BiomarkerItem(BaseModel):
    test: str
    value: float
    unit: str
    min: float
    max: float
    status: str  # "LOW", "HIGH", or "NORMAL"
    description: str
    interpretation: str

class ClinicalInsight(BaseModel):
    category: str
    confidence: float
    detailed_explanation: str
    possible_conditions: list[str]
    recommendations: list[str]

class UniversalReportSchema(BaseModel):
    report_type: str
    findings: list[BiomarkerItem]
    ml_insight: ClinicalInsight

def get_client():
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        return None
    return genai.Client(api_key=api_key)

def resolve_valid_models(client) -> list[str]:
    """API Key-এর জন্য যেসব মডেল আসলেই সচল আছে সেগুলোর লিস্ট বের করে"""
    models = []
    try:
        for m in client.models.list():
            actions = getattr(m, "supported_actions", []) or []
            name = m.name.replace("models/", "")
            if "generateContent" in actions and "gemini" in name.lower():
                models.append(name)
    except Exception as e:
        print(f"List models error: {e}")

    # যদি লিস্ট খালি আসে তবে সম্ভাব্য সব মডেল ক্রমানুসারে চেষ্টা করবে
    fallbacks = ["gemini-3.8-flash", "gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash"]
    for f in fallbacks:
        if f not in models:
            models.append(f)
    return models

SYSTEM_PROMPT = """
You are MediSense AI, an expert clinical diagnostic report and handwritten prescription interpreter.
Analyze the provided medical document (printed lab report, smartphone photo, or handwritten doctor's note/report) for a {age}-year-old {gender} patient.

Tasks:
1. Read EVERY SINGLE test/biomarker carefully—whether typed or handwritten (e.g., TSH, Free T3, Free T4, Total Cholesterol, Triglycerides, LDL, HDL, CBC, HbA1c, Creatinine, SGPT, etc.).
2. For numeric tests: extract exact `value`, `unit`, and biological sex-calibrated `min` & `max` reference ranges. Set `status` to "LOW", "HIGH", or "NORMAL".
3. For qualitative/handwritten findings: set `value`=1 (if abnormal/positive) or 0 (if normal), `min`=0, `max`=0, `unit`="Qualitative", `status`="HIGH" or "NORMAL".
4. Provide clear `description`, `interpretation`, `category`, `detailed_explanation`, `possible_conditions`, and `recommendations`.
"""

def analyze_file_multimodal(file_bytes: bytes, mime_type: str, age: int, gender: str) -> dict | None:
    client = get_client()
    if not client:
        print("ERROR: GEMINI_API_KEY not found in environment!")
        return None

    prompt = SYSTEM_PROMPT.format(age=age, gender=gender)
    last_error = ""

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
                    response_schema=UniversalReportSchema,
                    temperature=0.1,
                ),
            )
            if response.text:
                parsed = json.loads(response.text)
                return {
                    "patient": {"age": age, "gender": gender},
                    "report_type": parsed.get("report_type", "Medical Diagnostic Report"),
                    "findings": parsed.get("findings", []),
                    "ml_insight": parsed["ml_insight"],
                }
        except Exception as e:
            last_error = f"{model_name}: {str(e)}"
            print(f"Failed with {last_error}")
            continue

    raise RuntimeError(f"All Gemini models failed. Last error -> {last_error}")