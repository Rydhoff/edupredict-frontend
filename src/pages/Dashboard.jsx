import { useEffect, useState } from "react";
import { Award, BookOpen, Brain, Clock, Flame, Play, Target, Trophy } from "lucide-react";
import { useNavigate } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import StatCard from "../components/ui/StatCard";
import ProgressBar from "../components/ui/ProgressBar";
import Badge from "../components/ui/Badge";
import Loading from "../components/ui/Loading";
import EmptyState from "../components/ui/EmptyState";
import { getStudentDashboard } from "../api/dashboardApi";

const Dashboard = () => {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const data = await getStudentDashboard();
      setDashboard(data.dashboard);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <AppLayout>
        <Loading text="Loading dashboard..." />
      </AppLayout>
    );
  }

  if (error) {
    return (
      <AppLayout>
        <EmptyState
          title="Dashboard failed to load"
          description={error}
          actionText="Try Again"
          onAction={fetchDashboard}
        />
      </AppLayout>
    );
  }

  const stats = dashboard?.stats || {};
  const gamification = dashboard?.gamification || {};
  const skillProgress = dashboard?.skillProgress || [];
  const recentActivity = dashboard?.recentActivity || [];
  const recommendedPractice = dashboard?.recommendedPractice;

  return (
    <AppLayout>
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <p className="text-sm font-semibold text-primary">Student Dashboard</p>
          <h1 className="mt-1 text-3xl font-bold text-slate-950">
            Welcome back, {dashboard?.user?.name || "Student"} 👋
          </h1>
          <p className="mt-2 text-slate-500">
            Track your learning progress and continue your recommended practice.
          </p>
        </div>

        <Button onClick={() => navigate("/quiz")} className="w-full md:w-auto">
          <Play size={18} />
          Start Quiz
        </Button>
      </div>

      <div className="mb-6 rounded-3xl bg-gradient-to-r from-primary-dark via-primary to-teal p-6 text-white shadow-sm">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              <Brain size={15} />
              AI Learning Insight
            </div>
            <h2 className="text-xl font-bold">{dashboard?.aiInsight}</h2>
            <p className="mt-2 max-w-2xl text-sm text-white/80">
              EduPredict analyzes your progress and recommends the next best topic.
            </p>
          </div>

          <div className="rounded-2xl bg-white/15 p-4 backdrop-blur md:min-w-56">
            <p className="text-sm text-white/75">Current Level</p>
            <p className="mt-1 text-3xl font-bold">Level {gamification.level || 1}</p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-white"
                style={{ width: `${gamification.xpProgress || 0}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-white/75">
              {gamification.xpToNextLevel || 100} XP to next level
            </p>
          </div>
        </div>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<BookOpen size={22} />}
          label="Quizzes Completed"
          value={stats.totalQuizzesCompleted || 0}
          helper="Total attempts"
        />
        <StatCard
          icon={<Target size={22} />}
          label="Accuracy Rate"
          value={`${stats.accuracyRate || 0}%`}
          helper="Correct answers"
        />
        <StatCard
          icon={<Trophy size={22} />}
          label="Overall Mastery"
          value={`${stats.overallMastery || 0}%`}
          helper="Skill score"
        />
        <StatCard
          icon={<Flame size={22} />}
          label="Current Streak"
          value={`${gamification.currentStreak || 0} days`}
          helper={`${gamification.totalXP || 0} total XP`}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-950">Skill Progress</h2>
                <p className="text-sm text-slate-500">Mastery score by math concept.</p>
              </div>
              <Button variant="secondary" onClick={() => navigate("/progress")}>
                View Progress
              </Button>
            </div>

            {skillProgress.length === 0 ? (
              <EmptyState
                title="No skill progress yet"
                description="Complete your first quiz to unlock concept mastery tracking."
                actionText="Start Quiz"
                onAction={() => navigate("/quiz")}
              />
            ) : (
              <div className="space-y-5">
                {skillProgress.map((item) => (
                  <div key={item.conceptId}>
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-bold text-slate-900">{item.conceptName}</p>
                        <p className="text-xs text-slate-500">
                          {item.totalAttempts} attempts
                        </p>
                      </div>
                      <Badge variant={item.status}>{item.status}</Badge>
                    </div>
                    <ProgressBar value={item.masteryScore} />
                    <p className="mt-1 text-right text-xs font-semibold text-slate-500">
                      {item.masteryScore}%
                    </p>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="p-6">
            <h2 className="text-lg font-bold text-slate-950">Recent Activity</h2>
            <p className="mt-1 text-sm text-slate-500">Latest quiz attempts.</p>

            {recentActivity.length === 0 ? (
              <div className="mt-5">
                <EmptyState
                  title="No recent activity"
                  description="Your completed quizzes will appear here."
                />
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {recentActivity.map((activity) => (
                  <div
                    key={activity.attemptId}
                    className="flex items-center justify-between rounded-2xl border border-slate-200 p-4"
                  >
                    <div>
                      <p className="font-bold text-slate-900">{activity.conceptName}</p>
                      <p className="text-sm text-slate-500">
                        {activity.correctCount}/{activity.totalQuestions} correct
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-primary">{activity.score}%</p>
                      <p className="text-xs font-semibold text-slate-500">
                        +{activity.xpEarned} XP
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-6">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal">
              <Award size={24} />
            </div>
            <h2 className="text-lg font-bold text-slate-950">Recommended Practice</h2>
            <p className="mt-2 text-sm text-slate-500">
              {recommendedPractice?.reason || "Start your first quiz to unlock recommendations."}
            </p>

            {recommendedPractice && (
              <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="font-bold text-slate-950">{recommendedPractice.title}</p>
                <p className="mt-1 text-sm text-slate-500">
                  {recommendedPractice.description}
                </p>
                <p className="mt-3 text-xs font-semibold text-primary">
                  {recommendedPractice.totalQuestions || 0} questions available
                </p>
              </div>
            )}

            <Button
              className="mt-5 w-full"
              onClick={() =>
                navigate(
                    recommendedPractice?.conceptId
                        ? `/quiz/play?conceptId=${recommendedPractice.conceptId}`
                        : "/quiz"
                    )
              }
            >
              Practice Now
            </Button>
          </Card>

          <Card className="p-6">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-primary">
              <Clock size={24} />
            </div>
            <h2 className="text-lg font-bold text-slate-950">Learning Time</h2>
            <p className="mt-2 text-3xl font-bold text-slate-950">
              {Math.round((stats.timeSpent || 0) / 60)} min
            </p>
            <p className="mt-1 text-sm text-slate-500">Total time spent practicing.</p>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
};

export default Dashboard;