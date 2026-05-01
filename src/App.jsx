import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/routes/ProtectedRoute";
import RoleRoute from "./components/routes/RoleRoute";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import QuizLibrary from "./pages/QuizLibrary";
import QuizPlay from "./pages/QuizPlay";
import QuizResult from "./pages/QuizResult";
import Progress from "./pages/Progress";
import TeacherDashboard from "./pages/TeacherDashboard";
import ManageQuestions from "./pages/ManageQuestions";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <RoleRoute allowedRoles={["student"]}>
              <Dashboard />
            </RoleRoute>
          </ProtectedRoute>
        }
      />

      <Route
        path="/quiz"
        element={
          <ProtectedRoute>
            <RoleRoute allowedRoles={["student", "teacher"]}>
              <QuizLibrary />
            </RoleRoute>
          </ProtectedRoute>
        }
      />

      <Route
        path="/quiz/play"
        element={
          <ProtectedRoute>
            <RoleRoute allowedRoles={["student"]}>
              <QuizPlay />
            </RoleRoute>
          </ProtectedRoute>
        }
      />

      <Route
        path="/quiz/result"
        element={
          <ProtectedRoute>
            <RoleRoute allowedRoles={["student"]}>
              <QuizResult />
            </RoleRoute>
          </ProtectedRoute>
        }
      />

      <Route
        path="/progress"
        element={
          <ProtectedRoute>
            <RoleRoute allowedRoles={["student"]}>
              <Progress />
            </RoleRoute>
          </ProtectedRoute>
        }
      />

      <Route
        path="/teacher-dashboard"
        element={
          <ProtectedRoute>
            <RoleRoute allowedRoles={["teacher"]}>
              <TeacherDashboard />
            </RoleRoute>
          </ProtectedRoute>
        }
      />

      <Route
        path="/manage-questions"
        element={
          <ProtectedRoute>
            <RoleRoute allowedRoles={["teacher"]}>
              <ManageQuestions />
            </RoleRoute>
          </ProtectedRoute>
        }
      />

      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <Settings />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/login" replace />} />
      
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default App;