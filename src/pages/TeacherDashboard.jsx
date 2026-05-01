import { useEffect, useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  Brain,
  GraduationCap,
  Target,
  Users,
} from "lucide-react";
import AppLayout from "../components/layout/AppLayout";
import Card from "../components/ui/Card";
import StatCard from "../components/ui/StatCard";
import Badge from "../components/ui/Badge";
import ProgressBar from "../components/ui/ProgressBar";
import Loading from "../components/ui/Loading";
import EmptyState from "../components/ui/EmptyState";
import {
  getConceptPerformance,
  getStudentsProgress,
  getTeacherDashboard,
} from "../api/teacherApi";

const TeacherDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [students, setStudents] = useState([]);
  const [concepts, setConcepts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTeacherData = async () => {
    try {
      setLoading(true);
      setError("");

      const [dashboardData, studentsData, conceptsData] = await Promise.all([
        getTeacherDashboard(),
        getStudentsProgress(),
        getConceptPerformance(),
      ]);

      setDashboard(dashboardData.dashboard);
      setStudents(studentsData.students || []);
      setConcepts(conceptsData.concepts || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load teacher dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeacherData();
  }, []);

  if (loading) {
    return (
      <AppLayout>
        <Loading text="Loading teacher dashboard..." />
      </AppLayout>
    );
  }

  if (error) {
    return (
      <AppLayout>
        <EmptyState
          title="Failed to load teacher dashboard"
          description={error}
          actionText="Try Again"
          onAction={fetchTeacherData}
        />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="mb-8">
        <p className="text-sm font-semibold text-primary">Teacher Dashboard</p>
        <h1 className="mt-1 text-3xl font-bold text-slate-950">
          Class Learning Overview
        </h1>
        <p className="mt-2 text-slate-500">
          Monitor student mastery, weak concepts, and intervention priority.
        </p>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<Users size={22} />}
          label="Total Students"
          value={dashboard?.totalStudents || 0}
          helper="Registered students"
        />

        <StatCard
          icon={<Target size={22} />}
          label="Average Mastery"
          value={`${dashboard?.averageMastery || 0}%`}
          helper="Class mastery"
        />

        <StatCard
          icon={<AlertTriangle size={22} />}
          label="Need Intervention"
          value={dashboard?.needIntervention || 0}
          helper="Students at risk"
        />

        <StatCard
          icon={<Brain size={22} />}
          label="AI Interventions"
          value={dashboard?.aiInterventions || 0}
          helper={`${dashboard?.totalQuizAttempts || 0} quiz attempts`}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-primary">
                <GraduationCap size={23} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-950">
                  Student Progress
                </h2>
                <p className="text-sm text-slate-500">
                  Student mastery and learning status.
                </p>
              </div>
            </div>

            {students.length === 0 ? (
              <EmptyState
                title="No student data"
                description="Student progress will appear after students complete quizzes."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] border-separate border-spacing-y-3">
                  <thead>
                    <tr className="text-left text-xs font-bold uppercase text-slate-400">
                      <th className="px-3">Student</th>
                      <th className="px-3">Mastery</th>
                      <th className="px-3">Attempts</th>
                      <th className="px-3">Last Score</th>
                      <th className="px-3">Weak Concepts</th>
                      <th className="px-3">Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {students.map((student) => (
                      <tr key={student.studentId} className="bg-white">
                        <td className="rounded-l-2xl border-y border-l border-slate-200 px-3 py-4">
                          <p className="font-bold text-slate-950">
                            {student.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {student.email}
                          </p>
                        </td>

                        <td className="border-y border-slate-200 px-3 py-4">
                          <div className="min-w-32">
                            <div className="mb-1 flex justify-between text-xs font-semibold text-slate-500">
                              <span>{student.averageMastery || 0}%</span>
                            </div>
                            <ProgressBar value={student.averageMastery || 0} />
                          </div>
                        </td>

                        <td className="border-y border-slate-200 px-3 py-4 font-semibold text-slate-700">
                          {student.totalAttempts || 0}
                        </td>

                        <td className="border-y border-slate-200 px-3 py-4 font-semibold text-slate-700">
                          {student.lastScore || 0}%
                        </td>

                        <td className="border-y border-slate-200 px-3 py-4">
                          {student.weakConcepts?.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                              {student.weakConcepts.map((concept) => (
                                <Badge key={concept.conceptId} variant="weak">
                                  {concept.conceptName}
                                </Badge>
                              ))}
                            </div>
                          ) : (
                            <span className="text-sm text-slate-400">None</span>
                          )}
                        </td>

                        <td className="rounded-r-2xl border-y border-r border-slate-200 px-3 py-4">
                          <Badge
                            variant={
                              student.status === "excellent"
                                ? "mastered"
                                : student.status === "good"
                                ? "improving"
                                : student.status === "at risk"
                                ? "weak"
                                : "default"
                            }
                          >
                            {student.status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-50 text-teal">
                <BarChart3 size={23} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-950">
                  Concept Performance
                </h2>
                <p className="text-sm text-slate-500">
                  Class performance by topic.
                </p>
              </div>
            </div>

            {concepts.length === 0 ? (
              <EmptyState
                title="No concept data"
                description="Concept performance will appear after quiz attempts."
              />
            ) : (
              <div className="space-y-4">
                {concepts.map((concept) => (
                  <div
                    key={concept.conceptId}
                    className="rounded-2xl border border-slate-200 p-4"
                  >
                    <div className="mb-2 flex items-start justify-between gap-3">
                      <div>
                        <p className="font-bold text-slate-950">
                          {concept.conceptName}
                        </p>
                        <p className="text-xs text-slate-500">
                          {concept.totalAttempts || 0} attempts ·{" "}
                          {concept.studentsPracticed || 0} students
                        </p>
                      </div>

                      <Badge
                        variant={
                          concept.status === "strong"
                            ? "mastered"
                            : concept.status === "moderate"
                            ? "improving"
                            : concept.status === "weak"
                            ? "weak"
                            : "default"
                        }
                      >
                        {concept.status}
                      </Badge>
                    </div>

                    <ProgressBar value={concept.averageMastery || 0} />

                    <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                      <div className="rounded-xl bg-slate-50 p-3">
                        <p className="text-slate-400">Avg Mastery</p>
                        <p className="font-bold text-slate-900">
                          {concept.averageMastery || 0}%
                        </p>
                      </div>

                      <div className="rounded-xl bg-slate-50 p-3">
                        <p className="text-slate-400">Need Help</p>
                        <p className="font-bold text-slate-900">
                          {concept.studentsNeedHelp || 0}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </AppLayout>
  );
};

export default TeacherDashboard;