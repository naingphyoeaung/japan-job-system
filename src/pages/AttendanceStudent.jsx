import { useEffect, useMemo, useState } from "react";
import "./AttendanceStudent.css";

import { db } from "../firebase/firebase";

import {
  collection,
  getDocs,
  getDoc,
  doc,
} from "firebase/firestore";

function AttendanceStudent() {
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [selectedClass, setSelectedClass] = useState("All");

  // =========================
  // DEFAULT ATTENDANCE SETTINGS
  // =========================

  const DEFAULT_ATTENDANCE_SETTINGS = {
    amOnTimeUntil: "09:05",
    amAbsentFrom: "12:00",
    pmOnTimeUntil: "13:05",
    pmAbsentFrom: "18:00",
  };

  const [attendanceSettings, setAttendanceSettings] =
    useState(DEFAULT_ATTENDANCE_SETTINGS);

  // =========================
  // LOCAL DATE
  // =========================

  const getLocalDate = () => {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(
      date.getMonth() + 1
    ).padStart(2, "0");
    const day = String(
      date.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const today = getLocalDate();

  // =========================
  // CURRENT TIME
  // =========================

  const getCurrentTime = () => {
    const date = new Date();

    return date.toLocaleTimeString(
      "en-GB",
      {
        hour: "2-digit",
        minute: "2-digit",
      }
    );
  };

  // =========================
  // LOAD DATA FROM FIREBASE
  // =========================

  useEffect(() => {
    const loadAttendanceData = async () => {
      try {
        // ==================================================
        // 1. LOAD STUDENTS
        //
        // Student Management is responsible for
        // Add / Edit / Delete.
        //
        // Attendance Student only READS from
        // attendanceStudents.
        // ==================================================

        const studentsSnapshot =
          await getDocs(
            collection(
              db,
              "attendanceStudents"
            )
          );

        const firebaseStudents =
          studentsSnapshot.docs.map(
            (item) => ({
              id: item.id,
              ...item.data(),
            })
          );

        setStudents(
          firebaseStudents
        );

        console.log(
          "Attendance students loaded from Firebase:",
          firebaseStudents
        );

        // ==================================================
        // 2. LOAD ATTENDANCE RECORDS
        // ==================================================

        const attendanceSnapshot =
          await getDocs(
            collection(
              db,
              "attendance"
            )
          );

        const firebaseAttendance =
          attendanceSnapshot.docs.map(
            (item) => ({
              id: item.id,
              ...item.data(),
            })
          );

        setAttendance(
          firebaseAttendance
        );

        console.log(
          "Attendance records loaded from Firebase:",
          firebaseAttendance
        );

        // ==================================================
        // 3. LOAD ATTENDANCE SETTINGS
        // ==================================================

        const settingsRef = doc(
          db,
          "attendanceSettings",
          "settings"
        );

        const settingsSnapshot =
          await getDoc(
            settingsRef
          );

        if (
          settingsSnapshot.exists()
        ) {
          const firebaseSettings = {
            ...DEFAULT_ATTENDANCE_SETTINGS,
            ...settingsSnapshot.data(),
          };

          setAttendanceSettings(
            firebaseSettings
          );

          console.log(
            "Attendance settings loaded from Firebase:",
            firebaseSettings
          );
        } else {
          // Firebase settings document does not exist.
          // Use default settings only.
          setAttendanceSettings(
            DEFAULT_ATTENDANCE_SETTINGS
          );

          console.log(
            "Attendance settings document not found. Using default settings."
          );
        }
      } catch (error) {
        console.error(
          "Error loading attendance data from Firebase:",
          error
        );

        // ==================================================
        // IMPORTANT
        //
        // Do NOT restore old localStorage students here.
        //
        // Firebase is now the source of truth.
        // ==================================================

        setStudents([]);
        setAttendance([]);
        setAttendanceSettings(
          DEFAULT_ATTENDANCE_SETTINGS
        );
      }
    };

    loadAttendanceData();
  }, []);

  // =========================
  // CLASS LIST
  // =========================

  const classes = useMemo(() => {
    const classList =
      students.map(
        (student) =>
          student.className ||
          student.classId ||
          "Unassigned"
      );

    return [
      ...new Set(classList),
    ];
  }, [students]);

  // =========================
  // FILTER STUDENTS
  // =========================

  const filteredStudents =
    useMemo(() => {
      if (
        selectedClass ===
        "All"
      ) {
        return students;
      }

      return students.filter(
        (student) =>
          (
            student.className ||
            student.classId ||
            "Unassigned"
          ) === selectedClass
      );
    }, [
      students,
      selectedClass,
    ]);

  // =========================
  // GET SESSION ATTENDANCE
  // =========================

  const getAttendance = (
    studentId,
    session
  ) => {
    return attendance.find(
      (record) =>
        String(
          record.studentId
        ) ===
          String(studentId) &&
        record.date === today &&
        record.session ===
          session &&
        !record.historyDeleted
    );
  };

  // =========================
  // GET AUTOMATIC STATUS
  // =========================

  const getAutomaticStatus = (
    session
  ) => {
    const currentTime =
      getCurrentTime();

    const onTimeUntil =
      session === "AM"
        ? attendanceSettings.amOnTimeUntil
        : attendanceSettings.pmOnTimeUntil;

    const absentFrom =
      session === "AM"
        ? attendanceSettings.amAbsentFrom
        : attendanceSettings.pmAbsentFrom;

    // Before On Time cutoff
    // No check-in = Not Yet
    if (
      currentTime <=
      onTimeUntil
    ) {
      return "Not Yet";
    }

    // After On Time cutoff but
    // before Absent From
    // No check-in = Late
    if (
      currentTime <
      absentFrom
    ) {
      return "Late";
    }

    // Absent From reached
    // No check-in = Absent
    return "Absent";
  };

  // =========================
  // GET STATUS
  // =========================

  const getStatus = (
    studentId,
    session
  ) => {
    const record =
      getAttendance(
        studentId,
        session
      );

    /*
      Existing attendance record
      always wins.

      Changing attendance settings
      later will NOT overwrite an
      already saved attendance record.
    */

    if (record) {
      return (
        record.status ||
        "Not Yet"
      );
    }

    /*
      No attendance record:
      Calculate dynamically from
      current attendance settings.
    */

    return getAutomaticStatus(
      session
    );
  };

  // =========================
  // GET CHECK-IN TIME
  // =========================

  const getCheckInTime = (
    studentId,
    session
  ) => {
    const record =
      getAttendance(
        studentId,
        session
      );

    return (
      record?.checkInTime ||
      "-"
    );
  };

  // =========================
  // SUMMARY
  // =========================

  const summary = useMemo(() => {
    let present = 0;
    let late = 0;
    let absent = 0;
    let notYet = 0;

    const currentTime =
      getCurrentTime();

    const getDynamicStatus = (
      session
    ) => {
      const onTimeUntil =
        session === "AM"
          ? attendanceSettings.amOnTimeUntil
          : attendanceSettings.pmOnTimeUntil;

      const absentFrom =
        session === "AM"
          ? attendanceSettings.amAbsentFrom
          : attendanceSettings.pmAbsentFrom;

      if (
        currentTime <=
        onTimeUntil
      ) {
        return "Not Yet";
      }

      if (
        currentTime <
        absentFrom
      ) {
        return "Late";
      }

      return "Absent";
    };

    filteredStudents.forEach(
      (student) => {
        ["AM", "PM"].forEach(
          (session) => {
            const record =
              attendance.find(
                (item) =>
                  String(
                    item.studentId
                  ) ===
                    String(
                      student.id
                    ) &&
                  item.date ===
                    today &&
                  item.session ===
                    session &&
                  !item.historyDeleted
              );

            let status;

            if (record) {
              status =
                record.status ||
                "Not Yet";
            } else {
              status =
                getDynamicStatus(
                  session
                );
            }

            if (
              status ===
              "Present"
            ) {
              present += 0.5;
            } else if (
              status === "Late"
            ) {
              late += 0.5;
            } else if (
              status === "Absent"
            ) {
              absent += 0.5;
            } else {
              notYet += 0.5;
            }
          }
        );
      }
    );

    return {
      total:
        filteredStudents.length,
      present,
      late,
      absent,
      notYet,
    };
  }, [
    filteredStudents,
    attendance,
    today,
    attendanceSettings,
  ]);

  // =========================
  // STATUS CLASS
  // =========================

  const getStatusClass = (
    status
  ) => {
    return `attendance-status status-${status
      .toLowerCase()
      .replace(/\s+/g, "-")}`;
  };

  // =========================
  // RETURN
  // =========================

  return (
    <div className="attendance-student-page">

      {/* =========================
          HEADER
      ========================= */}

      <div className="attendance-student-header">

        <div>
          <h1>
            Student Attendance
          </h1>

          <p>
            View today's AM and PM
            student attendance.
          </p>
        </div>

        <div className="attendance-date">
          {new Date().toLocaleDateString(
            "en-GB",
            {
              day: "2-digit",
              month: "short",
              year: "numeric",
            }
          )}
        </div>

      </div>

      {/* =========================
          FILTER
      ========================= */}

      <div className="attendance-filter-card">

        <div className="filter-group">

          <label>
            Class
          </label>

          <select
            value={
              selectedClass
            }
            onChange={(e) =>
              setSelectedClass(
                e.target.value
              )
            }
          >
            <option value="All">
              All Classes
            </option>

            {classes.map(
              (className) => (
                <option
                  key={className}
                  value={className}
                >
                  {className}
                </option>
              )
            )}
          </select>

        </div>

      </div>

      {/* =========================
          SUMMARY
      ========================= */}

      <div className="attendance-student-summary">

        <div className="student-summary-card">
          <span>
            Total Students
          </span>

          <strong>
            {summary.total}
          </strong>
        </div>

        <div className="student-summary-card">
          <span>
            Present
          </span>

          <strong className="present">
            {summary.present}
          </strong>
        </div>

        <div className="student-summary-card">
          <span>
            Late
          </span>

          <strong className="late">
            {summary.late}
          </strong>
        </div>

        <div className="student-summary-card">
          <span>
            Absent
          </span>

          <strong className="absent">
            {summary.absent}
          </strong>
        </div>

        <div className="student-summary-card">
          <span>
            Not Yet
          </span>

          <strong className="not-yet">
            {summary.notYet}
          </strong>
        </div>

      </div>

      {/* =========================
          STUDENT TABLE
      ========================= */}

      <div className="attendance-student-section">

        <div className="student-section-header">

          <div>
            <h2>
              Student List
            </h2>

            <p>
              Today's AM / PM
              attendance status
            </p>
          </div>

        </div>

        <div className="attendance-student-table-wrapper">

          <table className="attendance-student-table">

            <thead>
              <tr>

                <th rowSpan="2">
                  ID
                </th>

                <th rowSpan="2">
                  Student Name
                </th>

                <th rowSpan="2">
                  Class
                </th>

                <th rowSpan="2">
                  JLPT
                </th>

                <th colSpan="2">
                  AM
                </th>

                <th colSpan="2">
                  PM
                </th>

              </tr>

              <tr>

                <th>
                  Check In
                </th>

                <th>
                  Status
                </th>

                <th>
                  Check In
                </th>

                <th>
                  Status
                </th>

              </tr>
            </thead>

            <tbody>

              {filteredStudents.length ===
              0 ? (

                <tr>
                  <td
                    colSpan="8"
                    className="attendance-no-students"
                  >
                    No students found.
                  </td>
                </tr>

              ) : (

                filteredStudents.map(
                  (student) => {

                    const amStatus =
                      getStatus(
                        student.id,
                        "AM"
                      );

                    const pmStatus =
                      getStatus(
                        student.id,
                        "PM"
                      );

                    return (
                      <tr
                        key={
                          student.id
                        }
                      >

                        {/* ID */}

                        <td>
                          {student.id ||
                            "-"}
                        </td>

                        {/* NAME */}

                        <td>
                          <strong>
                            {student.name ||
                              "-"}
                          </strong>
                        </td>

                        {/* CLASS */}

                        <td>
                          {student.className ||
                            student.classId ||
                            "Unassigned"}
                        </td>

                        {/* JLPT */}

                        <td>
                          {student.jlptLevel ||
                            student.level ||
                            "-"}
                        </td>

                        {/* AM CHECK IN */}

                        <td>
                          {getCheckInTime(
                            student.id,
                            "AM"
                          )}
                        </td>

                        {/* AM STATUS */}

                        <td>
                          <span
                            className={getStatusClass(
                              amStatus
                            )}
                          >
                            {amStatus}
                          </span>
                        </td>

                        {/* PM CHECK IN */}

                        <td>
                          {getCheckInTime(
                            student.id,
                            "PM"
                          )}
                        </td>

                        {/* PM STATUS */}

                        <td>
                          <span
                            className={getStatusClass(
                              pmStatus
                            )}
                          >
                            {pmStatus}
                          </span>
                        </td>

                      </tr>
                    );
                  }
                )

              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
}

export default AttendanceStudent;