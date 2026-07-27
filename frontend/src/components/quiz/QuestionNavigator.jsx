import React from "react";
import { Bookmark } from "lucide-react";

function QuestionNavigator({
  questions,
  currentQuestion,
  answers,
  visited,
  reviewLater,
  setCurrentQuestion,
}) {
  return (
    <div className="mb-6 rounded-2xl border border-slate-800 bg-slate-900/30 p-6 backdrop-blur-sm shadow-xl">
      <h2 className="mb-4 text-base font-bold text-slate-300">
        Question Palette
      </h2>

      {/* Grid of Question Buttons */}
      <div className="flex flex-wrap gap-3 mb-6">
        {questions.map((q, index) => {
          const isCurrent = currentQuestion === index;
          const isAnswered = answers[q.id] !== undefined && answers[q.id].length > 0;
          const isReview = reviewLater.has(index);
          const isVisited = visited.has(index);

          let buttonClass = "";
          if (isCurrent) {
            buttonClass = "bg-blue-600 ring-2 ring-blue-400 text-white font-black";
          } else if (isReview) {
            buttonClass = "bg-purple-600 text-white font-bold hover:bg-purple-500";
          } else if (isAnswered) {
            buttonClass = "bg-emerald-600 text-white font-bold hover:bg-emerald-500";
          } else if (isVisited) {
            buttonClass = "bg-amber-500 text-slate-950 font-bold hover:bg-amber-400";
          } else {
            buttonClass = "bg-slate-800 text-slate-400 hover:bg-slate-700 border border-slate-700";
          }

          return (
            <button
              key={index}
              onClick={() => setCurrentQuestion(index)}
              className={`relative flex h-11 w-11 items-center justify-center rounded-xl transition duration-150 shadow-sm text-sm ${buttonClass}`}
            >
              {index + 1}
              {isReview && (
                <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-purple-400 text-[9px] text-purple-950 font-bold">
                  <Bookmark className="h-2.5 w-2.5 fill-purple-950 stroke-[3]" />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Legend Block */}
      <div className="border-t border-slate-800 pt-4">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs font-semibold text-slate-400">
          <div className="flex items-center gap-2">
            <span className="h-4 w-4 rounded-md bg-blue-600 ring-1 ring-blue-400" />
            <span>Current</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-4 w-4 rounded-md bg-emerald-600" />
            <span>Answered</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-4 w-4 rounded-md bg-amber-500" />
            <span>Visited</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-4 w-4 rounded-md bg-purple-600" />
            <span>Review</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-4 w-4 rounded-md bg-slate-800 border border-slate-700" />
            <span>Not Visited</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default QuestionNavigator;