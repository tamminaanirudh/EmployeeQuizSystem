import React from "react";
import { CheckSquare, HelpCircle } from "lucide-react";

function QuestionCard({ question, index }) {
  const isMultiple = question.type === "MULTIPLE_CHOICE";

  return (
    <div className="mb-6 rounded-2xl border border-slate-800 bg-slate-900/30 p-6 backdrop-blur-sm shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <span className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
          <HelpCircle className="h-3.5 w-3.5 text-blue-500" /> Question {index + 1}
        </span>
        
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-2xs font-bold uppercase tracking-wider border
            ${
              isMultiple
                ? "bg-purple-500/10 border-purple-500/20 text-purple-400"
                : "bg-blue-500/10 border-blue-500/20 text-blue-400"
            }`}
        >
          {isMultiple ? (
            <>
              <CheckSquare className="h-3 w-3" /> Multiple Selection
            </>
          ) : (
            "Single Correct Answer"
          )}
        </span>
      </div>

      <h2 className="text-lg font-bold text-white leading-relaxed md:text-xl">
        {question.text}
      </h2>
    </div>
  );
}

export default QuestionCard;