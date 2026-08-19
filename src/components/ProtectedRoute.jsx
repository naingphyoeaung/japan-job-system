import { Navigate } from "react-router-dom";

function ProtectedRoute({ children }) {

  const login = localStorage.getItem("login");

  if (login !== "true") {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;