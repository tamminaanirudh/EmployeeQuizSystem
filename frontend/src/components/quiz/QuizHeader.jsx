import Timer from "./Timer";

function QuizHeader({
  currentQuestion,
  totalQuestions,
  answeredQuestions,
  onSubmit,
}) {
  return (
    <div className="mb-8 flex items-center justify-between rounded-xl bg-white p-6 shadow-md">
      <div>
        <h1 className="text-3xl font-bold text-gray-800">
          Employee Quiz
        </h1>

        <p className="mt-2 text-gray-600">
          Question {currentQuestion + 1} of {totalQuestions}
        </p>

        <p className="mt-1 text-green-600">
          Answered: {answeredQuestions}/{totalQuestions}
        </p>
      </div>

      <div className="flex items-center gap-4">
        <Timer
          duration={30 * 60}
          onTimeUp={onSubmit}
        />

        <button
          onClick={onSubmit}
          className="rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700"
        >
          Submit Quiz
        </button>
      </div>
    </div>
  );
}

export default QuizHeader;