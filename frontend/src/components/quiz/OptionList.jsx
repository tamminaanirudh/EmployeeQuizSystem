import React from "react";
import { Check, Square, Circle } from "lucide-react";

function OptionList({
  options,
  selectedOptions = [],
  onOptionClick,
  isMultiple
}) {
  return (
    <div className="mb-8 space-y-4">
      {options.map((option, index) => {
        const isSelected = selectedOptions.includes(option.id);

        return (
          <button
            key={option.id}
            onClick={() => onOptionClick(option.id)}
            className={`w-full flex items-center justify-between rounded-xl border p-4 text-left transition-all duration-200 shadow-sm cursor-pointer
              ${
                isSelected
                  ? "border-blue-500 bg-blue-500/10 text-white font-semibold"
                  : "border-slate-800 bg-slate-900/30 text-slate-300 hover:border-slate-700 hover:bg-slate-800/40"
              }`}
          >
            <div className="flex items-center gap-3">
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold transition
                  ${
                    isSelected
                      ? "bg-blue-600 text-white"
                      : "bg-slate-800 text-slate-400 group-hover:bg-slate-700"
                  }`}
              >
                {String.fromCharCode(65 + index)}
              </span>
              <span className="text-sm md:text-base leading-relaxed">{option.text}</span>
            </div>

            {/* Selection indicators */}
            <div className="shrink-0 ml-4">
              {isMultiple ? (
                <div
                  className={`flex h-5 w-5 items-center justify-center rounded border transition
                    ${
                      isSelected
                        ? "border-blue-500 bg-blue-500 text-white"
                        : "border-slate-700 bg-slate-800/50"
                    }`}
                >
                  {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                </div>
              ) : (
                <div
                  className={`flex h-5 w-5 items-center justify-center rounded-full border transition
                    ${
                      isSelected
                        ? "border-blue-500 bg-blue-500 text-white"
                        : "border-slate-700 bg-slate-800/50"
                    }`}
                >
                  {isSelected && <div className="h-2 w-2 rounded-full bg-white" />}
                </div>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}

export default OptionList;