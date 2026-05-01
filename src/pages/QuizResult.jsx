import { Award, CheckCircle, Home, RotateCcw, Sparkles, Target, Trophy } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import ProgressBar from "../components/ui/ProgressBar";
import EmptyState from "../components/ui/EmptyState";

const QuizResult = () => {
  const navigate = useNavigate();
  const { state } = useLocation();

    const savedResult = localStorage.getItem("last_quiz_result");
    const resultState = state?.result
    ? state
    : savedResult
    ? JSON.parse(savedResult)
    : null;

    if (!resultState?.result) {
    return (
      <AppLayout>
        <EmptyState
          title="Result not found"
          description="Please complete a quiz first to see your result."
          actionText="Back to Quiz"
          onAction={() => navigate("/quiz")}
        />
      </AppLayout>
    );
  }

    const { result, progress, gamification } = resultState.result;
    const quiz = resultState.quiz;

  const unlockedAchievements = gamification?.unlockedAchievements || [];
  const reviewAnswers = result.reviewAnswers || [];

  return (
    <AppLayout maxWidth="max-w-5xl">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-100 text-emerald-600">
          <CheckCircle size={34} />
        </div>

        <p className="text-sm font-semibold text-primary">Quiz Completed</p>
        <h1 className="mt-1 text-4xl font-bold text-slate-950">
          Great Job!
        </h1>
        <p className="mt-2 text-slate-500">
          Your quiz result has been saved successfully.
        </p>
      </div>

      <Card className="mb-6 overflow-hidden">
        <div className="bg-gradient-to-r from-primary-dark via-primary to-teal p-8 text-white">
          <div className="grid gap-6 md:grid-cols-3">
            <div>
              <p className="text-sm text-white/75">Final Score</p>
              <h2 className="mt-2 text-5xl font-bold">{result.score}%</h2>
            </div>

            <div>
              <p className="text-sm text-white/75">Correct Answers</p>
              <h2 className="mt-2 text-5xl font-bold">
                {result.correctCount}/{result.totalQuestions}
              </h2>
            </div>

            <div>
              <p className="text-sm text-white/75">XP Earned</p>
              <h2 className="mt-2 text-5xl font-bold">+{result.xpEarned}</h2>
            </div>
          </div>
        </div>

        <div className="grid gap-5 p-6 md:grid-cols-3">
          <div className="rounded-2xl bg-slate-50 p-5">
            <Target className="text-primary" size={24} />
            <p className="mt-3 text-sm text-slate-500">Mastery Updated</p>
            <p className="mt-1 text-2xl font-bold text-slate-950">
              {progress?.masteryScore || 0}%
            </p>
            <ProgressBar value={progress?.masteryScore || 0} className="mt-3" />
          </div>

          <div className="rounded-2xl bg-slate-50 p-5">
            <Trophy className="text-primary" size={24} />
            <p className="mt-3 text-sm text-slate-500">Current Level</p>
            <p className="mt-1 text-2xl font-bold text-slate-950">
              Level {gamification?.level || 1}
            </p>
            <p className="mt-2 text-xs font-semibold text-slate-500">
              {gamification?.totalXP || 0} total XP
            </p>
          </div>

          <div className="rounded-2xl bg-slate-50 p-5">
            <Sparkles className="text-primary" size={24} />
            <p className="mt-3 text-sm text-slate-500">Current Streak</p>
            <p className="mt-1 text-2xl font-bold text-slate-950">
              {gamification?.currentStreak || 0} days
            </p>
            <p className="mt-2 text-xs font-semibold text-slate-500">
              Best streak: {gamification?.bestStreak || 0} days
            </p>
          </div>
        </div>
      </Card>

      {unlockedAchievements.length > 0 && (
        <Card className="mb-6 p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
              <Award size={24} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-950">
                New Achievement Unlocked!
              </h2>
              <p className="text-sm text-slate-500">
                You unlocked new rewards from this quiz.
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {unlockedAchievements.map((achievement) => (
              <div
                key={achievement.id}
                className="rounded-2xl border border-amber-200 bg-amber-50 p-5"
              >
                <p className="text-3xl">{achievement.icon}</p>
                <h3 className="mt-3 font-bold text-slate-950">
                  {achievement.title}
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  {achievement.description}
                </p>
                <p className="mt-3 text-xs font-bold text-amber-700">
                  +{achievement.xpReward} XP Reward
                </p>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card className="mb-6 p-6">
        <h2 className="text-lg font-bold text-slate-950">AI Learning Insight</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          {result.score >= 80
            ? "Excellent work. You have strong understanding of this concept. Try a harder topic or continue your streak."
            : result.score >= 60
            ? "Good progress. Review the questions you missed and practice this concept again to improve mastery."
            : "This concept still needs practice. Try reviewing the explanation, then retake the quiz after studying the basics."}
        </p>
      </Card>

     <Card className="mb-6 p-6">
  <h2 className="text-lg font-bold text-slate-950">Question Review</h2>
  <p className="mt-1 text-sm text-slate-500">
    Review your submitted answers for this quiz.
  </p>

  <div className="mt-5 space-y-4">
    {reviewAnswers.map((item, index) => (
      <div
        key={item.questionId}
        className={`rounded-2xl border p-4 ${
          item.isCorrect
            ? "border-emerald-200 bg-emerald-50"
            : "border-red-200 bg-red-50"
        }`}
      >
        <div className="flex gap-3">
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
              item.isCorrect
                ? "bg-emerald-100 text-emerald-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {index + 1}
          </div>

          <div className="flex-1">
            <p className="font-bold text-slate-950">
              {item.questionText}
            </p>

            <div className="mt-3 rounded-xl bg-white p-3 text-sm">
              <p className="text-slate-500">Your answer:</p>
              <p className="mt-1 font-bold text-slate-900">
                {item.userAnswer
                  ? `${item.userAnswer}. ${item.userAnswerText}`
                  : "Not answered"}
              </p>
            </div>

            <div className="mt-3 rounded-xl bg-white p-3 text-sm">
              <p className="text-slate-500">Correct answer:</p>
              <p className="mt-1 font-bold text-slate-900">
                {item.correctAnswer}. {item.correctAnswerText}
              </p>
            </div>

            {item.explanation && (
              <div className="mt-3 rounded-xl bg-white p-3 text-sm leading-6 text-slate-700">
                <span className="font-bold text-primary">Explanation: </span>
                {item.explanation}
              </div>
            )}
          </div>
        </div>
      </div>
    ))}
  </div>
</Card>

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Button
          variant="secondary"
          onClick={() => navigate("/dashboard")}
        >
          <Home size={17} />
          Back to Dashboard
        </Button>

        <Button
          onClick={() =>
            navigate(`/quiz/play?conceptId=${quiz?.conceptId || progress?.conceptId}`)
          }
        >
          <RotateCcw size={17} />
          Retry Quiz
        </Button>

        <Button
          variant="teal"
          onClick={() => navigate("/progress")}
        >
          View Progress
        </Button>
      </div>
    </AppLayout>
  );
};

export default QuizResult;