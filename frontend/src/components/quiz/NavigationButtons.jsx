import React from "react";
import { ArrowLeft, ArrowRight, Bookmark } from "lucide-react";

function NavigationButtons({
  currentQuestion,
  totalQuestions,
  onPrevious,
  onNext,
  isReviewLater,
  onToggleReview
}) {
  return (
    <div className="flex items-center justify-between gap-4 mt-6">
      <button
        onClick={onPrevious}
        disabled={currentQuestion === 0}
        className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/30 px-5 py-3 text-sm font-bold text-slate-300 hover:text-white hover:border-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition duration-200"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Previous</span>
      </button>

      <button
        onClick={onToggleReview}
        className={`flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-bold transition duration-200
          ${
            isReviewLater
              ? "bg-purple-600/20 border-purple-500 text-purple-400"
              : "bg-slate-900/30 border-slate-800 text-slate-400 hover:text-slate-300 hover:border-slate-700"
          }`}
      >
        <Bookmark className={`h-4 w-4 ${isReviewLater ? "fill-purple-400" : ""}`} />
        <span>Review Later</span>
      </button>

      <button
        onClick={onNext}
        disabled={currentQuestion === totalQuestions - 1}
        className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/10 hover:bg-blue-500 disabled:opacity-30 disabled:cursor-not-allowed transition duration-200"
      >
        <span>Next</span>
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}

export default NavigationButtons;