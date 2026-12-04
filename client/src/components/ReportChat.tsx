"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Bot,
  Send,
  User,
  Sparkles,
  Maximize2,
  Minimize2,
  ArrowLeft,
} from "lucide-react";
import { AnalysisResponse } from "@/types/report";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface ReportChatProps {
  result: AnalysisResponse;
}

// **bold** এবং ### heading সুন্দরভাবে রেন্ডার করার হেল্পার
function formatMessage(text: string) {
  return text.split("\n").map((line, i) => {
    const isHeading = line.trim().startsWith("###");
    const cleanLine = isHeading ? line.replace(/^###\s*/, "") : line;

    const parts = cleanLine.split(/(\*\*.*?\*\*)/g).map((part, j) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={j} className="font-semibold text-slate-900">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });

    if (isHeading) {
      return (
        <h4 key={i} className="font-bold text-slate-900 text-base mt-3 mb-1">
          {parts}
        </h4>
      );
    }

    return (
      <p key={i} className={line.trim() === "" ? "h-2" : "leading-relaxed"}>
        {parts}
      </p>
    );
  });
}

export default function ReportChat({ result }: ReportChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hello! আমি আপনার রিপোর্টটি বিশ্লেষণ করেছি। রিপোর্টটি নিয়ে আপনার যেকোনো প্রশ্ন ইংরেজি বা বাংলায় জিজ্ঞেস করতে পারেন (যেমন: 'আমার কী সমস্যা হয়েছে?' বা 'কী খাবার খাওয়া উচিত?')।",
    },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL || "https://medisense-ai-nd4m.onrender.com";

  // নতুন রিপোর্ট আপলোড হলেই আগের চ্যাট রিসেট হয়ে যাবে
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMessages([
      {
        role: "assistant",
        content:
          "Hello! আমি আপনার রিপোর্টটি বিশ্লেষণ করেছি। রিপোর্টটি নিয়ে আপনার যেকোনো প্রশ্ন ইংরেজি বা বাংলায় জিজ্ঞেস করতে পারেন (যেমন: 'আমার কী সমস্যা হয়েছে?' বা 'কী খাবার খাওয়া উচিত?')।",
      },
    ]);
    setInput("");
    setIsFullScreen(false);
  }, [result]);

  useEffect(() => {
    if (messages.length > 1) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isFullScreen]);
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isFullScreen]);

  const buildReportContext = () => {
    const findingsText = result.findings
      .map(
        (f) =>
          `- ${f.test}: ${f.value} ${f.unit} (Normal: ${f.min}-${f.max} ${f.unit}, Status: ${f.status})`,
      )
      .join("\n");

    return `Report Type: ${result.report_type}
Primary Category: ${result.ml_insight.category}
Summary: ${result.ml_insight.detailed_explanation}
Findings:
${findingsText}`;
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || sending) return;

    const userMessage = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setSending(true);
    setIsFullScreen(true);

    try {
      const res = await fetch(`${apiUrl}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMessage,
          report_context: buildReportContext(),
          age: result.patient.age,
          gender: result.patient.gender,
        }),
      });

      const data = await res.json();
      if (!res.ok)
        throw new Error(data.detail || `Server Error (${res.status})`);

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply },
      ]);
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "সার্ভারের সাথে সংযোগ করা যাচ্ছে না।";
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: `⚠️ Error: ${errorMessage}` },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className={
        isFullScreen
          ? "fixed inset-0 z-50 bg-white flex flex-col"
          : "bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col mt-6"
      }
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-white shrink-0">
        <div className="flex items-center gap-3">
          {isFullScreen && (
            <button
              type="button"
              onClick={() => setIsFullScreen(false)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium transition cursor-pointer mr-1"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Report
            </button>
          )}
          <div className="w-10 h-10 rounded-xl bg-teal-600 flex items-center justify-center text-white shadow-sm">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-base">
              Ask MediSense AI Chatbot
            </h3>
            <p className="text-xs text-slate-500">
              Ask follow-up questions in English or বাংলা
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 text-teal-700 text-xs font-medium border border-teal-100">
            <Sparkles className="w-3.5 h-3.5" />
            Context-Aware AI
          </span>
          <button
            type="button"
            onClick={() => setIsFullScreen((prev) => !prev)}
            title={isFullScreen ? "Minimize Chat" : "Full Screen Chat"}
            className="p-2 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 transition cursor-pointer"
          >
            {isFullScreen ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Chat Messages Area */}
      <div
        className={`flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50/50 ${
          isFullScreen ? "max-w-4xl w-full mx-auto" : "h-[550px]"
        }`}
      >
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex items-start gap-3 ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            {msg.role === "assistant" && (
              <div className="w-8 h-8 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center shrink-0 mt-1">
                <Bot className="w-4 h-4" />
              </div>
            )}

            <div
              className={`rounded-2xl px-5 py-3.5 text-sm md:text-[15px] max-w-[85%] ${
                msg.role === "user"
                  ? "bg-slate-900 text-white rounded-tr-sm"
                  : "bg-white text-slate-800 border border-slate-200/80 shadow-xs rounded-tl-sm"
              }`}
            >
              {msg.role === "assistant"
                ? formatMessage(msg.content)
                : msg.content}
            </div>

            {msg.role === "user" && (
              <div className="w-8 h-8 rounded-full bg-slate-800 text-white flex items-center justify-center shrink-0 mt-1">
                <User className="w-4 h-4" />
              </div>
            )}
          </div>
        ))}

        {sending && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center">
              <Bot className="w-4 h-4 animate-pulse" />
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-sm text-slate-500">
              MediSense AI উত্তর লিখছে...
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-slate-200 bg-white shrink-0">
        <form
          onSubmit={handleSend}
          className={`flex items-center gap-2.5 ${
            isFullScreen ? "max-w-4xl mx-auto" : ""
          }`}
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything about your report (e.g., আমার রিপোর্টে কী রোগের লক্ষণ দেখা যাচ্ছে?)..."
            className="flex-1 px-4 py-3 rounded-xl border border-teal-500/50 focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm text-slate-800"
            disabled={sending}
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="px-5 py-3 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:bg-teal-300 text-white font-medium text-sm flex items-center gap-2 transition cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
