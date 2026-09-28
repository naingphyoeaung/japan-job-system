import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { useParams, useNavigate } from "react-router-dom";

import "./AttendanceClass.css";

import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
} from "firebase/firestore";

import { db } from "../firebase/firebase";

const DEFAULT_ATTENDANCE_SETTINGS = {
  attendanceEnabled: true,

  closedDates: [],

  amOnTimeUntil: "09:05",
  amAbsentFrom: "12:00",

  pmOnTimeUntil: "13:05",
  pmAbsentFrom: "18:00",
};

function AttendanceClass() {
  const { classId } = useParams();
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [editingCell, setEditingCell] = useState(null);

  const [attendanceSettings, setAttendanceSettings] = useState(
    DEFAULT_ATTENDANCE_SETTINGS
  );

  const [weekOffset, setWeekOffset] = useState(0);

  const attendanceMenuRef = useRef(null);

  const className = decodeURIComponent(classId || "");

  // =====================================
  // GET LOCAL DATE
  // =====================================

  const getLocalDate = () => {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // =====================================
  // GET CLOSED DATES
  // =====================================

  const getClosedDates = () => {
    return Array.isArray(attendanceSettings.closedDates)
      ? attendanceSettings.closedDates
      : [];
  };

  // =====================================
  // CHECK TODAY ATTENDANCE PAUSED
  // =====================================

  const isAttendancePausedForDate = (dateString) => {
    const today = getLocalDate();

    return (
      dateString === today &&
      attendanceSettings.attendanceEnabled === false
    );
  };

  // =====================================
  // CHECK CLOSED DATE
  // =====================================

  const isClosedDate = (dateString) => {
    return getClosedDates().includes(dateString);
  };

  // =====================================
  // GET ATTENDANCE SETTINGS
  // =====================================

  useEffect(() => {
    const loadAttendanceSettings = async () => {
      try {
        const settingsRef = doc(
          db,
          "attendanceSettings",
          "settings"
        );

        const snapshot = await getDoc(settingsRef);

        if (snapshot.exists()) {
          const firebaseSettings = snapshot.data();

          setAttendanceSettings({
            ...DEFAULT_ATTENDANCE_SETTINGS,
            ...firebaseSettings,
            closedDates: Array.isArray(
              firebaseSettings.closedDates
            )
              ? firebaseSettings.closedDates
              : [],
          });
        }
      } catch (error) {
        console.error(
          "Failed to load attendance settings:",
          error
        );
      }
    };

    loadAttendanceSettings();
  }, []);

  // =====================================
  // WEEK DATES
  // Sunday -> Saturday
  // =====================================

  const dates = useMemo(() => {
    const result = [];

    const todayDate = new Date();
    todayDate.setHours(0, 0, 0, 0);

    const currentDay = todayDate.getDay();

    const weekStart = new Date(todayDate);

    weekStart.setDate(
      todayDate.getDate() -
        currentDay +
        weekOffset * 7
    );

    for (let i = 0; i < 7; i++) {
      const date = new Date(weekStart);

      date.setDate(
        weekStart.getDate() + i
      );

      const year = date.getFullYear();

      const month = String(
        date.getMonth() + 1
      ).padStart(2, "0");

      const day = String(
        date.getDate()
      ).padStart(2, "0");

      result.push(
        `${year}-${month}-${day}`
      );
    }

    return result;
  }, [weekOffset]);

  // =====================================
  // WEEK LABEL
  // =====================================

  const weekLabel = useMemo(() => {
    if (dates.length !== 7) {
      return "";
    }

    const startDate = new Date(
      `${dates[0]}T00:00:00`
    );

    const endDate = new Date(
      `${dates[6]}T00:00:00`
    );

    const startText =
      startDate.toLocaleDateString(
        "en-US",
        {
          month: "short",
          day: "numeric",
        }
      );

    const endText =
      endDate.toLocaleDateString(
        "en-US",
        {
          month: "short",
          day: "numeric",
          year: "numeric",
        }
      );

    return `${startText} – ${endText}`;
  }, [dates]);

  // =====================================
  // LOAD STUDENTS + ATTENDANCE
  // =====================================

  useEffect(() => {
    const loadClassData = async () => {
      try {
        // =========================
        // LOAD STUDENTS
        // =========================

        const studentSnapshot = await getDocs(
          collection(db, "attendanceStudents")
        );

        const firebaseStudents =
          studentSnapshot.docs.map((item) => ({
            id: item.id,
            ...item.data(),
          }));

        const classStudents =
          firebaseStudents.filter(
            (student) =>
              (
                student.className ||
                student.classId ||
                "Unassigned"
              ) === className
          );

        // =========================
        // LOAD ATTENDANCE
        // =========================

        const attendanceSnapshot =
          await getDocs(
            collection(db, "attendance")
          );

        const firebaseAttendance =
          attendanceSnapshot.docs.map((item) => ({
            id: item.id,
            ...item.data(),
          }));

        setStudents(classStudents);
        setAttendance(firebaseAttendance);

        console.log(
          "Class students loaded from Firebase:",
          classStudents
        );

        console.log(
          "Attendance records loaded from Firebase:",
          firebaseAttendance
        );
      } catch (error) {
        console.error(
          "Failed to load class attendance data:",
          error
        );
      }
    };

    loadClassData();
  }, [className]);

  // =====================================
  // CLOSE MENU WHEN CLICKING OUTSIDE
  // =====================================

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        attendanceMenuRef.current &&
        !attendanceMenuRef.current.contains(
          event.target
        )
      ) {
        setEditingCell(null);
      }
    };

    document.addEventListener(
      "mousedown",
      handleOutsideClick
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };
  }, []);

  // =====================================
  // FORMAT DATE
  // =====================================

  const formatDate = (dateString) => {
    const date = new Date(
      `${dateString}T00:00:00`
    );

    return date.toLocaleDateString(
      "en-US",
      {
        month: "short",
        day: "2-digit",
        year: "numeric",
      }
    );
  };

  // =====================================
  // GET ATTENDANCE RECORD
  // =====================================

  const getAttendanceRecord = (
    studentId,
    date,
    session
  ) => {
    return attendance.find(
      (record) =>
        String(record.studentId) ===
          String(studentId) &&
        record.date === date &&
        record.session === session
    );
  };

  // =====================================
  // GET AUTOMATIC STATUS
  // =====================================

  const getAutomaticStatus = (
    dateString,
    session
  ) => {
    const today = getLocalDate();

    // =====================================
    // TODAY + ATTENDANCE OFF
    // =====================================

    if (
      dateString === today &&
      attendanceSettings.attendanceEnabled === false
    ) {
      return "Not Yet";
    }

    // =====================================
    // CLOSED DATE
    //
    // If the date is permanently closed
    // and there is no manual record,
    // it should remain Not Yet.
    // =====================================

    if (isClosedDate(dateString)) {
      return "Not Yet";
    }

    // =====================================
    // FUTURE DATE
    // =====================================

    if (dateString > today) {
      return "Not Yet";
    }

    // =====================================
    // PAST DATE
    // =====================================

    if (dateString < today) {
      return "Absent";
    }

    // =====================================
    // TODAY + ATTENDANCE ON
    // =====================================

    const now = new Date();

    const currentMinutes =
      now.getHours() * 60 +
      now.getMinutes();

    let onTimeUntil;
    let absentFrom;

    if (session === "AM") {
      onTimeUntil =
        attendanceSettings.amOnTimeUntil;

      absentFrom =
        attendanceSettings.amAbsentFrom;
    } else {
      onTimeUntil =
        attendanceSettings.pmOnTimeUntil;

      absentFrom =
        attendanceSettings.pmAbsentFrom;
    }

    const [
      onTimeHour,
      onTimeMinute,
    ] = onTimeUntil
      .split(":")
      .map(Number);

    const [
      absentHour,
      absentMinute,
    ] = absentFrom
      .split(":")
      .map(Number);

    const onTimeMinutes =
      onTimeHour * 60 +
      onTimeMinute;

    const absentMinutes =
      absentHour * 60 +
      absentMinute;

    // =====================================
    // BEFORE ON TIME CUTOFF
    // =====================================

    if (
      currentMinutes <=
      onTimeMinutes
    ) {
      return "Not Yet";
    }

    // =====================================
    // LATE
    // =====================================

    if (
      currentMinutes <
      absentMinutes
    ) {
      return "Late";
    }

    // =====================================
    // ABSENT
    // =====================================

    return "Absent";
  };

  // =====================================
  // GET EFFECTIVE STATUS
  // =====================================

  const getEffectiveStatus = (
    studentId,
    date,
    session
  ) => {
    // =====================================
    // TODAY + OFF
    //
    // Always Not Yet.
    // Existing record is NOT deleted.
    // =====================================

    if (
      isAttendancePausedForDate(date)
    ) {
      return "Not Yet";
    }

    const record =
      getAttendanceRecord(
        studentId,
        date,
        session
      );

    // =====================================
    // EXISTING RECORD ALWAYS WINS
    //
    // This is important for historical
    // closed dates that were manually edited.
    // =====================================

    if (record) {
      return record.status || "Not Yet";
    }

    // =====================================
    // CLOSED DATE WITHOUT RECORD
    // =====================================

    if (isClosedDate(date)) {
      return "Not Yet";
    }

    return getAutomaticStatus(
      date,
      session
    );
  };

  // =====================================
  // ATTENDANCE DISPLAY
  // =====================================

  const getAttendanceDisplay = (
    record,
    date,
    session
  ) => {
    // =====================================
    // TODAY + OFF
    //
    // Existing record stays in Firebase,
    // but today's screen shows Not Yet.
    // =====================================

    if (
      isAttendancePausedForDate(date)
    ) {
      return {
        symbol: "✕",
        className: "absent-mark",
        title:
          "Not Yet - Recording Paused",
      };
    }

    // =====================================
    // EXISTING SAVED RECORD
    // =====================================

    if (record) {
      if (
        record.status === "Present"
      ) {
        return {
          symbol: "✓",
          className: "present-mark",
          title: `Present${
            record.checkInTime
              ? ` - ${record.checkInTime}`
              : ""
          }`,
        };
      }

      if (
        record.status === "Late"
      ) {
        return {
          symbol: "L",
          className: "late-mark",
          title: `Late${
            record.checkInTime
              ? ` - ${record.checkInTime}`
              : ""
          }`,
        };
      }

      if (
        record.status === "Absent"
      ) {
        return {
          symbol: "A",
          className:
            "absent-status-mark",
          title: "Absent",
        };
      }

      return {
        symbol: "✕",
        className: "absent-mark",
        title: "Not Yet",
      };
    }

    // =====================================
    // CLOSED DATE WITHOUT RECORD
    // =====================================

    if (isClosedDate(date)) {
      return {
        symbol: "✕",
        className: "absent-mark",
        title: "Not Yet - Closed Date",
      };
    }

    // =====================================
    // AUTOMATIC STATUS
    // =====================================

    const automaticStatus =
      getAutomaticStatus(
        date,
        session
      );

    if (
      automaticStatus === "Present"
    ) {
      return {
        symbol: "✓",
        className: "present-mark",
        title: "Present",
      };
    }

    if (
      automaticStatus === "Late"
    ) {
      return {
        symbol: "L",
        className: "late-mark",
        title: "Late",
      };
    }

    if (
      automaticStatus === "Absent"
    ) {
      return {
        symbol: "A",
        className:
          "absent-status-mark",
        title: "Absent",
      };
    }

    return {
      symbol: "✕",
      className: "absent-mark",
      title: "Not Yet",
    };
  };

  // =====================================
  // MANUAL ATTENDANCE
  // =====================================

  const saveManualAttendance = async (
    studentId,
    date,
    session,
    status
  ) => {
    try {
      // =====================================
      // TODAY + ATTENDANCE OFF
      //
      // Do not allow manual attendance
      // for today's paused date.
      //
      // Historical dates remain editable.
      // =====================================

      if (
        isAttendancePausedForDate(date)
      ) {
        setEditingCell(null);

        alert(
          "Attendance recording is currently paused for today."
        );

        return;
      }

      const recordId =
        `${studentId}-${date}-${session}`;

      const attendanceRef = doc(
        db,
        "attendance",
        recordId
      );

      // =====================================
      // REMOVE ATTENDANCE
      // =====================================

      if (status === "Not Yet") {
        await deleteDoc(
          attendanceRef
        );

        setAttendance(
          (currentAttendance) =>
            currentAttendance.filter(
              (record) =>
                String(record.id) !==
                String(recordId)
            )
        );

        setEditingCell(null);

        return;
      }

      // =====================================
      // CREATE / UPDATE ATTENDANCE
      // =====================================

      const newRecord = {
        id: recordId,

        studentId:
          String(studentId),

        classId: className,

        date,

        session,

        checkInTime:
          status === "Absent"
            ? ""
            : new Date().toLocaleTimeString(
                "en-GB",
                {
                  hour: "2-digit",
                  minute: "2-digit",
                }
              ),

        status,

        historyDeleted: false,
      };

      await setDoc(
        attendanceRef,
        newRecord
      );

      // =====================================
      // UPDATE SCREEN IMMEDIATELY
      // =====================================

      setAttendance(
        (currentAttendance) => {
          const existingIndex =
            currentAttendance.findIndex(
              (record) =>
                String(
                  record.studentId
                ) ===
                  String(studentId) &&
                record.date === date &&
                record.session ===
                  session
            );

          if (existingIndex !== -1) {
            const updated = [
              ...currentAttendance,
            ];

            updated[existingIndex] = {
              ...updated[
                existingIndex
              ],
              ...newRecord,
            };

            return updated;
          }

          return [
            ...currentAttendance,
            newRecord,
          ];
        }
      );

      setEditingCell(null);

      console.log(
        "Attendance saved to Firebase:",
        newRecord
      );
    } catch (error) {
      console.error(
        "Failed to save attendance:",
        error
      );

      alert(
        `Failed to save attendance.\n\n${
          error?.message ||
          "Unknown Firebase error"
        }`
      );
    }
  };

  // =====================================
  // CURRENT DATE
  // =====================================

  const today = getLocalDate();

  // =====================================
  // WEEK SUMMARY
  // =====================================

  const summary = useMemo(() => {
    let present = 0;
    let late = 0;
    let absent = 0;
    let notYet = 0;

    dates.forEach((date) => {
      ["AM", "PM"].forEach(
        (session) => {
          students.forEach(
            (student) => {
              const record =
                getAttendanceRecord(
                  student.id,
                  date,
                  session
                );

              let status;

              // =====================================
              // TODAY + OFF
              // =====================================

              if (
                isAttendancePausedForDate(
                  date
                )
              ) {
                status = "Not Yet";
              }

              // =====================================
              // EXISTING RECORD
              //
              // Existing historical record always
              // takes priority.
              // =====================================

              else if (record) {
                status =
                  record.status;
              }

              // =====================================
              // CLOSED DATE WITHOUT RECORD
              // =====================================

              else if (
                isClosedDate(date)
              ) {
                status = "Not Yet";
              }

              // =====================================
              // NORMAL AUTOMATIC STATUS
              // =====================================

              else {
                status =
                  getAutomaticStatus(
                    date,
                    session
                  );
              }

              if (
                status === "Present"
              ) {
                present += 0.5;
              }

              if (
                status === "Late"
              ) {
                late += 0.5;
              }

              if (
                status === "Absent"
              ) {
                absent += 0.5;
              }

              if (
                status === "Not Yet"
              ) {
                notYet += 0.5;
              }
            }
          );
        }
      );
    });

    return {
      present,
      late,
      absent,
      notYet,
    };
  }, [
    students,
    attendance,
    dates,
    attendanceSettings,
  ]);

  // =====================================
  // RENDER
  // =====================================

  return (
    <div className="attendance-class-page">

      {/* HEADER */}

      <div className="attendance-class-header">

        <div>
          <button
            type="button"
            className="back-button"
            onClick={() =>
              navigate("/attendance")
            }
          >
            ← Back
          </button>

          <h1>{className}</h1>

          <p>
            Class Attendance
          </p>
        </div>

        <div className="attendance-class-date">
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

      {/* SUMMARY */}

      <div className="class-detail-summary">

        <div className="detail-summary-card">
          <span>Total Students</span>

          <strong>
            {students.length}
          </strong>
        </div>

        <div className="detail-summary-card">
          <span>Present</span>

          <strong className="present">
            {summary.present}
          </strong>
        </div>

        <div className="detail-summary-card">
          <span>Late</span>

          <strong className="late">
            {summary.late}
          </strong>
        </div>

        <div className="detail-summary-card">
          <span>Absent</span>

          <strong className="absent">
            {summary.absent}
          </strong>
        </div>

        <div className="detail-summary-card">
          <span>Not Yet</span>

          <strong>
            {summary.notYet}
          </strong>
        </div>

      </div>

      {/* STUDENT SECTION */}

      <div className="attendance-student-section">

        <div className="student-section-header">

          <div>
            <h2>
              Student Attendance
            </h2>

            <p>
              Attendance history by date and session
            </p>
          </div>

        </div>

        {/* WEEK NAVIGATION */}

        <div className="attendance-week-navigation">

          <button
            type="button"
            onClick={() =>
              setWeekOffset(
                (prev) => prev - 1
              )
            }
          >
            ← Previous Week
          </button>

          <div className="attendance-week-center">

            <strong>
              {weekLabel}
            </strong>

            <button
              type="button"
              onClick={() =>
                setWeekOffset(0)
              }
            >
              Today
            </button>

          </div>

          <button
            type="button"
            onClick={() =>
              setWeekOffset(
                (prev) => prev + 1
              )
            }
          >
            Next Week →
          </button>

        </div>

        {/* ATTENDANCE TABLE */}

        <div className="attendance-table-wrapper">

          <table className="attendance-table">

            <colgroup>

              <col className="student-id-column" />

              <col className="student-name-column" />

              {dates.map((date) => (
                <React.Fragment
                  key={date}
                >
                  <col className="session-column" />
                  <col className="session-column" />
                </React.Fragment>
              ))}

            </colgroup>

            <thead>

              {/* DATE ROW */}

              <tr>

                <th
                  rowSpan={2}
                  className="sticky-id"
                >
                  Student ID
                </th>

                <th
                  rowSpan={2}
                  className="sticky-name"
                >
                  Name
                </th>

                {dates.map((date) => (
                  <th
                    key={date}
                    colSpan={2}
                    className="date-header"
                  >
                    {formatDate(date)}
                  </th>
                ))}

              </tr>

              {/* AM / PM ROW */}

              <tr>

                {dates.map((date) => (
                  <React.Fragment
                    key={`${date}-sessions`}
                  >
                    <th className="session-header-cell">
                      AM
                    </th>

                    <th className="session-header-cell">
                      PM
                    </th>
                  </React.Fragment>
                ))}

              </tr>

            </thead>

            <tbody>

              {students.length === 0 ? (

                <tr>

                  <td
                    colSpan={
                      2 +
                      dates.length * 2
                    }
                    className="no-students"
                  >
                    No students found
                    in this class.
                  </td>

                </tr>

              ) : (

                students.map((student) => (

                  <tr
                    key={student.id}
                  >

                    {/* STUDENT ID */}

                    <td className="sticky-id">
                      {student.id || "-"}
                    </td>

                    {/* STUDENT NAME */}

                    <td className="sticky-name">

                      <strong>
                        {student.name || "-"}
                      </strong>

                    </td>

                    {/* 7 DAYS × AM/PM */}

                    {dates.map((date) => {

                      const amRecord =
                        getAttendanceRecord(
                          student.id,
                          date,
                          "AM"
                        );

                      const pmRecord =
                        getAttendanceRecord(
                          student.id,
                          date,
                          "PM"
                        );

                      const amDisplay =
                        getAttendanceDisplay(
                          amRecord,
                          date,
                          "AM"
                        );

                      const pmDisplay =
                        getAttendanceDisplay(
                          pmRecord,
                          date,
                          "PM"
                        );

                      return (

                        <React.Fragment
                          key={`${student.id}-${date}`}
                        >

                          {/* =====================
                              AM CELL
                          ===================== */}

                          <td className="attendance-session-cell">

                            <div
                              className="attendance-cell-wrapper"

                              ref={
                                editingCell &&
                                String(
                                  editingCell.studentId
                                ) ===
                                  String(
                                    student.id
                                  ) &&
                                editingCell.date ===
                                  date &&
                                editingCell.session ===
                                  "AM"
                                  ? attendanceMenuRef
                                  : null
                              }
                            >

                              <button
                                type="button"
                                className={`attendance-mark ${amDisplay.className}`}
                                title={`AM - ${amDisplay.title}`}
                                onClick={() =>
                                  setEditingCell({
                                    studentId:
                                      student.id,
                                    date,
                                    session:
                                      "AM",
                                  })
                                }
                              >
                                {amDisplay.symbol}
                              </button>

                              {editingCell &&
                                String(
                                  editingCell.studentId
                                ) ===
                                  String(
                                    student.id
                                  ) &&
                                editingCell.date ===
                                  date &&
                                editingCell.session ===
                                  "AM" && (

                                  <div className="attendance-status-menu">

                                    <button
                                      type="button"
                                      onClick={() =>
                                        saveManualAttendance(
                                          student.id,
                                          date,
                                          "AM",
                                          "Present"
                                        )
                                      }
                                    >
                                      Present
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() =>
                                        saveManualAttendance(
                                          student.id,
                                          date,
                                          "AM",
                                          "Late"
                                        )
                                      }
                                    >
                                      Late
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() =>
                                        saveManualAttendance(
                                          student.id,
                                          date,
                                          "AM",
                                          "Absent"
                                        )
                                      }
                                    >
                                      Absent
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() =>
                                        saveManualAttendance(
                                          student.id,
                                          date,
                                          "AM",
                                          "Not Yet"
                                        )
                                      }
                                    >
                                      Not Yet
                                    </button>

                                  </div>

                                )}

                            </div>

                          </td>

                          {/* =====================
                              PM CELL
                          ===================== */}

                          <td className="attendance-session-cell">

                            <div
                              className="attendance-cell-wrapper"

                              ref={
                                editingCell &&
                                String(
                                  editingCell.studentId
                                ) ===
                                  String(
                                    student.id
                                  ) &&
                                editingCell.date ===
                                  date &&
                                editingCell.session ===
                                  "PM"
                                  ? attendanceMenuRef
                                  : null
                              }
                            >

                              <button
                                type="button"
                                className={`attendance-mark ${pmDisplay.className}`}
                                title={`PM - ${pmDisplay.title}`}
                                onClick={() =>
                                  setEditingCell({
                                    studentId:
                                      student.id,
                                    date,
                                    session:
                                      "PM",
                                  })
                                }
                              >
                                {pmDisplay.symbol}
                              </button>

                              {editingCell &&
                                String(
                                  editingCell.studentId
                                ) ===
                                  String(
                                    student.id
                                  ) &&
                                editingCell.date ===
                                  date &&
                                editingCell.session ===
                                  "PM" && (

                                  <div className="attendance-status-menu">

                                    <button
                                      type="button"
                                      onClick={() =>
                                        saveManualAttendance(
                                          student.id,
                                          date,
                                          "PM",
                                          "Present"
                                        )
                                      }
                                    >
                                      Present
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() =>
                                        saveManualAttendance(
                                          student.id,
                                          date,
                                          "PM",
                                          "Late"
                                        )
                                      }
                                    >
                                      Late
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() =>
                                        saveManualAttendance(
                                          student.id,
                                          date,
                                          "PM",
                                          "Absent"
                                        )
                                      }
                                    >
                                      Absent
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() =>
                                        saveManualAttendance(
                                          student.id,
                                          date,
                                          "PM",
                                          "Not Yet"
                                        )
                                      }
                                    >
                                      Not Yet
                                    </button>

                                  </div>

                                )}

                            </div>

                          </td>

                        </React.Fragment>

                      );
                    })}

                  </tr>

                ))
              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
}

export default AttendanceClass; 