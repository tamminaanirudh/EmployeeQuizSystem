import React from "react";

function ProgressBar({ answeredQuestions, totalQuestions }) {
  const percentage = totalQuestions > 0 ? (answeredQuestions / totalQuestions) * 100 : 0;

  return (
    <div className="mb-6 rounded-2xl border border-slate-800 bg-slate-900/30 p-5 shadow-sm">
      <div className="mb-2 flex items-center justify-between text-sm font-semibold">
        <span className="text-slate-400">Quiz Completion Progress</span>
        <span className="text-blue-400 font-mono">{Math.round(percentage)}%</span>
      </div>

      <div className="h-3 w-full rounded-full bg-slate-800 overflow-hidden border border-slate-700/50">
        <div
          className="h-3 rounded-full bg-gradient-to-r from-blue-600 to-indigo-500 transition-all duration-500 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>
      
      <div className="mt-2 text-right text-xs text-slate-500 font-medium">
        Answered {answeredQuestions} of {totalQuestions} Questions
      </div>
    </div>
  );
}

export default ProgressBar;