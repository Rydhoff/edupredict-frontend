import { useEffect, useMemo, useState } from "react";
import { BookOpen, Clock, Play, Search, SlidersHorizontal } from "lucide-react";
import { useNavigate } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import Loading from "../components/ui/Loading";
import EmptyState from "../components/ui/EmptyState";
import { getQuizzes } from "../api/quizApi";

const QuizLibrary = () => {
  const navigate = useNavigate();

  const [quizzes, setQuizzes] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchQuizzes = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getQuizzes({
        keyword: keyword || undefined,
        difficulty: difficulty || undefined,
      });

      setQuizzes(data.quizzes || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load quizzes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuizzes();
  }, [difficulty]);

  const filteredQuizzes = useMemo(() => {
    if (!keyword) return quizzes;

    return quizzes.filter((quiz) => {
      const text = `${quiz.title} ${quiz.concept} ${quiz.description}`.toLowerCase();
      return text.includes(keyword.toLowerCase());
    });
  }, [quizzes, keyword]);

  const handleStartQuiz = (quiz) => {
    const params = new URLSearchParams();

    params.set("conceptId", quiz.conceptId);

    navigate(`/quiz/play?${params.toString()}`);
    };

  if (loading) {
    return (
      <AppLayout>
        <Loading text="Loading quiz library..." />
      </AppLayout>
    );
  }

  if (error) {
    return (
      <AppLayout>
        <EmptyState
          title="Failed to load quizzes"
          description={error}
          actionText="Try Again"
          onAction={fetchQuizzes}
        />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-semibold text-primary">Quiz Library</p>
          <h1 className="mt-1 text-3xl font-bold text-slate-950">
            Choose a Quiz
          </h1>
          <p className="mt-2 text-slate-500">
            Practice math concepts based on your current level.
          </p>
        </div>

        <Button onClick={fetchQuizzes} variant="secondary">
          Refresh
        </Button>
      </div>

      <Card className="mb-6 p-4">
        <div className="grid gap-3 md:grid-cols-[1fr_220px]">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Search quizzes..."
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-blue-100"
            />
          </div>

          <div className="relative">
            <SlidersHorizontal
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-blue-100"
            >
              <option value="">All Levels</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
        </div>
      </Card>

      <p className="mb-4 text-sm text-slate-500">
        Showing {filteredQuizzes.length} quiz{filteredQuizzes.length !== 1 ? "zes" : ""}
      </p>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Card className="p-4">
            <p className="text-sm text-slate-500">Total Quiz</p>
            <p className="mt-1 text-2xl font-bold text-slate-950">{quizzes.length}</p>
        </Card>

        <Card className="p-4">
            <p className="text-sm text-slate-500">Easy</p>
            <p className="mt-1 text-2xl font-bold text-emerald-600">
            {quizzes.filter((q) => q.difficulty === "easy").length}
            </p>
        </Card>

        <Card className="p-4">
            <p className="text-sm text-slate-500">Medium / Hard</p>
            <p className="mt-1 text-2xl font-bold text-amber-600">
            {quizzes.filter((q) => q.difficulty === "medium" || q.difficulty === "hard").length}
            </p>
        </Card>
        </div>

      {filteredQuizzes.length === 0 ? (
        <EmptyState
          title="No quizzes found"
          description="Try changing your search keyword or difficulty filter."
          actionText="Reset Filter"
          onAction={() => {
            setKeyword("");
            setDifficulty("");
          }}
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredQuizzes.map((quiz) => (
            <Card
            key={`${quiz.conceptId}-${quiz.difficulty}`}
            className="group relative flex flex-col overflow-hidden p-5 transition hover:-translate-y-1 hover:shadow-md"
            >
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary to-teal" />
              <div className="mb-4 flex items-start justify-between gap-3">
                <Badge variant={quiz.difficulty}>{quiz.difficulty || "mixed"}</Badge>
                <span className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600">
                  {quiz.concept}
                </span>
              </div>

              <h2 className="text-xl font-bold text-slate-950 group-hover:text-primary">
                {quiz.title}
                </h2>
                <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">
                {quiz.description || "Practice this concept with personalized quiz questions."}
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3 text-sm text-slate-600">
                <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-3">
                  <BookOpen size={17} className="text-primary" />
                  <span>{quiz.totalQuestions || 0} questions</span>
                </div>

                <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-3">
                  <Clock size={17} className="text-primary" />
                  <span>{quiz.estimatedTime || 5} min</span>
                </div>
              </div>

              <div className="flex-1" />

              <Button
                className="mt-auto w-full"
                onClick={() => handleStartQuiz(quiz)}
                >
                <Play size={17} />
                Start Quiz
              </Button>
            </Card>
          ))}
        </div>
      )}
    </AppLayout>
  );
};

export default QuizLibrary;