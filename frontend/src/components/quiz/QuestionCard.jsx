function QuestionCard({ question }) {
  return (
    <div className="mb-6 rounded-xl bg-white p-8 shadow-md">
      <h2 className="text-2xl font-semibold text-gray-800">
        {question.question}
      </h2>
    </div>
  );
}

export default QuestionCard;