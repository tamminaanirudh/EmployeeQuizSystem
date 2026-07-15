function ProgressBar({ answeredQuestions, totalQuestions }) {
  const percentage = (answeredQuestions / totalQuestions) * 100;

  return (
    <div className="mb-6">
      <div className="mb-2 flex justify-between text-sm font-medium">
        <span>Progress</span>
        <span>{Math.round(percentage)}%</span>
      </div>

      <div className="h-3 w-full rounded-full bg-gray-300">
        <div
          className="h-3 rounded-full bg-green-600 transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

export default ProgressBar;