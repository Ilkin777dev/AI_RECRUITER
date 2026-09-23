import { Routes, Route } from "react-router-dom";

// Pages import
import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard/Dashboard";
import Interview from "./pages/Interview/Interview";

// Components import
import ProtectedRoute from "./components/ProtectedRoute";
import ExamProctoring from "./components/ExamProctoring";

function App() {
  return (
    <Routes>
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/interview"
        element={
          <ProtectedRoute>
            <ExamProctoring active={true}>
              <Interview />
            </ExamProctoring>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;
