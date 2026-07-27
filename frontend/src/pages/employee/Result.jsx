import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import Header from "../../components/common/Header";
import { quizService } from "../../services/quizService";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { 
  Award, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Home, 
  RefreshCcw,
  Percent,
  ChevronRight
} from "lucide-react";

function Result() {
  const [searchParams] = useSearchParams();
  const attemptId = searchParams.get("attemptId");
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResult = async () => {
      if (!attemptId) {
        navigate("/dashboard");
        return;
      }
      try {
        setLoading(true);
        const data = await quizService.getResult(attemptId);
        setResult(data);
      } catch (err) {
        console.error("Error loading quiz result", err);
      } finally {
        setLoading(false);
      }
    };

    fetchResult();
  }, [attemptId, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <Header title="Quiz Results" />
        <LoadingSpinner />
      </div>
    );
  }

  if (!result) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <Header title="Result Error" />
        <div className="mx-auto max-w-md px-6 py-20 text-center">
          <p className="text-slate-400 mb-6">Quiz result records could not be retrieved.</p>
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold mx-auto hover:bg-blue-500 transition"
          >
            <Home className="h-4 w-4" /> Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const {
    quizTitle,
    score,
    totalQuestions,
    correctAnswers,
    wrongAnswers,
    timeTaken,
    passed,
    percentage
  } = result;

  const minutes = Math.floor((timeTaken || 0) / 60);
  const seconds = (timeTaken || 0) % 60;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-12">
      <Header title="Performance Report" />

      <main className="mx-auto max-w-3xl px-6 py-12">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/30 p-8 md:p-10 backdrop-blur-sm shadow-2xl">
          
          {/* Top Banner Status */}
          <div className="text-center mb-10">
            {passed ? (
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400 mb-6">
                <CheckCircle className="h-12 w-12" />
              </div>
            ) : (
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-500/10 text-red-400 mb-6">
                <XCircle className="h-12 w-12" />
              </div>
            )}
            
            <h2 className="text-2xl font-extrabold text-white tracking-tight sm:text-3xl">
              {quizTitle || "Evaluation Summary"}
            </h2>
            
            <div className="mt-4">
              {passed ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-4 py-1.5 text-sm font-bold text-emerald-400 uppercase tracking-wider">
                  Compliance Passed
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/10 border border-red-500/20 px-4 py-1.5 text-sm font-bold text-red-400 uppercase tracking-wider">
                  Needs Review (Failed)
                </span>
              )}
            </div>
          </div>

          {/* Core Analytics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
            {/* Score Ring / Ring Display */}
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800/80 bg-slate-900/40 p-6 text-center shadow-inner">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">Total Correct Score</span>
              <div className="relative flex items-center justify-center">
                <svg className="h-32 w-32">
                  <circle
                    className="text-slate-800"
                    strokeWidth="8"
                    stroke="currentColor"
                    fill="transparent"
                    r="52"
                    cx="64"
                    cy="64"
                  />
                  <circle
                    className={passed ? "text-emerald-500" : "text-red-500"}
                    strokeWidth="8"
                    strokeDasharray={2 * Math.PI * 52}
                    strokeDashoffset={2 * Math.PI * 52 * (1 - (percentage || 0) / 100)}
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="transparent"
                    r="52"
                    cx="64"
                    cy="64"
                  />
                </svg>
                <div className="absolute text-center">
                  <p className="text-3xl font-black text-white">{score}</p>
                  <p className="text-xs font-bold text-slate-500">out of {totalQuestions}</p>
                </div>
              </div>
            </div>

            {/* Metrics Checklist */}
            <div className="space-y-4">
              {/* Metric 1 */}
              <div className="flex items-center justify-between rounded-xl border border-slate-900 bg-slate-900/20 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400">
                    <Percent className="h-4.5 w-4.5" />
                  </div>
                  <span className="text-sm font-semibold text-slate-400">Percentage Score</span>
                </div>
                <span className="text-base font-extrabold text-white">{percentage?.toFixed(1)}%</span>
              </div>

              {/* Metric 2 */}
              <div className="flex items-center justify-between rounded-xl border border-slate-900 bg-slate-900/20 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
                    <CheckCircle className="h-4.5 w-4.5" />
                  </div>
                  <span className="text-sm font-semibold text-slate-400">Correct Answers</span>
                </div>
                <span className="text-base font-extrabold text-emerald-400">{correctAnswers}</span>
              </div>

              {/* Metric 3 */}
              <div className="flex items-center justify-between rounded-xl border border-slate-900 bg-slate-900/20 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-500/10 text-red-400">
                    <XCircle className="h-4.5 w-4.5" />
                  </div>
                  <span className="text-sm font-semibold text-slate-400">Incorrect Answers</span>
                </div>
                <span className="text-base font-extrabold text-red-400">{wrongAnswers}</span>
              </div>

              {/* Metric 4 */}
              <div className="flex items-center justify-between rounded-xl border border-slate-900 bg-slate-900/20 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400">
                    <Clock className="h-4.5 w-4.5" />
                  </div>
                  <span className="text-sm font-semibold text-slate-400">Time Taken</span>
                </div>
                <span className="text-base font-extrabold text-white">
                  {minutes}m {seconds}s
                </span>
              </div>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex flex-col sm:flex-row gap-4 border-t border-slate-800 pt-8 justify-center">
            <button
              onClick={() => navigate("/dashboard")}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-900/40 px-6 py-3.5 font-bold text-slate-300 hover:text-white transition duration-200"
            >
              <Home className="h-4 w-4" />
              <span>Dashboard Home</span>
            </button>
            
            {!passed && (
              <button
                onClick={() => {
                  // Allow retake of the quiz by initializing a new attempt
                  quizService.startAttempt(result.quizId).then(res => {
                    if (res && res.attempt) {
                      navigate("/quiz", { state: { attemptId: res.attempt.id, quizId: result.quizId } });
                    }
                  });
                }}
                className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 px-6 py-3.5 font-bold text-white shadow-lg shadow-blue-500/10 transition duration-200"
              >
                <RefreshCcw className="h-4 w-4" />
                <span>Re-attempt Refresher</span>
              </button>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}

export default Result;