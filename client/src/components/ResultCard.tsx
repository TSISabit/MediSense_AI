"use client";

import React from "react";
import { AlertTriangle, CheckCircle2, ArrowDownCircle, Info } from "lucide-react";

export interface FindingProps {
  test: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  status: string;
  description: string;
  interpretation: string;
  interpretation_bn?: string;
}

export default function ResultCard({
  finding,
  lang = "both",
}: {
  finding: FindingProps;
  lang?: "both" | "en" | "bn";
}) {
  const status = finding.status.toUpperCase();
  const isNormal = status === "NORMAL";
  const isHigh = status === "HIGH";
  const isQualitative =
    finding.unit.toLowerCase() === "qualitative" ||
    (finding.min === 0 && finding.max === 0);

  const getMarkerPosition = () => {
    const { value, min, max } = finding;
    const range = max - min || 1;
    if (value < min) {
      const ratio = Math.max(0, 1 - (min - value) / (range * 0.8));
      return Math.max(6, Math.min(26, 6 + ratio * 20));
    }
    if (value > max) {
      const ratio = Math.min(1, (value - max) / (range * 0.8));
      return Math.max(74, Math.min(94, 74 + ratio * 20));
    }
    return 30 + ((value - min) / range) * 40;
  };

  const markerPos = getMarkerPosition();

  const statusStyles = isNormal
    ? {
        badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
        dot: "bg-emerald-600 ring-emerald-200",
        icon: <CheckCircle2 className="w-3.5 h-3.5" />,
        border: "hover:border-emerald-300",
      }
    : isHigh
    ? {
        badge: "bg-rose-50 text-rose-700 border-rose-200",
        dot: "bg-rose-600 ring-rose-200",
        icon: <AlertTriangle className="w-3.5 h-3.5" />,
        border: "hover:border-rose-300",
      }
    : {
        badge: "bg-amber-50 text-amber-700 border-amber-200",
        dot: "bg-amber-500 ring-amber-200",
        icon: <ArrowDownCircle className="w-3.5 h-3.5" />,
        border: "hover:border-amber-300",
      };

  return (
    <div
      className={`bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs transition-all duration-200 flex flex-col justify-between ${statusStyles.border}`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h4 className="font-bold text-slate-900 text-lg leading-snug">
              {finding.test}
            </h4>
            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
              {finding.description}
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border shrink-0 ${statusStyles.badge}`}
          >
            {statusStyles.icon}
            {status}
          </span>
        </div>

        <div className="mt-4 flex items-baseline gap-2">
          {isQualitative ? (
            <span className="text-2xl font-extrabold text-slate-900">
              {isNormal ? "Normal / Negative" : "Abnormal / Positive"}
            </span>
          ) : (
            <>
              <span className="text-3xl font-extrabold tracking-tight text-slate-900">
                {finding.value}
              </span>
              <span className="text-sm font-medium text-slate-500">
                {finding.unit}
              </span>
            </>
          )}
        </div>

        {!isQualitative && (
          <div className="mt-5 mb-2">
            <div className="relative h-3 w-full rounded-full flex overflow-hidden bg-slate-100">
              <div className="w-[30%] bg-amber-300/80 border-r border-white" />
              <div className="w-[40%] bg-emerald-400/90 border-r border-white" />
              <div className="w-[30%] bg-rose-400/85" />
            </div>

            <div className="relative h-0">
              <div
                style={{ left: `${markerPos}%` }}
                className="absolute -top-3.5 -translate-x-1/2 flex flex-col items-center transition-all duration-500"
              >
                <div
                  className={`w-4 h-4 rounded-full border-2 border-white shadow-md ring-4 ${statusStyles.dot}`}
                />
              </div>
            </div>

            <div className="flex justify-between text-[11px] font-medium text-slate-500 mt-2.5">
              <span className="text-amber-700">Low (&lt;{finding.min})</span>
              <span className="text-emerald-700 font-semibold">
                Optimal: {finding.min}–{finding.max} {finding.unit}
              </span>
              <span className="text-rose-700">High (&gt;{finding.max})</span>
            </div>
          </div>
        )}
      </div>

      {/* Clinical Interpretation Box (English & Bangla) */}
      <div className="mt-4 p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
        <div className="space-y-1.5 text-xs leading-relaxed">
          {(lang === "en" || lang === "both") && (
            <p className="text-slate-700">{finding.interpretation}</p>
          )}
          {(lang === "bn" || lang === "both") && finding.interpretation_bn && (
            <p className="text-teal-800 font-medium">{finding.interpretation_bn}</p>
          )}
        </div>
      </div>
    </div>
  );
}