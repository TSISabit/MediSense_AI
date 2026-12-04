"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import ResultCard from "@/components/ResultCard";
import ReportChat from "@/components/ReportChat";
import HowItWorks from "@/components/HowItWorks";
import { AnalysisResponse } from "@/types/report";
import {
  BrainCircuit,
  FileText,
  Loader2,
  Sparkles,
  UploadCloud,
  AlertCircle,
  Stethoscope,
  CheckCircle,
} from "lucide-react";

const SAMPLE_REPORT_TEXT = `COMPREHENSIVE MULTI-ORGAN DIAGNOSTIC REPORT
Hemoglobin: 10.2 g/dL
WBC: 12,800 /µL
Platelet: 240,000 /µL
Fasting Glucose: 158 mg/dL
Creatinine: 1.1 mg/dL
SGPT (ALT): 68 U/L
Total Cholesterol: 225 mg/dL
TSH: 5.4 mIU/L`;

export default function HomePage() {
  const [file, setFile] = useState<File | null>(null);
  const [age, setAge] = useState<number>(28);
  const [gender, setGender] = useState<"Male" | "Female">("Male");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResponse | null>(null);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8001";

  // পেইজ ওপেন করার সাথে সাথেই Render সার্ভারকে ব্যাকগ্রাউন্ডে জাগিয়ে রাখবে
  useEffect(() => {
    fetch(`${apiUrl}/`).catch(() => {});
  }, [apiUrl]);

  const compressImage = (imageFile: File): Promise<File> => {
    return new Promise((resolve) => {
      if (!imageFile.type.startsWith("image/")) {
        resolve(imageFile);
        return;
      }
      const img = new Image();
      const url = URL.createObjectURL(imageFile);
      img.onload = () => {
        URL.revokeObjectURL(url);
        const MAX_WIDTH = 1280;
        let width = img.width;
        let height = img.height;

        if (width > MAX_WIDTH) {
          height = Math.round((height * MAX_WIDTH) / width);
          width = MAX_WIDTH;
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(new File([blob], "report.jpg", { type: "image/jpeg" }));
            } else {
              resolve(imageFile);
            }
          },
          "image/jpeg",
          0.8,
        );
      };
      img.onerror = () => resolve(imageFile);
      img.src = url;
    });
  };

  const fileToBase64 = (targetFile: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(targetFile);
    });
  };

  const handleFileAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError(
        "Please upload any medical report (PDF or Image), or click 'Try Multi-Disease Demo'.",
      );
      return;
    }

    setLoading(true);
    setError(null);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 35000);

    try {
      const processedFile = await compressImage(file);
      const base64String = await fileToBase64(processedFile);

      const res = await fetch(`${apiUrl}/api/analyze-base64`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          file_base64: base64String,
          mime_type: processedFile.type || "image/jpeg",
          age,
          gender,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Failed to analyze the uploaded report.");
      }
      setResult(data);
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") {
        setError(
          "Server took too long (Render cold start). Please click 'Analyze Uploaded Report' one more time now that the server is awake!",
        );
      } else {
        setError(
          err instanceof Error ? err.message : "Server connection failed.",
        );
      }
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  const handleSampleDemo = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${apiUrl}/api/analyze-text`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: SAMPLE_REPORT_TEXT, age, gender }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Sample analysis failed.");
      }
      setResult(data);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Could not connect to AI backend.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {/* ১. Hero Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-teal-100/80 px-3.5 py-1 text-xs font-semibold text-teal-800">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Universal Multimodal Medical Report AI</span>
          </div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Understand Any Medical Report in Seconds
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            Upload any diagnostic report—CBC, Diabetes, Liver, Kidney, Thyroid,
            Lipid, Urine, or Imaging PDF/Photo. MediSense AI detects
            abnormalities, explains clinical findings, and answers your
            questions.
          </p>
        </div>

        {/* ২. ইন্ট্রো সেকশন (আপলোড বক্সের ঠিক উপরে) */}
        {!result && <HowItWorks />}

        {/* ৩. রিপোর্ট আপলোড বক্স */}
        <div className="mx-auto mt-10 max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <form onSubmit={handleFileAnalyze} className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Patient Age
                </label>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Biological Sex (For Reference Range)
                </label>
                <select
                  value={gender}
                  onChange={(e) =>
                    setGender(e.target.value as "Male" | "Female")
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>
            </div>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-8 text-center transition hover:border-teal-500 hover:bg-teal-50/30">
              <UploadCloud className="h-10 w-10 text-teal-600" />
              <span className="mt-3 text-sm font-semibold text-slate-800">
                {file
                  ? file.name
                  : "Click to upload any medical report (PDF, JPG, PNG, WEBP)"}
              </span>
              <span className="mt-1 text-xs text-slate-500">
                Supports lab reports, blood panels, imaging summaries, and clear
                smartphone photos
              </span>
              <input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.webp"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="hidden"
              />
            </label>

            {error && (
              <div className="flex items-center gap-2 rounded-xl bg-red-50 p-3.5 text-sm text-red-700">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="submit"
                disabled={loading}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <FileText className="h-4 w-4" />
                )}
                <span>
                  {loading ? "Analyzing Report..." : "Analyze Uploaded Report"}
                </span>
              </button>

              <button
                type="button"
                onClick={handleSampleDemo}
                disabled={loading}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
              >
                <BrainCircuit className="h-4 w-4 text-teal-600" />
                <span>Try Multi-Disease Demo</span>
              </button>
            </div>
          </form>
        </div>

        {/* ৪. অ্যানালাইসিস রেজাল্ট ও চ্যাটবট */}
        {result && (
          <section className="mx-auto mt-10 max-w-4xl space-y-6">
            {/* AI Clinical Summary & Explanation Banner */}
            <div className="rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 p-6 text-white shadow-md sm:p-7">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-400">
                    <BrainCircuit className="h-4 w-4" />
                    <span>{result.report_type || "Clinical AI Analysis"}</span>
                  </div>
                  <h2 className="mt-1 text-2xl font-bold">
                    {result.ml_insight.category}
                  </h2>
                  <p className="mt-1 text-xs text-slate-300">
                    Patient: {result.patient.age} yrs, {result.patient.gender} •
                    AI Confidence:{" "}
                    <span className="font-semibold text-teal-300">
                      {result.ml_insight.confidence}%
                    </span>
                  </p>
                </div>
                <div className="rounded-xl bg-white/10 px-4 py-2.5 text-xs text-slate-200 backdrop-blur-sm">
                  <strong>Disclaimer:</strong> Informational screening only, not
                  a clinical diagnosis.
                </div>
              </div>

              {result.ml_insight.detailed_explanation && (
                <p className="mt-4 rounded-xl bg-white/5 p-4 text-sm leading-relaxed text-slate-200">
                  {result.ml_insight.detailed_explanation}
                </p>
              )}

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {result.ml_insight.possible_conditions &&
                  result.ml_insight.possible_conditions.length > 0 && (
                    <div className="rounded-xl bg-white/5 p-4">
                      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
                        <Stethoscope className="h-4 w-4" />
                        <span>Detected Patterns / Conditions</span>
                      </div>
                      <ul className="mt-2 space-y-1 text-xs text-slate-200">
                        {result.ml_insight.possible_conditions.map(
                          (cond, i) => (
                            <li key={i}>• {cond}</li>
                          ),
                        )}
                      </ul>
                    </div>
                  )}

                {result.ml_insight.recommendations &&
                  result.ml_insight.recommendations.length > 0 && (
                    <div className="rounded-xl bg-white/5 p-4">
                      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                        <CheckCircle className="h-4 w-4" />
                        <span>Recommended Next Steps</span>
                      </div>
                      <ul className="mt-2 space-y-1 text-xs text-slate-200">
                        {result.ml_insight.recommendations.map((rec, i) => (
                          <li key={i}>• {rec}</li>
                        ))}
                      </ul>
                    </div>
                  )}
              </div>
            </div>

            {/* Biomarker Cards Grid */}
            {result.findings.length > 0 && (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {result.findings.map((item, index) => (
                  <ResultCard key={`${item.test}-${index}`} finding={item} />
                ))}
              </div>
            )}

            {/* Context-Aware AI Chatbot */}
            <ReportChat result={result} />
          </section>
        )}
      </main>
    </div>
  );
}