import { Routes, Route, Navigate } from "react-router-dom";

import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import Jobs from "./pages/Jobs";
import Companies from "./pages/Companies";
import Applications from "./pages/Applications";
import StudentDetail from "./pages/StudentDetail";

function App() {
  return (
    <Routes>

      {/* LOGIN */}
      <Route
        path="/"
        element={
          <Navigate
            to="/login"
            replace
          />
        }
      />

      <Route
        path="/login"
        element={<Login />}
      />

      {/* PROTECTED SYSTEM */}
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >

        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        <Route
          path="/students"
          element={<Students />}
        />

        <Route
          path="/student/:id"
          element={<StudentDetail />}
        />

        <Route
          path="/jobs"
          element={<Jobs />}
        />

        <Route
          path="/companies"
          element={<Companies />}
        />

        <Route
          path="/applications"
          element={<Applications />}
        />

      </Route>

      {/* 404 */}
      <Route
        path="*"
        element={
          <Navigate
            to="/login"
            replace
          />
        }
      />

    </Routes>
  );
}

export default App;