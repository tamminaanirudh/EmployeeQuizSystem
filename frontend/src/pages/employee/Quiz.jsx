import React from "react";
import { useLocation, useNavigate, Navigate } from "react-router-dom";
import Header from "../../components/common/Header";
import QuizHeader from "../../components/quiz/QuizHeader";
import ProgressBar from "../../components/quiz/ProgressBar";
import QuestionNavigator from "../../components/quiz/QuestionNavigator";
import QuestionCard from "../../components/quiz/QuestionCard";
import OptionList from "../../components/quiz/OptionList";
import NavigationButtons from "../../components/quiz/NavigationButtons";
import useQuiz from "../../hooks/useQuiz";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { Loader2 } from "lucide-react";

function Quiz() {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Extract attempt details from router state
  const attemptId = location.state?.attemptId;
  const quizId = location.state?.quizId;

  // Safeguard: Redirect if started without valid attempt context
  if (!attemptId || !quizId) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleFinished = (finalAttemptId) => {
    navigate(`/result?attemptId=${finalAttemptId}`, { replace: true });
  };

  const {
    quiz,
    currentQuestion,
    setCurrentQuestion,
    answers,
    visited,
    reviewLater,
    toggleReviewLater,
    timeLeft,
    loading,
    submitting,
    handleOptionClick,
    handleNext,
    handlePrevious,
    triggerSubmit,
  } = useQuiz(quizId, attemptId, handleFinished);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <Header title="Running Quiz" />
        <LoadingSpinner />
      </div>
    );
  }

  if (!quiz || !quiz.questions || quiz.questions.length === 0) {
    return (
      <div className="flex min-h-screen flex-col bg-slate-950 text-white">
        <Header title="Quiz Unavailable" />
        <div className="flex-grow flex items-center justify-center p-6 text-center">
          <div>
            <h2 className="text-xl font-bold mb-4">No questions found in this quiz.</h2>
            <button
              onClick={() => navigate("/dashboard")}
              className="rounded-xl bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-500 transition"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const activeQuestion = quiz.questions[currentQuestion];
  const isMultiple = activeQuestion.type === "MULTIPLE_CHOICE";

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-12">
      <Header title="Compliance Refresher Exam" />

      {/* Submission Overlay Loader */}
      {submitting && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-sm">
          <Loader2 className="h-10 w-10 animate-spin text-blue-500 mb-4" />
          <h3 className="text-lg font-bold text-white">Evaluating Quiz Performance...</h3>
          <p className="text-sm text-slate-400 mt-1">Please do not refresh the page.</p>
        </div>
      )}

      <div className="mx-auto max-w-5xl px-6 py-8">
        
        {/* Exam Header */}
        <QuizHeader
          title={quiz.title}
          currentQuestion={currentQuestion}
          totalQuestions={quiz.questions.length}
          answeredQuestions={Object.keys(answers).length}
          onSubmit={triggerSubmit}
          timeLeft={timeLeft}
          submitting={submitting}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left / Middle: Active Question and Options */}
          <div className="lg:col-span-2">
            
            <ProgressBar
              answeredQuestions={Object.keys(answers).length}
              totalQuestions={quiz.questions.length}
            />

            <QuestionCard
              question={activeQuestion}
              index={currentQuestion}
            />

            <OptionList
              options={activeQuestion.options}
              selectedOptions={answers[activeQuestion.id] || []}
              onOptionClick={(optionId) =>
                handleOptionClick(activeQuestion.id, optionId, isMultiple)
              }
              isMultiple={isMultiple}
            />

            <NavigationButtons
              currentQuestion={currentQuestion}
              totalQuestions={quiz.questions.length}
              onPrevious={handlePrevious}
              onNext={handleNext}
              isReviewLater={reviewLater.has(currentQuestion)}
              onToggleReview={() => toggleReviewLater(currentQuestion)}
            />

          </div>

          {/* Right Panel: Palette Navigator */}
          <div>
            <QuestionNavigator
              questions={quiz.questions}
              currentQuestion={currentQuestion}
              answers={answers}
              visited={visited}
              reviewLater={reviewLater}
              setCurrentQuestion={setCurrentQuestion}
            />

            {/* Instruction Callout */}
            <div className="rounded-2xl border border-slate-900 bg-slate-900/10 p-5 text-xs text-slate-400 leading-relaxed">
              <h5 className="font-bold text-slate-300 mb-2">Examination Guidelines</h5>
              <ul className="list-disc pl-4 space-y-1.5">
                <li>Your progress is auto-saved locally in real-time.</li>
                <li>Multiple selection questions require marking all correct items.</li>
                <li>You may modify answers at any point prior to final submission.</li>
                <li>Exiting the tab will not pause the timer.</li>
              </ul>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

export default Quiz;