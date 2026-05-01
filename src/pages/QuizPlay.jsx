import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Clock, HelpCircle } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import ProgressBar from "../components/ui/ProgressBar";
import Modal from "../components/ui/Modal";
import Loading from "../components/ui/Loading";
import EmptyState from "../components/ui/EmptyState";
import { startQuiz } from "../api/quizApi";
import { submitProgress } from "../api/progressApi";

const QuizPlay = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const searchParams = new URLSearchParams(location.search);
  const conceptId = searchParams.get("conceptId");
  const difficulty = searchParams.get("difficulty");

  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [warning, setWarning] = useState("");

  const questions = quiz?.questions || [];
  const currentQuestion = questions[currentIndex];

  const progressValue = useMemo(() => {
    if (!questions.length) return 0;
    return ((currentIndex + 1) / questions.length) * 100;
  }, [currentIndex, questions.length]);

  const formattedTime = useMemo(() => {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }, [timeLeft]);

  const fetchQuiz = async () => {
    if (!conceptId) {
      setError("Concept ID is missing.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = await startQuiz({
        conceptId,
        difficulty: difficulty || undefined,
        limit: 10,
      });

      setQuiz(data.quiz);
      setTimeLeft(data.quiz?.timer || 900);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to start quiz.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuiz();
  }, [conceptId, difficulty]);

  useEffect(() => {
    if (!quiz || submitting) return;
    if (timeLeft <= 0) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [quiz, timeLeft, submitting]);

  useEffect(() => {
    if (quiz && timeLeft === 0 && !submitting) {
      handleSubmitQuiz();
    }
  }, [timeLeft, quiz]);

  const handleSelectAnswer = (questionId, label) => {
  setWarning("");

  setAnswers((prev) => ({
    ...prev,
    [questionId]: label,
  }));
};

  const handleNext = () => {
    const currentAnswer = answers[currentQuestion._id];

    if (!currentAnswer) {
        setWarning("Please choose an answer before continuing.");
        return;
    }

    setWarning("");

    if (currentIndex < questions.length - 1) {
        setCurrentIndex((prev) => prev + 1);
    } else {
        handleSubmitQuiz();
    }
    };

  const handlePrevious = () => {
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  };

  const handleSubmitQuiz = async () => {
    if (!quiz || submitting) return;

    try {
      setSubmitting(true);

      const payload = {
        conceptId: quiz.conceptId,
        timeSpent: (quiz.timer || 900) - timeLeft,
        answers: questions.map((question) => ({
          questionId: question._id,
          userAnswer: answers[question._id] || "",
        })),
      };

      const data = await submitProgress(payload);

      const resultState = {
        result: data,
        quiz,
        answers,
        };

        localStorage.setItem("last_quiz_result", JSON.stringify(resultState));

        navigate("/quiz/result", {
        state: resultState,
        });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit quiz.");
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <Loading text="Preparing your quiz..." />
      </AppLayout>
    );
  }

  if (error && !quiz) {
    return (
      <AppLayout>
        <EmptyState
          title="Quiz cannot be loaded"
          description={error}
          actionText="Back to Quiz Library"
          onAction={() => navigate("/quiz")}
        />
      </AppLayout>
    );
  }

  if (!currentQuestion) {
    return (
      <AppLayout>
        <EmptyState
          title="No question available"
          description="This quiz does not have questions yet."
          actionText="Back to Quiz Library"
          onAction={() => navigate("/quiz")}
        />
      </AppLayout>
    );
  }

  return (
    <AppLayout maxWidth="max-w-5xl">
      <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <Button variant="secondary" onClick={() => navigate("/quiz")}>
          <ArrowLeft size={17} />
          Back
        </Button>

        <div className="text-center">
          <p className="text-sm font-semibold text-primary">
            Question {currentIndex + 1} of {questions.length}
          </p>
          <h1 className="text-2xl font-bold text-slate-950">
            {quiz?.conceptName || "Quiz"}
          </h1>
        </div>

        <div className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700">
          <Clock size={18} className="text-primary" />
          {formattedTime}
        </div>
      </div>

      <ProgressBar value={progressValue} className="mb-8" />

      {error && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
          {error}
        </div>
      )}

      {warning && (
        <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-700">
            {warning}
        </div>
        )}

        <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
        {questions.map((question, index) => {
            const answered = Boolean(answers[question._id]);
            const active = index === currentIndex;

            return (
            <button
                key={question._id}
                onClick={() => {
                setCurrentIndex(index);
                setWarning("");
                }}
                className={`h-2.5 rounded-full transition-all ${
                active
                    ? "w-10 bg-primary"
                    : answered
                    ? "w-6 bg-teal"
                    : "w-6 bg-slate-300"
                }`}
                aria-label={`Go to question ${index + 1}`}
            />
            );
        })}
        </div>

      <Card className="p-6 md:p-8">
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <Badge variant={currentQuestion.difficulty}>
            {currentQuestion.difficulty}
          </Badge>
          <span className="text-sm text-slate-500">
            Choose the best answer below.
          </span>
        </div>

        <h2 className="text-2xl font-bold leading-snug text-slate-950">
          {currentQuestion.questionText}
        </h2>

        <div className="mt-8 grid gap-4">
          {currentQuestion.options?.map((option) => {
            const selected = answers[currentQuestion._id] === option.label;

            return (
              <button
                key={option.label}
                type="button"
                onClick={() => handleSelectAnswer(currentQuestion._id, option.label)}
                className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition ${
                  selected
                    ? "border-primary bg-blue-50 ring-4 ring-blue-100"
                    : "border-slate-200 bg-white hover:border-primary hover:bg-slate-50"
                }`}
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                    selected
                      ? "bg-primary text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {option.label}
                </span>

                <span className="font-semibold text-slate-900">
                  {option.text}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-8 flex flex-col justify-between gap-3 sm:flex-row">
          <Button
            variant="secondary"
            onClick={() => setIsHelpOpen(true)}
          >
            <HelpCircle size={17} />
            AI Help
          </Button>

          <div className="flex gap-3">
            <Button
              variant="secondary"
              onClick={handlePrevious}
              disabled={currentIndex === 0}
            >
              Previous
            </Button>

            <Button
              onClick={handleNext}
              disabled={submitting}
            >
              {submitting
                ? "Submitting..."
                : currentIndex === questions.length - 1
                ? "Finish Quiz"
                : "Next"}
              <ArrowRight size={17} />
            </Button>
          </div>
        </div>
      </Card>

      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {questions.map((question, index) => {
          const answered = Boolean(answers[question._id]);
          const active = index === currentIndex;

          return (
            <button
              key={question._id}
              onClick={() => setCurrentIndex(index)}
              className={`h-9 w-9 rounded-full text-sm font-bold transition ${
                active
                  ? "bg-primary text-white"
                  : answered
                  ? "bg-teal text-white"
                  : "bg-white text-slate-500 border border-slate-200"
              }`}
            >
              {index + 1}
            </button>
          );
        })}
      </div>

      <Modal
        open={isHelpOpen}
        title="AI Help"
        onClose={() => setIsHelpOpen(false)}
      >
        <div className="space-y-4">
          <div className="rounded-2xl bg-blue-50 p-4">
            <p className="text-sm font-bold text-primary">Explanation</p>
            <p className="mt-2 text-sm leading-6 text-slate-700">
              {currentQuestion.explanation ||
                "Read the question carefully, identify the concept, then eliminate answers that do not match the rule."}
            </p>
          </div>

          <div className="rounded-2xl bg-teal-50 p-4">
            <p className="text-sm font-bold text-teal">Tip</p>
            <p className="mt-2 text-sm leading-6 text-slate-700">
              Try solving it step by step before choosing the final answer.
            </p>
          </div>

          <Button className="w-full" onClick={() => setIsHelpOpen(false)}>
            Got it
          </Button>
        </div>
      </Modal>
    </AppLayout>
  );
};

export default QuizPlay;