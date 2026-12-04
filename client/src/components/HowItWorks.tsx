"use client";

import React from "react";
import { UploadCloud, Cpu, MessageSquareText, ShieldCheck } from "lucide-react";

const steps = [
  {
    step: "01",
    title: "Upload Any Medical Report",
    titleBn: "যেকোনো মেডিকেল রিপোর্ট আপলোড করুন",
    desc: "Upload a PDF, clear smartphone photo, or even handwritten clinical notes—no manual typing required.",
    descBn:
      "রিপোর্টের PDF, পরিষ্কার ছবি অথবা হাতে লেখা প্রেসক্রিপশন আপলোড করুন—আলাদা করে টাইপ করতে হবে না।",
    icon: <UploadCloud className="w-5 h-5 text-teal-600" />,
  },
  {
    step: "02",
    title: "Multimodal AI & Range Calibration",
    titleBn: "AI বিশ্লেষণ ও রেঞ্জ নির্ধারণ",
    desc: "Gemini Vision extracts every biomarker and calibrates Low, Optimal, and High ranges based on age and sex.",
    descBn:
      "AI প্রতিটি টেস্টের মান পড়ে বয়স ও লিঙ্গ অনুযায়ী Low, Optimal এবং High রেঞ্জ নির্ণয় করে।",
    icon: <Cpu className="w-5 h-5 text-teal-600" />,
  },
  {
    step: "03",
    title: "Ask in Bangla or English",
    titleBn: "বাংলা বা ইংরেজিতে প্রশ্ন করুন",
    desc: "Chat directly with MediSense AI to get plain-language explanations, dietary tips, and specialist guidance.",
    descBn:
      "রিপোর্ট নিয়ে যেকোনো প্রশ্ন চ্যাটবটে করুন এবং সহজ ব্যাখ্যা, খাদ্যাভ্যাস ও ডাক্তারের পরামর্শ জানুন।",
    icon: <MessageSquareText className="w-5 h-5 text-teal-600" />,
  },
];

const supportedPanels = [
  "Blood & CBC (রক্তের পরীক্ষা)",
  "Diabetes & HbA1c (ডায়াবেটিস)",
  "Thyroid & Hormones (থাইরয়েড ও হরমোন)",
  "Lipid / Cholesterol (কোলেস্টেরল)",
  "Liver & Kidney (লিভার ও কিডনি)",
  "Ultrasound, X-Ray, CT & MRI (ইমেজিং)",
  "ECG & Echocardiogram (হার্টের পরীক্ষা)",
  "Urine, Stool & Culture (ইউরিন ও কালচার)",
  "Vitamins & Electrolytes (ভিটামিন ও মিনারেল)",
  "Handwritten Prescriptions (হাতে লেখা প্রেসক্রিপশন)",
];

export default function HowItWorks() {
  return (
    <section className="my-10 space-y-8">
      {/* 3-Step Workflow */}
      <div>
        <div className="text-center mb-8">
          <span className="inline-block px-3 py-1 rounded-full bg-teal-50 text-teal-700 text-xs font-semibold border border-teal-100">
            HOW MEDISENSE AI WORKS • যেভাবে কাজ করে
          </span>
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mt-2">
            From Complex Lab Report to Clear Insights in 3 Steps
          </h2>
          <p className="text-sm md:text-base font-medium text-teal-700 mt-1">
            জটিল মেডিকেল রিপোর্ট থেকে মাত্র ৩ ধাপে সহজ ও পরিষ্কার ব্যাখ্যা
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {steps.map((item) => (
            <div
              key={item.step}
              className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs hover:shadow-md transition-all"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-11 h-11 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center">
                  {item.icon}
                </div>
                <span className="text-xs font-bold text-slate-300 tracking-widest">
                  STEP {item.step}
                </span>
              </div>
              <h3 className="font-bold text-slate-900 text-base">
                {item.title}
              </h3>
              <p className="text-xs font-semibold text-teal-700 mt-0.5 mb-2.5">
                {item.titleBn}
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                {item.desc}
              </p>
              <p className="text-xs text-slate-500 leading-relaxed mt-1.5 pt-1.5 border-t border-slate-100">
                {item.descBn}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Supported Reports & Privacy Banner */}
      {/* Universal Support & Privacy Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <h3 className="font-bold text-slate-900 text-lg">
              Supports All Medical Reports • সব ধরনের মেডিকেল রিপোর্ট সাপোর্ট
              করে
            </h3>
            <p className="text-sm text-slate-500 mt-0.5">
              From routine blood tests to imaging notes and handwritten
              prescriptions—upload any report from any lab. (যেকোনো ল্যাবের
              প্রিন্টেড রিপোর্ট, ছবি বা প্রেসক্রিপশন)
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700 shrink-0">
            <ShieldCheck className="w-4 h-4 text-teal-600" />
            Secure • কোনো রিপোর্ট সেভ রাখা হয় না
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {supportedPanels.map((panel) => (
            <span
              key={panel}
              className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200/80 text-xs font-medium text-slate-700"
            >
              {panel}
            </span>
          ))}
          <span className="px-3 py-1.5 rounded-lg bg-teal-50 border border-teal-200 text-xs font-semibold text-teal-700">
            + Any Other Medical Report (অন্যান্য যেকোনো রিপোর্ট)
          </span>
        </div>
      </div>
    </section>
  );
}
