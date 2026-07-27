import React from "react";
import { Clock } from "lucide-react";

function Timer({ timeLeft }) {
  if (timeLeft === null) return null;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  const isLowTime = timeLeft <= 60; // Less than 1 minute
  const isMediumTime = timeLeft <= 180; // Less than 3 minutes

  return (
    <div
      className={`flex items-center gap-2 rounded-xl px-4 py-2.5 font-bold transition-all duration-300 shadow-sm
        ${
          isLowTime
            ? "bg-red-500/10 border border-red-500/20 text-red-500 animate-pulse"
            : isMediumTime
            ? "bg-amber-500/10 border border-amber-500/20 text-amber-500"
            : "bg-slate-800 border border-slate-700 text-slate-300"
        }`}
    >
      <Clock className="h-4 w-4" />
      <span>Time Left: </span>
      <span className="font-mono text-lg">
        {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
      </span>
    </div>
  );
}

export default Timer;