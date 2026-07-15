function OptionList({
  options,
  selectedOption,
  onOptionClick,
}) {
  return (
    <div className="mb-8 space-y-4">
      {options.map((option, index) => (
        <button
          key={index}
          onClick={() => onOptionClick(index)}
          className={`w-full rounded-xl border p-4 text-left text-lg transition-all duration-200
            ${
              selectedOption === index
                ? "border-green-600 bg-green-600 text-white"
                : "border-gray-300 bg-white hover:border-green-400 hover:bg-green-50"
            }`}
        >
          <span className="font-medium">
            {String.fromCharCode(65 + index)}.
          </span>{" "}
          {option}
        </button>
      ))}
    </div>
  );
}

export default OptionList;