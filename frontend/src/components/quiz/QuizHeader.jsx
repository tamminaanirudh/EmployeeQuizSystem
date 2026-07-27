import React from "react";
import Timer from "./Timer";
import { Send } from "lucide-react";

function QuizHeader({
  title,
  currentQuestion,
  totalQuestions,
  answeredQuestions,
  onSubmit,
  timeLeft,
  submitting
}) {
  return (
    <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/30 p-6 backdrop-blur-sm shadow-xl">
      <div>
        <h1 className="text-xl font-extrabold text-white tracking-tight sm:text-2xl">
          {title || "Active Examination"}
        </h1>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-400 font-medium">
          <span>
            Question <strong className="text-white">{currentQuestion + 1}</strong> of{" "}
            <strong className="text-white">{totalQuestions}</strong>
          </span>
          <span className="text-slate-700 hidden sm:inline">•</span>
          <span>
            Answered: <strong className="text-emerald-400">{answeredQuestions}</strong> /{" "}
            <strong className="text-white">{totalQuestions}</strong>
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Timer timeLeft={timeLeft} />

        <button
          onClick={onSubmit}
          disabled={submitting}
          className="flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 px-5 py-3 font-bold text-white shadow-lg shadow-emerald-500/10 transition duration-200"
        >
          <Send className="h-4 w-4" />
          <span>{submitting ? "Submitting..." : "Submit Quiz"}</span>
        </button>
      </div>
    </div>
  );
}

export default QuizHeader;