function NavigationButtons({
  currentQuestion,
  totalQuestions,
  onPrevious,
  onNext,
}) {
  return (
    <div className="flex justify-between">
      <button
        onClick={onPrevious}
        disabled={currentQuestion === 0}
        className="rounded-lg bg-gray-600 px-6 py-3 text-white hover:bg-gray-700 disabled:opacity-50"
      >
        Previous
      </button>

      <button
        onClick={onNext}
        disabled={currentQuestion === totalQuestions - 1}
        className="rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700 disabled:opacity-50"
      >
        Next
      </button>
    </div>
  );
}

export default NavigationButtons;