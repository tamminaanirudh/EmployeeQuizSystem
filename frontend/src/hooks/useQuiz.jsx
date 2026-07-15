import { useState } from "react";
import quizData from "../data/quizData";

function useQuiz() {
  const [currentQuestion, setCurrentQuestion] = useState(0);

  const [answers, setAnswers] = useState({});

  const handleOptionClick = (optionIndex) => {
    setAnswers((prevAnswers) => {
      if (prevAnswers[currentQuestion] === optionIndex) {
        const updatedAnswers = { ...prevAnswers };
        delete updatedAnswers[currentQuestion];
        return updatedAnswers;
      }

      return {
        ...prevAnswers,
        [currentQuestion]: optionIndex,
      };
    });
  };

  const handleNext = () => {
    if (currentQuestion < quizData.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmit = () => {
    const unanswered =
      quizData.length - Object.keys(answers).length;

    if (unanswered > 0) {
      const confirmSubmit = window.confirm(
        `You have ${unanswered} unanswered question(s).\n\nDo you still want to submit the quiz?`
      );

      if (!confirmSubmit) return false;
    }

    console.log("Submitted Answers");

    console.log(answers);

    alert("Quiz Submitted Successfully!");

    return true;
  };

  return {
    quizData,

    currentQuestion,

    answers,

    handleOptionClick,

    handleNext,

    handlePrevious,

    handleSubmit,

    setCurrentQuestion,
  };
}

export default useQuiz;