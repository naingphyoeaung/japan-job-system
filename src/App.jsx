import { Routes, Route, Navigate } from "react-router-dom";

import Layout from "./components/Layout";
import DormitoryLeaderLayout from "./components/DormitoryLeaderLayout";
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
import PublicAttendanceStudentRegistration from "./pages/PublicAttendanceStudentRegistration";
import PublicJobStudentRegistration from "./pages/PublicJobStudentRegistration";
import EditJobStudent from "./pages/EditJobStudent";

import DormitoryManagement from "./pages/DormitoryManagement";
import DormitoryLeaderAccounts from "./pages/DormitoryLeaderAccounts";
import DormitoryLeaderLogin from "./pages/DormitoryLeaderLogin";
import DormitoryLeaderDashboard from "./pages/DormitoryLeaderDashboard";
import DormitoryLeaderPassword from "./pages/DormitoryLeaderPassword";
import MonthlyDormitoryConfirmation from "./pages/MonthlyDormitoryConfirmation";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />

      {/* Dormitory Leader Login */}
      <Route
        path="/dormitory-leader-login"
        element={<DormitoryLeaderLogin />}
      />

      {/* Public Pages */}
      <Route path="/leader-scan" element={<AttendanceLeaderScan />} />
      <Route path="/teacher-review" element={<PublicTeacherReview />} />
      <Route
        path="/student-registration"
        element={<PublicAttendanceStudentRegistration />}
      />
      <Route
        path="/job-student-registration"
        element={<PublicJobStudentRegistration />}
      />
      <Route
        path="/students/add"
        element={<PublicJobStudentRegistration mode="admin" />}
      />
      <Route
        path="/students/edit/:id"
        element={<EditJobStudent />}
      />

      {/* Dormitory Leader Portal */}
      <Route
        element={
          <ProtectedRoute
            allowedRoles={["dormitoryLeader"]}
            unauthenticatedPath="/dormitory-leader-login"
          >
            <DormitoryLeaderLayout />
          </ProtectedRoute>
        }
      >
        <Route
          path="/dormitory-leader"
          element={<DormitoryLeaderDashboard />}
        />
        <Route
          path="/dormitory-leader/dormitory"
          element={<DormitoryManagement />}
        />
        <Route
          path="/dormitory-leader/monthly-confirmation"
          element={<MonthlyDormitoryConfirmation />}
        />
        <Route
          path="/dormitory-leader/password"
          element={<DormitoryLeaderPassword />}
        />
      </Route>

      {/* Existing Protected System */}
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/students" element={<Students />} />
        <Route path="/student/:id" element={<StudentDetail />} />

        <Route path="/jobs" element={<Jobs />} />
        <Route path="/companies" element={<Companies />} />
        <Route path="/applications" element={<Applications />} />

        {/* Dormitory Management */}
        <Route
          path="/dormitory"
          element={
            <ProtectedRoute
              allowedRoles={["admin", "teacher"]}
              requireDormitoryLeader
            >
              <DormitoryManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dormitory/monthly-confirmation"
          element={
            <ProtectedRoute
              allowedRoles={["admin", "teacher"]}
              requireDormitoryLeader
            >
              <MonthlyDormitoryConfirmation />
            </ProtectedRoute>
          }
        />

        <Route path="/attendance" element={<Attendance />} />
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
        <Route path="/attendance/students" element={<AttendanceStudent />} />
        <Route path="/attendance/history" element={<AttendanceHistory />} />
        <Route path="/attendance/scan" element={<AttendanceScan />} />
        <Route
          path="/attendance/scan/leader"
          element={<AttendanceLeaderScan />}
        />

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

        <Route
          path="/attendance/teacher-review"
          element={<AttendanceTeacherReview />}
        />

        <Route path="/settings" element={<Settings />} />

        {/* Admin: Dormitory Leader Account Management */}
        <Route
          path="/settings/dormitory-leader-accounts"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <DormitoryLeaderAccounts />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
