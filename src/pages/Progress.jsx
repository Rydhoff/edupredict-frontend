import { useEffect, useMemo, useState } from "react";
import {
  Award,
  BarChart3,
  BookOpen,
  Flame,
  Sparkles,
  Target,
  Trophy,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout";
import Card from "../components/ui/Card";
import StatCard from "../components/ui/StatCard";
import ProgressBar from "../components/ui/ProgressBar";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Loading from "../components/ui/Loading";
import EmptyState from "../components/ui/EmptyState";
import { getProgressStats, getConceptAnalysis } from "../api/progressApi";
import { getAchievements } from "../api/gamificationApi";

const Progress = () => {
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProgress = async () => {
    try {
      setLoading(true);
      setError("");

      const [statsData, analysisData, achievementsData] = await Promise.all([
        getProgressStats(),
        getConceptAnalysis(),
        getAchievements(),
      ]);

      setStats(statsData.stats);
      setAnalysis(analysisData);
      setAchievements(achievementsData.achievements || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load progress.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProgress();
  }, []);

  const concepts = analysis?.concepts || [];
  const weakestConcept = analysis?.weakestConcept;
  const unlockedAchievements = achievements.filter((item) => item.unlocked);
  const lockedAchievements = achievements.filter((item) => !item.unlocked);

  const overallMastery = useMemo(() => {
    if (!concepts.length) return 0;

    const total = concepts.reduce(
      (sum, item) => sum + Number(item.masteryScore || 0),
      0
    );

    return Math.round(total / concepts.length);
  }, [concepts]);

  if (loading) {
    return (
      <AppLayout>
        <Loading text="Loading progress..." />
      </AppLayout>
    );
  }

  if (error) {
    return (
      <AppLayout>
        <EmptyState
          title="Failed to load progress"
          description={error}
          actionText="Try Again"
          onAction={fetchProgress}
        />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-semibold text-primary">Learning Progress</p>
          <h1 className="mt-1 text-3xl font-bold text-slate-950">
            Track Your Mastery
          </h1>
          <p className="mt-2 text-slate-500">
            See your quiz performance, topic mastery, XP, streak, and achievements.
          </p>
        </div>

        <Button onClick={() => navigate("/quiz")}>Start Practice</Button>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<Target size={22} />}
          label="Overall Mastery"
          value={`${overallMastery}%`}
          helper={stats?.learningStatus || "Start Learning"}
        />
        <StatCard
          icon={<BookOpen size={22} />}
          label="Total Attempts"
          value={stats?.totalAttempts || 0}
          helper={`${stats?.totalQuestions || 0} questions answered`}
        />
        <StatCard
          icon={<BarChart3 size={22} />}
          label="Average Score"
          value={`${stats?.averageScore || 0}%`}
          helper={`${stats?.accuracy || 0}% accuracy`}
        />
        <StatCard
          icon={<Flame size={22} />}
          label="Current Streak"
          value={`${stats?.currentStreak || 0} days`}
          helper={`Level ${stats?.level || 1}`}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-950">
                  Skill Mastery
                </h2>
                <p className="text-sm text-slate-500">
                  Your mastery score for each math concept.
                </p>
              </div>
            </div>

            {concepts.length === 0 ? (
              <EmptyState
                title="No mastery data yet"
                description="Complete your first quiz to see your skill mastery."
                actionText="Go to Quiz"
                onAction={() => navigate("/quiz")}
              />
            ) : (
              <div className="space-y-5">
                {concepts.map((concept) => (
                  <div
                    key={concept.conceptId}
                    className="rounded-2xl border border-slate-200 p-4"
                  >
                    <div className="mb-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                      <div>
                        <h3 className="font-bold text-slate-950">
                          {concept.conceptName}
                        </h3>
                        <p className="text-sm text-slate-500">
                          {concept.description}
                        </p>
                      </div>

                      <Badge variant={concept.status}>{concept.status}</Badge>
                    </div>

                    <ProgressBar value={concept.masteryScore} />

                    <div className="mt-3 grid gap-3 text-sm text-slate-600 sm:grid-cols-3">
                      <div className="rounded-xl bg-slate-50 p-3">
                        <p className="text-xs text-slate-400">Mastery</p>
                        <p className="font-bold text-slate-900">
                          {concept.masteryScore}%
                        </p>
                      </div>

                      <div className="rounded-xl bg-slate-50 p-3">
                        <p className="text-xs text-slate-400">Attempts</p>
                        <p className="font-bold text-slate-900">
                          {concept.totalAttempts}
                        </p>
                      </div>

                      <div className="rounded-xl bg-slate-50 p-3">
                        <p className="text-xs text-slate-400">Correct</p>
                        <p className="font-bold text-slate-900">
                          {concept.correctAttempts}/{concept.totalQuestionsAnswered}
                        </p>
                      </div>
                    </div>

                    <Button
                      variant="secondary"
                      className="mt-4"
                      onClick={() =>
                        navigate(`/quiz/play?conceptId=${concept.conceptId}`)
                      }
                    >
                      Practice This Topic
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
                <Trophy size={23} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-950">
                  Achievements
                </h2>
                <p className="text-sm text-slate-500">
                  {unlockedAchievements.length} unlocked from {achievements.length}.
                </p>
              </div>
            </div>

            {achievements.length === 0 ? (
              <EmptyState
                title="No achievements available"
                description="Achievements will appear here after backend seed data is available."
              />
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {[...unlockedAchievements, ...lockedAchievements].map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-2xl border p-5 ${
                      item.unlocked
                        ? "border-amber-200 bg-amber-50"
                        : "border-slate-200 bg-slate-50 opacity-70"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <p className="text-3xl">{item.icon || "🏆"}</p>
                      <div>
                        <h3 className="font-bold text-slate-950">{item.title}</h3>
                        <p className="mt-1 text-sm text-slate-600">
                          {item.description}
                        </p>
                        <p className="mt-2 text-xs font-bold text-primary">
                          {item.unlocked ? "Unlocked" : "Locked"} · +
                          {item.xpReward || 0} XP
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-6">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-primary">
              <Sparkles size={24} />
            </div>

            <h2 className="text-lg font-bold text-slate-950">
              AI Recommendation
            </h2>

            {weakestConcept ? (
              <>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Focus on{" "}
                  <span className="font-bold text-slate-950">
                    {weakestConcept.conceptName}
                  </span>{" "}
                  because your mastery score is still{" "}
                  <span className="font-bold text-red-600">
                    {weakestConcept.masteryScore}%
                  </span>
                  .
                </p>

                <Button
                  className="mt-5 w-full"
                  onClick={() =>
                    navigate(`/quiz/play?conceptId=${weakestConcept.conceptId}`)
                  }
                >
                  Practice Recommended Topic
                </Button>
              </>
            ) : (
              <>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Start your first quiz to unlock personalized recommendations.
                </p>

                <Button className="mt-5 w-full" onClick={() => navigate("/quiz")}>
                  Start First Quiz
                </Button>
              </>
            )}
          </Card>

          <Card className="p-6">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal">
              <Award size={24} />
            </div>

            <h2 className="text-lg font-bold text-slate-950">XP Summary</h2>
            <p className="mt-2 text-4xl font-bold text-slate-950">
              {stats?.totalXP || 0}
            </p>
            <p className="mt-1 text-sm text-slate-500">Total XP earned</p>

            <div className="mt-5 rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Level</p>
              <p className="mt-1 text-2xl font-bold text-primary">
                Level {stats?.level || 1}
              </p>
            </div>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
};

export default Progress;