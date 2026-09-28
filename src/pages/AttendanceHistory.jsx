import { useEffect, useMemo, useState } from "react";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  writeBatch,
} from "firebase/firestore";
import { db } from "../firebase/firebase";
import "./AttendanceHistory.css";

function AttendanceHistory() {
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState([]);

  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedClass, setSelectedClass] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");

  // =========================
  // SELECT / DELETE
  // =========================

  const [selectMode, setSelectMode] = useState(false);
  const [selectedRecords, setSelectedRecords] = useState([]);

  // =========================
  // ATTENDANCE SETTINGS
  // =========================

  const DEFAULT_ATTENDANCE_SETTINGS = {
    amOnTimeUntil: "09:05",
    amAbsentFrom: "12:00",
    pmOnTimeUntil: "13:05",
    pmAbsentFrom: "18:00",
  };

  const [attendanceSettings, setAttendanceSettings] = useState(
    DEFAULT_ATTENDANCE_SETTINGS
  );

  // =========================
  // LOAD DATA FROM FIREBASE
  // =========================

  useEffect(() => {
    const loadHistoryData = async () => {
      try {
        // =========================
        // LOAD STUDENTS
        // =========================

        const studentSnapshot = await getDocs(
          collection(db, "attendanceStudents")
        );

        const firebaseStudents = studentSnapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));

        // =========================
        // LOAD ATTENDANCE
        // =========================

        const attendanceSnapshot = await getDocs(
          collection(db, "attendance")
        );

        const firebaseAttendance = attendanceSnapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));

        // =========================
        // LOAD SETTINGS
        // =========================

        const settingsRef = doc(
          db,
          "attendanceSettings",
          "settings"
        );

        const settingsSnapshot = await getDoc(settingsRef);

        let firebaseSettings = DEFAULT_ATTENDANCE_SETTINGS;

        if (settingsSnapshot.exists()) {
          firebaseSettings = {
            ...DEFAULT_ATTENDANCE_SETTINGS,
            ...settingsSnapshot.data(),
          };
        }

        // =========================
        // SET STATE
        // =========================

        setStudents(firebaseStudents);
        setAttendance(firebaseAttendance);
        setAttendanceSettings(firebaseSettings);

        console.log(
          "Attendance History students loaded from Firebase:",
          firebaseStudents
        );

        console.log(
          "Attendance History records loaded from Firebase:",
          firebaseAttendance
        );
      } catch (error) {
        console.error(
          "Failed to load Attendance History data:",
          error
        );
      }
    };

    loadHistoryData();
  }, []);

  // =========================
  // GET STUDENT
  // =========================

  const getStudent = (studentId) => {
    return students.find(
      (student) =>
        String(student.id) === String(studentId)
    );
  };

  // =========================
  // CLASS LIST
  // =========================

  const classes = useMemo(() => {
    const classList = attendance.map((record) => {
      const student = getStudent(record.studentId);

      return (
        record.classId ||
        student?.className ||
        student?.classId ||
        "Unassigned"
      );
    });

    return [...new Set(classList)].sort();
  }, [attendance, students]);

  // =========================
  // BUILD DAILY RECORDS
  // =========================

  const dailyRecords = useMemo(() => {
    const grouped = {};

    attendance.forEach((record) => {
      // History မှာ delete လုပ်ထားတဲ့ record မပြ
      if (record.historyDeleted) {
        return;
      }

      const student = getStudent(record.studentId);

      const className =
        record.classId ||
        student?.className ||
        student?.classId ||
        "Unassigned";

      const key = `${record.date}__${record.studentId}`;

      if (!grouped[key]) {
        grouped[key] = {
          date: record.date,
          studentId: record.studentId,
          studentName: student?.name || "-",
          className,
          am: null,
          pm: null,
        };
      }

      if (record.session === "AM") {
        grouped[key].am = record;
      } else if (record.session === "PM") {
        grouped[key].pm = record;
      } else {
        // Old records without session
        // Keep them as AM so old data is not lost.
        if (!grouped[key].am) {
          grouped[key].am = record;
        }
      }
    });

    return Object.values(grouped);
  }, [attendance, students]);

  // =========================
  // LOCAL CURRENT TIME
  // =========================

  const getCurrentTime = () => {
    const now = new Date();

    return now.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // =========================
  // GET AUTOMATIC STATUS
  // =========================

  const getAutomaticStatus = (date, session) => {
    const today = new Date();

    const currentYear = today.getFullYear();
    const currentMonth = String(
      today.getMonth() + 1
    ).padStart(2, "0");
    const currentDay = String(
      today.getDate()
    ).padStart(2, "0");

    const todayString =
      `${currentYear}-${currentMonth}-${currentDay}`;

    /*
      Future date
      No attendance yet
    */
    if (date > todayString) {
      return "Not Yet";
    }

    /*
      Past date
      If there is no saved record, it is Absent.
    */
    if (date < todayString) {
      return "Absent";
    }

    /*
      Today
    */

    const currentTime = getCurrentTime();

    const onTimeUntil =
      session === "AM"
        ? attendanceSettings.amOnTimeUntil
        : attendanceSettings.pmOnTimeUntil;

    const absentFrom =
      session === "AM"
        ? attendanceSettings.amAbsentFrom
        : attendanceSettings.pmAbsentFrom;

    if (currentTime <= onTimeUntil) {
      return "Not Yet";
    }

    if (currentTime < absentFrom) {
      return "Late";
    }

    return "Absent";
  };

  // =========================
  // GET STATUS
  // =========================

  const getStatus = (record, date, session) => {
    /*
      Existing saved record always wins.

      Example:
      Student scanned at 09:10 and record is Late.
      If Settings are changed later,
      this saved record remains Late.
    */

    if (record) {
      return record.status || "Not Yet";
    }

    /*
      No saved record:
      Calculate dynamically from Settings.
    */

    return getAutomaticStatus(date, session);
  };

  // =========================
  // FILTER DAILY RECORDS
  // =========================

  const filteredRecords = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return dailyRecords
      .filter((item) => {
        const matchesSearch =
          keyword === "" ||
          String(item.studentId || "")
            .toLowerCase()
            .includes(keyword) ||
          String(item.studentName || "")
            .toLowerCase()
            .includes(keyword);

        const matchesDate =
          selectedDate === "" ||
          item.date === selectedDate;

        const matchesClass =
          selectedClass === "All" ||
          item.className === selectedClass;

        const amStatus = getStatus(
          item.am,
          item.date,
          "AM"
        );

        const pmStatus = getStatus(
          item.pm,
          item.date,
          "PM"
        );

        const matchesStatus =
          selectedStatus === "All" ||
          amStatus === selectedStatus ||
          pmStatus === selectedStatus;

        return (
          matchesSearch &&
          matchesDate &&
          matchesClass &&
          matchesStatus
        );
      })
      .sort((a, b) => {
        const dateA = a.date || "";
        const dateB = b.date || "";

        if (dateA !== dateB) {
          return dateB.localeCompare(dateA);
        }

        return String(
          a.studentId || ""
        ).localeCompare(
          String(b.studentId || "")
        );
      });
  }, [
    dailyRecords,
    search,
    selectedDate,
    selectedClass,
    selectedStatus,
    attendanceSettings,
  ]);

  // =========================
  // SUMMARY
  // =========================

  const summary = useMemo(() => {
    let total = 0;
    let present = 0;
    let late = 0;
    let absent = 0;

    filteredRecords.forEach((item) => {
      const sessions = [
        {
          record: item.am,
          session: "AM",
        },
        {
          record: item.pm,
          session: "PM",
        },
      ];

      sessions.forEach(({ record, session }) => {
        const status = getStatus(
          record,
          item.date,
          session
        );

        /*
          Only actual saved records
          count toward Total Records.
        */

        if (record) {
          total++;
        }

        if (status === "Present") {
          present += 0.5;
        }

        if (status === "Late") {
          late += 0.5;
        }

        if (status === "Absent") {
          absent += 0.5;
        }
      });
    });

    return {
      total,
      present,
      late,
      absent,
    };
  }, [
    filteredRecords,
    attendanceSettings,
  ]);

  // =========================
  // SELECT KEY
  // =========================

  const getRecordKey = (item) => {
    return `${item.date}__${item.studentId}`;
  };

  // =========================
  // TOGGLE SINGLE RECORD
  // =========================

  const toggleRecordSelection = (item) => {
    const key = getRecordKey(item);

    setSelectedRecords((prev) => {
      if (prev.includes(key)) {
        return prev.filter(
          (selectedKey) =>
            selectedKey !== key
        );
      }

      return [...prev, key];
    });
  };

  // =========================
  // SELECT ALL
  // =========================

  const allSelected =
    filteredRecords.length > 0 &&
    filteredRecords.every((item) =>
      selectedRecords.includes(
        getRecordKey(item)
      )
    );

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedRecords([]);
      return;
    }

    const allKeys = filteredRecords.map(
      (item) => getRecordKey(item)
    );

    setSelectedRecords(allKeys);
  };

  // =========================
  // DELETE SELECTED HISTORY
  // =========================

  const deleteSelectedRecords = async () => {
    if (selectedRecords.length === 0) {
      return;
    }

    try {
      const selectedSet =
        new Set(selectedRecords);

      const batch = writeBatch(db);

      attendance.forEach((record) => {
        const key =
          `${record.date}__${record.studentId}`;

        if (selectedSet.has(key)) {
          const attendanceRef = doc(
            db,
            "attendance",
            String(record.id)
          );

          batch.update(attendanceRef, {
            historyDeleted: true,
          });
        }
      });

      await batch.commit();

      const updatedAttendance =
        attendance.map((record) => {
          const key =
            `${record.date}__${record.studentId}`;

          if (selectedSet.has(key)) {
            return {
              ...record,
              historyDeleted: true,
            };
          }

          return record;
        });

      setAttendance(updatedAttendance);

      setSelectedRecords([]);
      setSelectMode(false);

      console.log(
        "Selected attendance history deleted successfully from Firebase."
      );
    } catch (error) {
      console.error(
        "Failed to delete attendance history:",
        error
      );

      alert(
        `Failed to delete attendance history.\n\n${
          error?.message ||
          "Unknown Firebase error"
        }`
      );
    }
  };

  // =========================
  // SELECT MODE
  // =========================

  const toggleSelectMode = () => {
    if (selectMode) {
      setSelectedRecords([]);
    }

    setSelectMode((prev) => !prev);
  };

  // =========================
  // CLEAR FILTERS
  // =========================

  const clearFilters = () => {
    setSearch("");
    setSelectedDate("");
    setSelectedClass("All");
    setSelectedStatus("All");
  };

  // =========================
  // FORMAT DATE
  // =========================

  const formatDate = (date) => {
    if (!date) {
      return "-";
    }

    const parts = date.split("-");

    if (parts.length !== 3) {
      return date;
    }

    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  };

  // =========================
  // STATUS CLASS
  // =========================

  const getStatusClass = (status) => {
    return `history-status history-status-${status
      .toLowerCase()
      .replace(/\s+/g, "-")}`;
  };

  // =========================
  // CHECK IN
  // =========================

  const getCheckIn = (record) => {
    if (!record) {
      return "-";
    }

    return record.checkInTime || "-";
  };

  return (
    <div className="attendance-history-page">

      {/* =========================
          HEADER
      ========================= */}

      <div className="attendance-history-header">

        <div>
          <h1>Attendance History</h1>

          <p>
            View and search student attendance records.
          </p>
        </div>

      </div>

      {/* =========================
          FILTERS
      ========================= */}

      <div className="attendance-history-filter-card">

        <div className="history-filter-group history-search">
          <label>Search</label>

          <input
            type="text"
            placeholder="Student ID or name..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />
        </div>

        <div className="history-filter-group">
          <label>Date</label>

          <input
            type="date"
            value={selectedDate}
            onChange={(e) =>
              setSelectedDate(e.target.value)
            }
          />
        </div>

        <div className="history-filter-group">
          <label>Class</label>

          <select
            value={selectedClass}
            onChange={(e) =>
              setSelectedClass(e.target.value)
            }
          >
            <option value="All">
              All Classes
            </option>

            {classes.map((className) => (
              <option
                key={className}
                value={className}
              >
                {className}
              </option>
            ))}
          </select>
        </div>

        <div className="history-filter-group">
          <label>Status</label>

          <select
            value={selectedStatus}
            onChange={(e) =>
              setSelectedStatus(e.target.value)
            }
          >
            <option value="All">
              All Status
            </option>

            <option value="Present">
              Present
            </option>

            <option value="Late">
              Late
            </option>

            <option value="Absent">
              Absent
            </option>

            <option value="Not Yet">
              Not Yet
            </option>
          </select>
        </div>

        <button
          type="button"
          className="history-clear-button"
          onClick={clearFilters}
        >
          Clear
        </button>

      </div>

      {/* =========================
          SUMMARY
      ========================= */}

      <div className="attendance-history-summary">

        <div className="history-summary-card">
          <span>Total Records</span>

          <strong>
            {summary.total}
          </strong>
        </div>

        <div className="history-summary-card">
          <span>Present</span>

          <strong className="history-present">
            {summary.present}
          </strong>
        </div>

        <div className="history-summary-card">
          <span>Late</span>

          <strong className="history-late">
            {summary.late}
          </strong>
        </div>

        <div className="history-summary-card">
          <span>Absent</span>

          <strong className="history-absent">
            {summary.absent}
          </strong>
        </div>

      </div>

      {/* =========================
          TABLE
      ========================= */}

      <div className="attendance-history-section">

        <div className="history-section-header">

          <div>
            <h2>
              Attendance Records
            </h2>

            <p>
              {filteredRecords.length} student
              {filteredRecords.length !== 1
                ? "s"
                : ""}
            </p>
          </div>

        </div>

        <div className="attendance-history-table-wrapper">

          <table className="attendance-history-table">

            <thead>

              <tr>

                <th rowSpan="2">
                  Date
                </th>

                <th rowSpan="2">
                  Student ID
                </th>

                <th rowSpan="2">
                  Student Name
                </th>

                <th rowSpan="2">
                  Class
                </th>

                <th colSpan="2">
                  AM
                </th>

                {/* PM header + select controls */}

                <th colSpan="2">

                  <div className="history-pm-header">

                    <span>
                      PM
                    </span>

                    {!selectMode && (
                      <button
                        type="button"
                        className="history-inline-select-button"
                        onClick={toggleSelectMode}
                      >
                        Select
                      </button>
                    )}

                    {selectMode && (
                      <div className="history-selection-controls">

                        <button
                          type="button"
                          className="history-select-all-button"
                          onClick={toggleSelectAll}
                        >
                          {allSelected
                            ? "Deselect All"
                            : "Select All"}
                        </button>

                        <button
                          type="button"
                          className="history-delete-button"
                          onClick={
                            deleteSelectedRecords
                          }
                          disabled={
                            selectedRecords.length === 0
                          }
                        >
                          Delete
                        </button>

                        <button
                          type="button"
                          className="history-cancel-button"
                          onClick={toggleSelectMode}
                        >
                          Cancel
                        </button>

                      </div>
                    )}

                  </div>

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

              {filteredRecords.length === 0 ? (

                <tr>

                  <td
                    colSpan="8"
                    className="attendance-history-empty"
                  >
                    No attendance records found.
                  </td>

                </tr>

              ) : (

                filteredRecords.map((item) => {

                  const amStatus = getStatus(
                    item.am,
                    item.date,
                    "AM"
                  );

                  const pmStatus = getStatus(
                    item.pm,
                    item.date,
                    "PM"
                  );

                  const recordKey =
                    getRecordKey(item);

                  const isSelected =
                    selectedRecords.includes(
                      recordKey
                    );

                  return (
                    <tr
                      key={recordKey}
                      className={
                        isSelected
                          ? "history-row-selected"
                          : ""
                      }
                    >

                      {/* DATE */}

                      <td>
                        {formatDate(item.date)}
                      </td>

                      {/* STUDENT ID */}

                      <td>
                        <strong>
                          {item.studentId || "-"}
                        </strong>
                      </td>

                      {/* NAME */}

                      <td>
                        {item.studentName || "-"}
                      </td>

                      {/* CLASS */}

                      <td>
                        {item.className}
                      </td>

                      {/* AM CHECK IN */}

                      <td>
                        {getCheckIn(item.am)}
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
                        {getCheckIn(item.pm)}
                      </td>

                      {/* PM STATUS + SELECT */}

                      <td>

                        <div className="history-status-action">

                          <span
                            className={getStatusClass(
                              pmStatus
                            )}
                          >
                            {pmStatus}
                          </span>

                          {selectMode && (
                            <input
                              type="checkbox"
                              className="history-row-checkbox"
                              checked={isSelected}
                              onChange={() =>
                                toggleRecordSelection(
                                  item
                                )
                              }
                            />
                          )}

                        </div>

                      </td>

                    </tr>
                  );
                })
              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
}

export default AttendanceHistory;