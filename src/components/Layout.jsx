import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";

import {
  Menu,
  X,
  LayoutDashboard,
  GraduationCap,
  BriefcaseBusiness,
  Building2,
  FileText,
  Settings,
  Bell,
  LogOut,
} from "lucide-react";

import "./Layout.css";

function Layout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("login");
    navigate("/login");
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
                  Admin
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