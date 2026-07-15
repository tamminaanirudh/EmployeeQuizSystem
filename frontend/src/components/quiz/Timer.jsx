import { useEffect, useState } from "react";

function Timer({ duration, onTimeUp }) {
  const [timeLeft, setTimeLeft] = useState(duration);

  useEffect(() => {
    if (timeLeft <= 0) {
      onTimeUp();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prevTime) => prevTime - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, onTimeUp]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
  <div
    className={`rounded-lg px-5 py-3 text-lg font-bold text-white transition-all
      ${
        timeLeft <= 60
          ? "bg-red-700"
          : timeLeft <= 300
          ? "bg-red-600"
          : "bg-blue-600"
      }`}
  >
    Time Left:{" "}
    {String(minutes).padStart(2, "0")}:
    {String(seconds).padStart(2, "0")}
  </div>
);
}

export default Timer;