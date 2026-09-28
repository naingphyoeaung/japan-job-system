import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  collection,
  getDocs,
} from "firebase/firestore";
import { db } from "../firebase/firebase";
import "./Attendance.css";

function Attendance() {
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState([]);

  useEffect(() => {
  const loadAttendanceData = async () => {
    try {
      // Load students from Firebase
      const studentSnapshot = await getDocs(
        collection(db, "attendanceStudents")
      );

      const firebaseStudents =
        studentSnapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));

      // Load attendance records from Firebase
      const attendanceSnapshot = await getDocs(
        collection(db, "attendance")
      );

      const firebaseAttendance =
        attendanceSnapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));

      setStudents(firebaseStudents);
      setAttendance(firebaseAttendance);

      console.log(
        "Attendance students loaded:",
        firebaseStudents
      );

      console.log(
        "Attendance records loaded:",
        firebaseAttendance
      );
    } catch (error) {
      console.error(
        "Failed to load attendance data:",
        error
      );
    }
  };

  loadAttendanceData();
}, []);

  /* =========================
     LOCAL DATE
  ========================= */

  const getLocalDate = () => {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const today = getLocalDate();

  /* =========================
     CLASS GROUPING
  ========================= */

  const classMap = useMemo(() => {
    return students.reduce((acc, student) => {
      const className =
        student.className ||
        student.classId ||
        "Unassigned";

      if (!acc[className]) {
        acc[className] = [];
      }

      acc[className].push(student);

      return acc;
    }, {});
  }, [students]);

  const classes = Object.entries(classMap);

  /* =========================
     STUDENT CLASS
  ========================= */

  const getStudentClass = (student) => {
    return (
      student.className ||
      student.classId ||
      "Unassigned"
    );
  };

  /* =========================
     ALL ATTENDANCE RECORDS
  ========================= */

  const getStudentAttendance = (studentId) => {
    return attendance.filter(
      (record) =>
        String(record.studentId) === String(studentId)
    );
  };

  /* =========================
     OVERALL SUMMARY
  ========================= */

 const overallSummary = useMemo(() => {
  let present = 0;
  let late = 0;
  let absent = 0;

  attendance.forEach((record) => {
    if (record.status === "Present") {
      present += 0.5;
    }

    if (record.status === "Late") {
      late += 0.5;
    }

    if (record.status === "Absent") {
      absent += 0.5;
    }
  });

  const totalRecords =
    present +
    late +
    absent;

  const attendanceRate =
    totalRecords > 0
      ? Math.round(
          ((present + late) /
            totalRecords) *
            100
        )
      : 0;

  return {
    present,
    late,
    absent,
    totalRecords,
    attendanceRate,
  };
}, [attendance]);

  /* =========================
     CLASS SUMMARY
     ALL DATES + ALL SESSIONS
  ========================= */

  const getClassSummary = (classStudents) => {
    const studentIds = new Set(
      classStudents.map((student) =>
        String(student.id)
      )
    );

    const classAttendance =
      attendance.filter((record) =>
        studentIds.has(
          String(record.studentId)
        )
      );

    let present = 0;
let late = 0;
let absent = 0;

classAttendance.forEach((record) => {
  if (record.status === "Present") {
    present += 0.5;
  }

  if (record.status === "Late") {
    late += 0.5;
  }

  if (record.status === "Absent") {
    absent += 0.5;
  }
});

    const totalRecords =
      present +
      late +
      absent;

    const attendanceRate =
      totalRecords > 0
        ? Math.round(
            ((present + late) /
              totalRecords) *
              100
          )
        : 0;

    /* Unique attendance dates */
    const attendanceDates = [
      ...new Set(
        classAttendance
          .map((record) => record.date)
          .filter(Boolean)
      ),
    ].sort();

    /* Number of AM / PM sessions */
    const sessionCount =
      classAttendance.length;

    return {
      present,
      late,
      absent,
      totalRecords,
      attendanceDates,
      sessionCount,
      attendanceRate,
    };
  };

  /* =========================
     DATE RANGE DISPLAY
  ========================= */

  const getDateRangeText = () => {
    const dates = attendance
      .map((record) => record.date)
      .filter(Boolean)
      .sort();

    if (dates.length === 0) {
      return "No attendance records";
    }

    const firstDate = dates[0];
    const lastDate =
      dates[dates.length - 1];

    if (firstDate === lastDate) {
      return new Date(
        `${firstDate}T00:00:00`
      ).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    }

    const firstFormatted =
      new Date(
        `${firstDate}T00:00:00`
      ).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });

    const lastFormatted =
      new Date(
        `${lastDate}T00:00:00`
      ).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });

    return `${firstFormatted} – ${lastFormatted}`;
  };

  return (
    <div className="attendance-page">

      {/* =========================
          HEADER
      ========================= */}

      <div className="attendance-header">

        <div>
          <h1>Attendance</h1>

          <p>
            Manage student attendance
          </p>
        </div>

        <div className="attendance-date">
          {new Date(
            `${today}T00:00:00`
          ).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })}
        </div>

      </div>

      {/* =========================
          SUMMARY
      ========================= */}

      <div className="attendance-summary">

        <div className="attendance-card">
          <span>Classes</span>

          <strong>
            {classes.length}
          </strong>
        </div>

        <div className="attendance-card">
          <span>Present</span>

          <strong className="present">
            {overallSummary.present}
          </strong>
        </div>

        <div className="attendance-card">
          <span>Absent</span>

          <strong className="absent">
            {overallSummary.absent}
          </strong>
        </div>

        <div className="attendance-card">
          <span>Late</span>

          <strong className="late">
            {overallSummary.late}
          </strong>
        </div>

        <div className="attendance-card">
          <span>Attendance Rate</span>

          <strong>
            {overallSummary.attendanceRate}%
          </strong>
        </div>

      </div>

      {/* =========================
          CLASS LIST
      ========================= */}

      <div className="attendance-section">

        <div className="section-title">

          <div>
            <h2>Class List</h2>

            <p>
              Attendance records:{" "}
              {getDateRangeText()}
            </p>
          </div>

        </div>

        {classes.length === 0 ? (

          <div className="attendance-empty">

            <h3>
              No classes found
            </h3>

            <p>
              Assign students to a class first.
            </p>

          </div>

        ) : (

          <div className="class-grid">

            {classes.map(
              ([className, classStudents]) => {

                const classSummary =
                  getClassSummary(
                    classStudents
                  );

                return (
                  <div
                    className="class-card"
                    key={className}
                  >

                    {/* CLASS HEADER */}

                    <div className="class-header">

                      <div>

                        <h3>
                          {className}
                        </h3>

                        <span>
                          {classStudents.length}{" "}
                          Students
                        </span>

                      </div>

                      <div className="class-badge">
                        {className
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                    </div>

                    {/* ATTENDANCE */}

                    <div className="class-stats">

                      <div>
                        <span>
                          Present
                        </span>

                        <strong className="present">
                          {classSummary.present}
                        </strong>
                      </div>

                      <div>
                        <span>
                          Late
                        </span>

                        <strong className="late">
                          {classSummary.late}
                        </strong>
                      </div>

                      <div>
                        <span>
                          Absent
                        </span>

                        <strong className="absent">
                          {classSummary.absent}
                        </strong>
                      </div>

                      <div>
                        <span>
                          Sessions
                        </span>

                        <strong>
                          {classSummary.sessionCount}
                        </strong>
                      </div>

                    </div>

                    {/* FOOTER */}

                    <div className="class-footer">

                      <div>

                        <span>
                          Attendance Rate
                        </span>

                        <strong>
                          {classSummary.attendanceRate}%
                        </strong>

                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            `/attendance/class/${encodeURIComponent(
                              className
                            )}`
                          )
                        }
                      >
                        View Attendance
                      </button>

                    </div>

                  </div>
                );
              }
            )}

          </div>

        )}

      </div>

    </div>
  );
}

export default Attendance;