function QuestionNavigator({
  questions,
  currentQuestion,
  answers,
  setCurrentQuestion,
}) {
  return (
    <div className="mb-8 rounded-xl bg-white p-6 shadow-md">
      <h2 className="mb-4 text-lg font-semibold">
        Questions
      </h2>

      <div className="flex flex-wrap gap-3">
        {questions.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentQuestion(index)}
            className={`flex h-11 w-11 items-center justify-center rounded-full font-bold transition
              ${
                currentQuestion === index
                  ? "bg-blue-600 text-white"
                  : answers[index] !== undefined
                  ? "bg-green-600 text-white"
                  : "bg-gray-300 hover:bg-gray-400"
              }`}
          >
            {index + 1}
          </button>
        ))}
      </div>
    </div>
  );
}

export default QuestionNavigator;