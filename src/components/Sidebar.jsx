import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import "./Sidebar.css";

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [attendanceOpen, setAttendanceOpen] = useState(
    location.pathname.startsWith("/attendance")
  );

  const logout = () => {
    localStorage.removeItem("login");
    navigate("/");
  };

  return (
    <div className="sidebar">

      <div className="sidebar-header">
        <h2>Admin Panel</h2>
      </div>

      <nav className="sidebar-nav">

        <Link
          to="/dashboard"
          className={`sidebar-link ${
            location.pathname === "/dashboard" ? "active" : ""
          }`}
        >
          Dashboard
        </Link>

        <Link
          to="/students"
          className={`sidebar-link ${
            location.pathname === "/students" ? "active" : ""
          }`}
        >
          Students
        </Link>

        <Link
          to="/jobs"
          className={`sidebar-link ${
            location.pathname === "/jobs" ? "active" : ""
          }`}
        >
          Jobs
        </Link>

        <Link
          to="/companies"
          className={`sidebar-link ${
            location.pathname === "/companies" ? "active" : ""
          }`}
        >
          Companies
        </Link>

        <Link
          to="/applications"
          className={`sidebar-link ${
            location.pathname === "/applications" ? "active" : ""
          }`}
        >
          Applications
        </Link>

        {/* Attendance */}
        <button
          type="button"
          className={`sidebar-link attendance-button ${
            location.pathname.startsWith("/attendance") ? "active" : ""
          }`}
          onClick={() => setAttendanceOpen(!attendanceOpen)}
        >
          <span>Attendance</span>
          <span className={`arrow ${attendanceOpen ? "open" : ""}`}>
            ▾
          </span>
        </button>

        {/* Attendance Submenu */}
        {attendanceOpen && (
          <div className="attendance-submenu">

            <Link to="/attendance">
              Summary
            </Link>

            <Link to="/attendance/students-management">
              Student Management
            </Link>

            <Link to="/attendance/students">
              Student Attendance
            </Link>

            <Link to="/attendance/scan">
              QR Scan
            </Link>

            <Link to="/attendance/qr-generate">
              QR Generate
            </Link>

            <Link to="/attendance/teacher-review">
              Teacher Review
            </Link>

            <Link to="/attendance/history">
              History
            </Link>

          </div>
        )}

      </nav>

      <div className="sidebar-bottom">
        <button
          type="button"
          className="logout-btn"
          onClick={logout}
        >
          Logout
        </button>
      </div>

    </div>
  );
}

export default Sidebar;