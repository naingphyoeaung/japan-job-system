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

  import Attendance from "./pages/Attendance";
  import AttendanceClass from "./pages/AttendanceClass";
  import AttendanceScan from "./pages/AttendanceScan";
  import AttendanceQRGenerate from "./pages/AttendanceQRGenerate";
  import AttendanceStudent from "./pages/AttendanceStudent";
  import AttendanceHistory from "./pages/AttendanceHistory";
  import AttendanceStudentManagement from "./pages/AttendanceStudentManagement";
  import Settings from "./pages/Settings";
  import AttendanceStudentAdd from "./pages/AttendanceStudentAdd";
  import AttendanceStudentEdit from "./pages/AttendanceStudentEdit";
  import AttendanceStudentDetail from "./pages/AttendanceStudentDetail";
  import AttendanceTeacherReview from "./pages/AttendanceTeacherReview";
  import AttendanceLeaderScan from "./pages/AttendanceLeaderScan";
  import PublicTeacherReview from "./pages/PublicTeacherReview";
  import PublicAttendanceStudentRegistration
  from "./pages/PublicAttendanceStudentRegistration";
  import PublicJobStudentRegistration from "./pages/PublicJobStudentRegistration";
  import EditJobStudent from "./pages/EditJobStudent";
  function App() {
    return (
      <Routes>

        {/* =====================================================
            LOGIN
            ===================================================== */}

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

        
        {/* =====================================================
            PUBLIC PAGES
            NO ADMIN LAYOUT
            NO SIDEBAR
            NO NAVBAR
            NO LOGIN
            ===================================================== */}

        {/* Public Class Leader Scan */}
        <Route
          path="/leader-scan"
          element={<AttendanceLeaderScan />}
        />

        {/* Public Teacher Review */}
        <Route
          path="/teacher-review"
          element={<PublicTeacherReview />}
        />
       <Route
  path="/student-registration"
  element={
    <PublicAttendanceStudentRegistration />
  }
/>

<Route
  path="/job-student-registration"
  element={
    <PublicJobStudentRegistration />
  }
/>
<Route
  path="/students/add"
  element={
    <PublicJobStudentRegistration mode="admin" />
  }
/>
<Route
  path="/students/edit/:id"
  element={<EditJobStudent />}
/>
        {/* =====================================================
            PROTECTED ADMIN SYSTEM
            ===================================================== */}

        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >

          {/* =====================================================
              DASHBOARD
              ===================================================== */}

          <Route
            path="/dashboard"
            element={<Dashboard />}
          />


          {/* =====================================================
              STUDENTS
              ===================================================== */}

          <Route
            path="/students"
            element={<Students />}
          />

          <Route
            path="/student/:id"
            element={<StudentDetail />}
          />
         

          {/* =====================================================
              JOBS
              ===================================================== */}

          <Route
            path="/jobs"
            element={<Jobs />}
          />


          {/* =====================================================
              COMPANIES
              ===================================================== */}

          <Route
            path="/companies"
            element={<Companies />}
          />


          {/* =====================================================
              APPLICATIONS
              ===================================================== */}

          <Route
            path="/applications"
            element={<Applications />}
          />


          {/* =====================================================
              ATTENDANCE
              ===================================================== */}

          <Route
            path="/attendance"
            element={<Attendance />}
          />

          <Route
            path="/attendance/class/:classId"
            element={<AttendanceClass />}
          />

          <Route
            path="/attendance/class/:classId/scan"
            element={<AttendanceScan />}
          />

          <Route
            path="/attendance/qr-generate"
            element={<AttendanceQRGenerate />}
          />

          <Route
            path="/attendance/students"
            element={<AttendanceStudent />}
          />

          <Route
            path="/attendance/history"
            element={<AttendanceHistory />}
          />

          <Route
            path="/attendance/scan"
            element={<AttendanceScan />}
          />

          <Route
            path="/attendance/scan/leader"
            element={<AttendanceLeaderScan />}
          />


          {/* =====================================================
              ATTENDANCE STUDENT MANAGEMENT
              ===================================================== */}

          <Route
            path="/attendance/students-management"
            element={<AttendanceStudentManagement />}
          />

          <Route
            path="/attendance/students-management/add"
            element={<AttendanceStudentAdd />}
          />

          <Route
            path="/attendance/students-management/edit/:id"
            element={<AttendanceStudentEdit />}
          />

          <Route
            path="/attendance/students/:id"
            element={<AttendanceStudentDetail />}
          />


          {/* =====================================================
              ADMIN TEACHER REVIEW
              ===================================================== */}

          <Route
            path="/attendance/teacher-review"
            element={<AttendanceTeacherReview />}
          />


          {/* =====================================================
              SETTINGS
              ===================================================== */}

          <Route
            path="/settings"
            element={<Settings />}
          />

        </Route>


        {/* =====================================================
            404
            ===================================================== */}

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