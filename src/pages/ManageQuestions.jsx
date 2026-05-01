import { useEffect, useMemo, useState } from "react";
import { Edit, Plus, Search, Trash2, X } from "lucide-react";
import AppLayout from "../components/layout/AppLayout";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import Input from "../components/ui/Input";
import Modal from "../components/ui/Modal";
import Loading from "../components/ui/Loading";
import EmptyState from "../components/ui/EmptyState";
import {
  createQuestion,
  deleteQuestion,
  getQuestions,
  updateQuestion,
} from "../api/questionApi";
import { getConcepts } from "../api/conceptApi";
import Toast from "../components/ui/Toast";

const defaultForm = {
  conceptId: "",
  difficulty: "easy",
  questionText: "",
  options: [
    { label: "A", text: "" },
    { label: "B", text: "" },
    { label: "C", text: "" },
    { label: "D", text: "" },
  ],
  correctAnswer: "A",
  explanation: "",
};

const ManageQuestions = () => {
  const [questions, setQuestions] = useState([]);
  const [concepts, setConcepts] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [conceptId, setConceptId] = useState("");

  const [form, setForm] = useState(defaultForm);
  const [editingId, setEditingId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [toast, setToast] = useState({
    type: "",
    message: "",
    });

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [questionData, conceptData] = await Promise.all([
        getQuestions({
          keyword: keyword || undefined,
          difficulty: difficulty || undefined,
          conceptId: conceptId || undefined,
        }),
        getConcepts(),
      ]);

      setQuestions(questionData.questions || []);
      setConcepts(conceptData.concepts || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load questions.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [difficulty, conceptId]);

  const filteredQuestions = useMemo(() => {
    if (!keyword) return questions;

    return questions.filter((q) =>
      q.questionText?.toLowerCase().includes(keyword.toLowerCase())
    );
  }, [questions, keyword]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({
      ...defaultForm,
      conceptId: concepts[0]?._id || "",
    });
    setModalOpen(true);
  };

  const openEditModal = (question) => {
    setEditingId(question._id);
    setForm({
      conceptId: question.concept?._id || question.concept || "",
      difficulty: question.difficulty || "easy",
      questionText: question.questionText || "",
      options:
        question.options?.length > 0
          ? question.options
          : defaultForm.options,
      correctAnswer: question.correctAnswer || "A",
      explanation: question.explanation || "",
    });
    setModalOpen(true);
  };

  const handleFormChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleOptionChange = (index, value) => {
    setForm((prev) => {
      const nextOptions = [...prev.options];
      nextOptions[index] = {
        ...nextOptions[index],
        text: value,
      };

      return {
        ...prev,
        options: nextOptions,
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.conceptId || !form.questionText || !form.correctAnswer) {
      setToast({
        type: "error",
        message: "Concept, question text, and correct answer are required.",
      });
      return;
    }

    const validOptions = form.options.filter((option) => option.text.trim());

    if (validOptions.length < 2) {
      setToast({
        type: "error",
        message: "Minimum 2 options are required.",
      });
      return;
    }

    try {
      setSaving(true);

      const payload = {
        ...form,
        options: validOptions,
      };

      if (editingId) {
        await updateQuestion(editingId, payload);
      } else {
        await createQuestion(payload);
      }

      setModalOpen(false);
      setForm(defaultForm);
      setEditingId(null);
      await fetchData();
    } catch (err) {
      setToast({
        type: "error",
        message: err.response?.data?.message || "Failed to save question.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm("Are you sure you want to delete this question?");
    if (!confirmed) return;

    try {
      await deleteQuestion(id);
      await fetchData();
    } catch (err) {
      setToast({
        type: "error",
        message: err.response?.data?.message || "Failed to delete question.",
      });
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <Loading text="Loading questions..." />
      </AppLayout>
    );
  }

  if (error) {
    return (
      <AppLayout>
        <EmptyState
          title="Failed to load questions"
          description={error}
          actionText="Try Again"
          onAction={fetchData}
        />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-semibold text-primary">Question Management</p>
          <h1 className="mt-1 text-3xl font-bold text-slate-950">
            Manage Questions
          </h1>
          <p className="mt-2 text-slate-500">
            Create, edit, and delete quiz questions for each math concept.
          </p>
        </div>

        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast({ type: "", message: "" })}
        />

        <Button onClick={openCreateModal}>
          <Plus size={18} />
          Create Question
        </Button>
      </div>

      <Card className="mb-6 p-4">
        <div className="grid gap-3 md:grid-cols-[1fr_220px_220px]">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Search question..."
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-blue-100"
            />
          </div>

          <select
            value={conceptId}
            onChange={(e) => setConceptId(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-blue-100"
          >
            <option value="">All Concepts</option>
            {concepts.map((concept) => (
              <option key={concept._id} value={concept._id}>
                {concept.name}
              </option>
            ))}
          </select>

          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-blue-100"
          >
            <option value="">All Difficulty</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>
      </Card>

      {filteredQuestions.length === 0 ? (
        <EmptyState
          title="No questions found"
          description="Create a new question or change your filter."
          actionText="Create Question"
          onAction={openCreateModal}
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <thead className="bg-slate-50 text-left text-xs font-bold uppercase text-slate-400">
                <tr>
                  <th className="px-5 py-4">Question</th>
                  <th className="px-5 py-4">Concept</th>
                  <th className="px-5 py-4">Difficulty</th>
                  <th className="px-5 py-4">Answer</th>
                  <th className="px-5 py-4">Options</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredQuestions.map((question) => (
                  <tr key={question._id} className="hover:bg-slate-50">
                    <td className="max-w-sm px-5 py-4">
                      <p className="font-semibold text-slate-950">
                        {question.questionText}
                      </p>
                      <p className="mt-1 line-clamp-1 text-xs text-slate-500">
                        {question.explanation || "No explanation"}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm font-medium text-slate-700">
                      {question.concept?.name || "-"}
                    </td>

                    <td className="px-5 py-4">
                      <Badge variant={question.difficulty}>
                        {question.difficulty}
                      </Badge>
                    </td>

                    <td className="px-5 py-4 font-bold text-primary">
                      {question.correctAnswer}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {question.options?.length || 0} options
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="secondary"
                          onClick={() => openEditModal(question)}
                        >
                          <Edit size={16} />
                        </Button>

                        <Button
                          variant="danger"
                          onClick={() => handleDelete(question._id)}
                        >
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal
        open={modalOpen}
        title={editingId ? "Edit Question" : "Create Question"}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">
                Concept
              </label>
              <select
                name="conceptId"
                value={form.conceptId}
                onChange={handleFormChange}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-blue-100"
              >
                <option value="">Select concept</option>
                {concepts.map((concept) => (
                  <option key={concept._id} value={concept._id}>
                    {concept.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">
                Difficulty
              </label>
              <select
                name="difficulty"
                value={form.difficulty}
                onChange={handleFormChange}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-blue-100"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700">
              Question Text
            </label>
            <textarea
              name="questionText"
              value={form.questionText}
              onChange={handleFormChange}
              rows={3}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-blue-100"
              placeholder="Write the question..."
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {form.options.map((option, index) => (
              <Input
                key={option.label}
                label={`Option ${option.label}`}
                value={option.text}
                onChange={(e) => handleOptionChange(index, e.target.value)}
                placeholder={`Answer ${option.label}`}
              />
            ))}
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700">
              Correct Answer
            </label>
            <select
              name="correctAnswer"
              value={form.correctAnswer}
              onChange={handleFormChange}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-blue-100"
            >
              {form.options.map((option) => (
                <option key={option.label} value={option.label}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700">
              Explanation
            </label>
            <textarea
              name="explanation"
              value={form.explanation}
              onChange={handleFormChange}
              rows={3}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-blue-100"
              placeholder="Write explanation..."
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setModalOpen(false)}
            >
              <X size={16} />
              Cancel
            </Button>

            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : editingId ? "Update Question" : "Create Question"}
            </Button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
};

export default ManageQuestions;