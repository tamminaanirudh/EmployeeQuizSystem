import Header from "../../components/common/Header";

import QuizHeader from "../../components/quiz/QuizHeader";
import QuestionNavigator from "../../components/quiz/QuestionNavigator";
import QuestionCard from "../../components/quiz/QuestionCard";
import OptionList from "../../components/quiz/OptionList";
import NavigationButtons from "../../components/quiz/NavigationButtons";
import ProgressBar from "../../components/quiz/ProgressBar";
import useQuiz from "../../hooks/useQuiz";

function Quiz() {

  const {
    quizData,
    currentQuestion,
    answers,
    handleOptionClick,
    handleNext,
    handlePrevious,
    handleSubmit,
    setCurrentQuestion,
  } = useQuiz();

  return (
    <>
      <Header title="Employee Quiz" />

      <div className="min-h-screen bg-slate-100">

        <div className="mx-auto max-w-5xl p-8">

          <QuizHeader
            currentQuestion={currentQuestion}
            totalQuestions={quizData.length}
            answeredQuestions={Object.keys(answers).length}
            onSubmit={handleSubmit}
          />
          
          <ProgressBar
  answeredQuestions={Object.keys(answers).length}
  totalQuestions={quizData.length}
/>

          <QuestionNavigator
            questions={quizData}
            currentQuestion={currentQuestion}
            answers={answers}
            setCurrentQuestion={setCurrentQuestion}
          />

          <QuestionCard
            question={quizData[currentQuestion]}
          />

          <OptionList
            options={quizData[currentQuestion].options}
            selectedOption={answers[currentQuestion]}
            onOptionClick={handleOptionClick}
          />

          <NavigationButtons
            currentQuestion={currentQuestion}
            totalQuestions={quizData.length}
            onPrevious={handlePrevious}
            onNext={handleNext}

          />

        </div>

      </div>
    </>
  );
}

export default Quiz;