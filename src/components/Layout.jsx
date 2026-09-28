import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import "./Sidebar.css";

import {
  Menu,
  X,
  LayoutDashboard,
  GraduationCap,
  BriefcaseBusiness,
  Building2,
  FileText,
  CalendarCheck,
  Settings,
  Bell,
  LogOut,
  ChevronDown,
} from "lucide-react";

import {
  onAuthStateChanged,
  signOut,
} from "firebase/auth";

import { auth } from "../firebase/firebase";

import "./Layout.css";

function Layout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [attendanceOpen, setAttendanceOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  const navigate = useNavigate();

  // ==========================================
  // FIREBASE CURRENT USER
  // ==========================================

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (user) => {
        setCurrentUser(user);
      }
    );

    return () => unsubscribe();
  }, []);

  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = async () => {
    try {
      await signOut(auth);

      // Remove old login flag
      localStorage.removeItem("login");

      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <div
      className={`app-layout ${
        sidebarCollapsed ? "sidebar-collapsed" : ""
      }`}
    >

      {/* =========================
          SIDEBAR
      ========================= */}

      <aside className="sidebar">

        {/* LOGO */}

        <div className="sidebar-logo">

          <img
            src="/logo.png"
            alt="KIBO Language School"
          />

          <div className="logo-text">
            <strong>KIBO</strong>
            <span>LANGUAGE SCHOOL</span>
          </div>

        </div>


        {/* MENU */}

        <nav className="sidebar-nav">

          {/* DASHBOARD */}

          <NavLink
            to="/dashboard"
            className="nav-item"
            title="Dashboard"
          >
            <span className="nav-icon">
              <LayoutDashboard size={20} />
            </span>

            <span className="nav-label">
              Dashboard
            </span>
          </NavLink>


          {/* STUDENTS */}

          <NavLink
            to="/students"
            className="nav-item"
            title="Students"
          >
            <span className="nav-icon">
              <GraduationCap size={20} />
            </span>

            <span className="nav-label">
              Students
            </span>
          </NavLink>


          {/* JOBS */}

          <NavLink
            to="/jobs"
            className="nav-item"
            title="Jobs"
          >
            <span className="nav-icon">
              <BriefcaseBusiness size={20} />
            </span>

            <span className="nav-label">
              Jobs
            </span>
          </NavLink>


          {/* COMPANIES */}

          <NavLink
            to="/companies"
            className="nav-item"
            title="Companies"
          >
            <span className="nav-icon">
              <Building2 size={20} />
            </span>

            <span className="nav-label">
              Companies
            </span>
          </NavLink>


          {/* APPLICATIONS */}

          <NavLink
            to="/applications"
            className="nav-item"
            title="Applications"
          >
            <span className="nav-icon">
              <FileText size={20} />
            </span>

            <span className="nav-label">
              Applications
            </span>
          </NavLink>


          {/* =========================
              ATTENDANCE
          ========================= */}

          <div className="attendance-menu">

            <button
              type="button"
              className="nav-item attendance-menu-button"
              title="Attendance"
              onClick={() => {
                if (sidebarCollapsed) {
                  setSidebarCollapsed(false);
                }

                setAttendanceOpen(
                  (prev) => !prev
                );
              }}
            >

              <span className="nav-icon">
                <CalendarCheck size={20} />
              </span>

              <span className="nav-label">
                Attendance
              </span>

              <ChevronDown
                size={16}
                className={`attendance-arrow ${
                  attendanceOpen
                    ? "attendance-arrow-open"
                    : ""
                }`}
              />

            </button>


            {/* ATTENDANCE SUB MENU */}

            {attendanceOpen &&
              !sidebarCollapsed && (

                <div className="attendance-submenu">

                  <NavLink
                    to="/attendance"
                    className="attendance-sub-item"
                  >
                    Summary
                  </NavLink>

                  <NavLink
                    to="/attendance/students-management"
                    className="attendance-sub-item"
                  >
                    Student Management
                  </NavLink>

                  <NavLink
                    to="/attendance/students"
                    className="attendance-sub-item"
                  >
                    Student Attendance
                  </NavLink>

                  <NavLink
                    to="/attendance/scan"
                    className="attendance-sub-item"
                  >
                    QR Scan
                  </NavLink>

                  <NavLink
                    to="/attendance/qr-generate"
                    className="attendance-sub-item"
                  >
                    QR Generate
                  </NavLink>

                  <NavLink
                    to="/attendance/teacher-review"
                    className="attendance-sub-item"
                  >
                    Teacher Review
                  </NavLink>

                  <NavLink
                    to="/attendance/history"
                    className="attendance-sub-item"
                  >
                    History
                  </NavLink>

                </div>

              )}

          </div>

        </nav>


        {/* SETTINGS */}

        <div className="sidebar-bottom">

          <NavLink
            to="/settings"
            className="nav-item"
            title="Settings"
          >
            <span className="nav-icon">
              <Settings size={20} />
            </span>

            <span className="nav-label">
              Settings
            </span>
          </NavLink>

        </div>

      </aside>


      {/* =========================
          MAIN AREA
          ========================= */}

      <div className="main-area">


        {/* =========================
            TOP NAVBAR
            ========================= */}

        <header className="top-navbar">

          <div className="navbar-left">

            {/* SIDEBAR TOGGLE */}

            <button
              type="button"
              className="sidebar-toggle"
              onClick={() =>
                setSidebarCollapsed(
                  (prev) => !prev
                )
              }
              aria-label="Toggle Sidebar"
            >

              {sidebarCollapsed ? (
                <Menu size={21} />
              ) : (
                <X size={21} />
              )}

            </button>


            <div className="page-title">
              Japan Job Management
            </div>

          </div>


          {/* RIGHT */}

          <div className="navbar-right">

            <button
              type="button"
              className="notification-btn"
              title="Notifications"
            >
              <Bell size={19} />
            </button>


            <div className="admin-profile">

              <div className="admin-avatar">
                A
              </div>


              <div className="admin-info">

                <strong>
                  {currentUser?.email || "Admin"}
                </strong>

                <span>
                  Administrator
                </span>

              </div>


              <button
                type="button"
                className="logout-btn"
                onClick={handleLogout}
                title="Logout"
              >
                <LogOut size={16} />

                <span>
                  Logout
                </span>

              </button>

            </div>

          </div>

        </header>


        {/* =========================
            CONTENT
            ========================= */}

        <main className="page-content">
          <Outlet />
        </main>

      </div>

    </div>
  );
}

export default Layout;