import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import "./AttendanceScan.css";

import { db } from "../firebase/firebase";

import {
  getDoc,
  setDoc,
  doc,
} from "firebase/firestore";

function AttendanceLeaderScan() {
  const scannerRef = useRef(null);

  // Prevent the same QR from being processed repeatedly
  // while html5-qrcode is continuously detecting it.
  const scanProcessingRef = useRef(false);

  const [scanSession, setScanSession] = useState(() => {
    return new Date().getHours() < 12
      ? "AM"
      : "PM";
  });

  const [scanning, setScanning] = useState(false);

  const [scanMessage, setScanMessage] =
    useState("");

  const [lastStudent, setLastStudent] =
    useState(null);

  const [scanStats, setScanStats] = useState({
    success: 0,
    duplicate: 0,
    failed: 0,
  });

 const DEFAULT_ATTENDANCE_SETTINGS = {
  attendanceEnabled: true,

  amOnTimeUntil: "09:05",
  amAbsentFrom: "12:00",
  pmOnTimeUntil: "13:05",
  pmAbsentFrom: "18:00",
};
  // =========================
  // GET TODAY
  // =========================

  const getToday = () => {
    const now = new Date();

    const year = now.getFullYear();

    const month = String(
      now.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
      now.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // =========================
  // GET CURRENT TIME
  // =========================

  const getCurrentTime = () => {
    const now = new Date();

    return now.toLocaleTimeString(
      "en-GB",
      {
        hour: "2-digit",
        minute: "2-digit",
      }
    );
  };

  // =========================
  // GET ATTENDANCE SETTINGS
  // =========================

  const getAttendanceSettings =
    async () => {
      try {
        const settingsRef = doc(
          db,
          "attendanceSettings",
          "settings"
        );

        const settingsSnapshot =
          await getDoc(settingsRef);

        if (
          settingsSnapshot.exists()
        ) {
          return {
            ...DEFAULT_ATTENDANCE_SETTINGS,
            ...settingsSnapshot.data(),
          };
        }

        return DEFAULT_ATTENDANCE_SETTINGS;
      } catch (error) {
        console.error(
          "Attendance settings error:",
          error
        );

        return DEFAULT_ATTENDANCE_SETTINGS;
      }
    };

  // =========================
  // GET AUTOMATIC STATUS
  // =========================

  const getAutomaticStatus =
    async (
      session,
      currentTime
    ) => {
      const settings =
        await getAttendanceSettings();

      const onTimeUntil =
        session === "AM"
          ? settings.amOnTimeUntil
          : settings.pmOnTimeUntil;

      const absentFrom =
        session === "AM"
          ? settings.amAbsentFrom
          : settings.pmAbsentFrom;

      if (
        currentTime <=
        onTimeUntil
      ) {
        return "Present";
      }

      if (
        currentTime <
        absentFrom
      ) {
        return "Late";
      }

      return "Absent";
    };

  // =========================
  // STOP SCANNER
  // =========================

  const stopScanner = async () => {
    const scanner =
      scannerRef.current;

    try {
      if (scanner) {
        if (scanner.isScanning) {
          await scanner.stop();
        }

        await scanner.clear();
      }
    } catch (error) {
      console.error(
        "Scanner stop error:",
        error
      );
    }

    scannerRef.current = null;
    setScanning(false);

    // Allow scanning again if scanner is restarted.
    scanProcessingRef.current = false;
  };

  // =========================
  // HANDLE SCAN RESULT
  // =========================

  const handleScanResult =
    async (decodedText) => {

      // ==========================================
      // PREVENT REPEATED QR DETECTION
      // ==========================================

      if (scanProcessingRef.current) {
        return;
      }

      scanProcessingRef.current = true;

      try {
        const studentId =
          String(decodedText).trim();

        console.log(
          "📷 QR decodedText:",
          decodedText
        );

        console.log(
          "🆔 Student ID used for Firebase:",
          studentId
        );

        // ==========================================
        // INVALID QR
        // ==========================================

        if (!studentId) {
          setScanMessage(
            "Invalid QR code."
          );

          setScanStats(
            (prev) => ({
              ...prev,
              failed:
                prev.failed + 1,
            })
          );

          return;
        }

        // ==========================================
        // LOAD PUBLIC STUDENT
        // ==========================================

        let student;

        try {
          const studentRef = doc(
            db,
            "attendancePublicStudents",
            studentId
          );

          const studentSnapshot =
            await getDoc(studentRef);

          console.log(
            "🔎 Public student document:",
            studentId,
            studentSnapshot.exists()
          );

          if (
            !studentSnapshot.exists()
          ) {
            setScanMessage(
              "Student not found."
            );

            setLastStudent(null);

            setScanStats(
              (prev) => ({
                ...prev,
                failed:
                  prev.failed + 1,
              })
            );

            return;
          }

          student = {
            id: studentSnapshot.id,
            ...studentSnapshot.data(),
          };

        } catch (error) {
          console.error(
            "Failed to find public student:",
            error
          );

          setScanMessage(
            "Unable to find student. Please try again."
          );

          setScanStats(
            (prev) => ({
              ...prev,
              failed:
                prev.failed + 1,
            })
          );

          return;
        }

   // ==========================================
// TODAY / TIME / SESSION
// ==========================================

const today =
  getToday();

const currentTime =
  getCurrentTime();

const session =
  scanSession;

// ==========================================
// CHECK ATTENDANCE RECORDING STATUS
// ==========================================

const attendanceSettings =
  await getAttendanceSettings();

if (
  attendanceSettings.attendanceEnabled === false
) {
  setLastStudent({
    ...student,
    scanStatus: "paused",
    attendanceStatus: "Recording Paused",
    scanSession: session,
    scanTime: currentTime,
  });

  setScanMessage(
    "Attendance recording is currently paused."
  );

  return;
}

        // ==========================================
        // CLASS
        // ==========================================

        const studentClass =
          student.className ||
          student.classId ||
          "Unassigned";

        // ==========================================
        // AUTOMATIC STATUS
        // ==========================================

        const status =
          await getAutomaticStatus(
            session,
            currentTime
          );

        // ==========================================
        // DETERMINISTIC RECORD ID
        // ==========================================

        const recordId =
          `${student.id}-${today}-${session}`;

        const newRecord = {
          id: recordId,
          studentId: student.id,
          classId: studentClass,
          date: today,
          session,
          checkInTime: currentTime,
          status,
          historyDeleted: false,
        };

        // ==========================================
        // SAVE ATTENDANCE
        // ==========================================

        try {
          await setDoc(
            doc(
              db,
              "attendance",
              String(recordId)
            ),
            newRecord
          );

          console.log(
            "✅ Attendance saved:",
            newRecord
          );

        } catch (error) {
          console.error(
            "Firebase attendance save error:",
            error
          );

          // ========================================
          // DUPLICATE
          // ========================================

          /*
            Public scanner is not allowed to read
            the attendance collection.

            The attendance document ID is deterministic:

            A0006-2026-09-17-PM

            Firestore rules prevent creating the same
            attendance document again.

            Therefore a permission-denied error here
            normally means this attendance already
            exists.
          */

          if (
            error?.code ===
            "permission-denied"
          ) {
            setLastStudent({
              ...student,
              scanStatus: "duplicate",
              attendanceStatus: "Already Marked",
              scanSession: session,
              scanTime: currentTime,
            });

            setScanMessage(
              `${student.name} is already marked for ${session}.`
            );

            setScanStats(
              (prev) => ({
                ...prev,
                duplicate:
                  prev.duplicate + 1,
              })
            );

            return;
          }

          // ========================================
          // OTHER FIREBASE ERROR
          // ========================================

          setScanMessage(
            "Attendance could not be recorded. Please try again."
          );

          setScanStats(
            (prev) => ({
              ...prev,
              failed:
                prev.failed + 1,
            })
          );

          return;
        }

        // ==========================================
        // LAST SCAN
        // ==========================================

        setLastStudent({
          ...student,
          scanStatus: "success",
          attendanceStatus: status,
          scanSession: session,
          scanTime: currentTime,
        });

        setScanMessage(
          `${student.name} attendance recorded successfully.`
        );

        // ==========================================
        // SUCCESS STATS
        // ==========================================

        setScanStats(
          (prev) => ({
            ...prev,
            success:
              prev.success + 1,
          })
        );

      } finally {

        /*
          html5-qrcode continuously detects the same
          QR while it remains inside the camera frame.

          Keep processing locked briefly so one QR
          does not create multiple requests.

          After 1.5 seconds the next student's QR
          can be scanned normally.
        */

        setTimeout(() => {
          scanProcessingRef.current = false;
        }, 500);
      }
    };

  // =========================
  // START SCANNER
  // =========================

  const startScanner =
    async () => {

      if (scanning) return;

      setScanMessage("");
      setLastStudent(null);

      // Reset scan lock
      scanProcessingRef.current = false;

      const scanner =
        new Html5Qrcode(
          "qr-reader"
        );

      scannerRef.current =
        scanner;

      try {
        await scanner.start(
          {
            facingMode:
              "environment",
          },
          {
            fps: 10,
            qrbox: {
              width: 250,
              height: 250,
            },
          },
          async (
            decodedText
          ) => {
            await handleScanResult(
              decodedText
            );
          },
          () => {}
        );

        setScanning(true);

      } catch (error) {
        console.error(
          "Camera error:",
          error
        );

        setScanMessage(
          "Camera could not be started. Please check camera permission."
        );

        scannerRef.current =
          null;

        setScanning(false);

        scanProcessingRef.current =
          false;
      }
    };

  // =========================
  // CLEANUP
  // =========================

  useEffect(() => {
    return () => {
      const cleanup = async () => {
        const scanner =
          scannerRef.current;

        try {
          if (scanner) {
            if (
              scanner.isScanning
            ) {
              await scanner.stop();
            }

            await scanner.clear();
          }
        } catch (error) {
          console.error(
            "Scanner cleanup error:",
            error
          );
        }

        scannerRef.current =
          null;

        scanProcessingRef.current =
          false;
      };

      cleanup();
    };
  }, []);

  // =========================
  // RESET RESULT
  // =========================

  const resetScanResult =
    () => {
      setLastStudent(null);
      setScanMessage("");
    };

  return (
    <div className="attendance-scan-page">

      <div className="attendance-scan-header">

        <div>
          <h1>
            Class Leader Scan
          </h1>

          <p>
            Scan each student's QR code to record attendance.
          </p>
        </div>

      </div>

      <div className="attendance-scan-layout">

        {/* ==================================================
            SCANNER
        ================================================== */}

        <div className="attendance-scan-card">

          <div className="scan-card-header">

            <div>
              <h2>
                Student Check-In
              </h2>

              <p>
                Select session and scan student QR.
              </p>
            </div>

            <span
              className={
                scanning
                  ? "scanner-status active"
                  : "scanner-status"
              }
            >
              {scanning
                ? "Camera Active"
                : "Camera Off"}
            </span>

          </div>

          {/* SESSION */}

          <div className="scan-session-selector">

            <span>
              Session
            </span>

            <div className="scan-session-buttons">

              <button
                type="button"
                className={
                  scanSession ===
                  "AM"
                    ? "active"
                    : ""
                }
                onClick={() =>
                  setScanSession(
                    "AM"
                  )
                }
                disabled={
                  scanning
                }
              >
                AM
              </button>

              <button
                type="button"
                className={
                  scanSession ===
                  "PM"
                    ? "active"
                    : ""
                }
                onClick={() =>
                  setScanSession(
                    "PM"
                  )
                }
                disabled={
                  scanning
                }
              >
                PM
              </button>

            </div>

          </div>

          {/* QR CAMERA */}

          <div className="qr-camera-container">

            <div id="qr-reader"></div>

            {!scanning && (
              <div className="qr-camera-placeholder">

                <div className="qr-placeholder-icon">
                  QR
                </div>

                <h3>
                  Camera is ready
                </h3>

                <p>
                  Press Start Scanner to begin.
                </p>

              </div>
            )}

          </div>

          {/* CONTROLS */}

          <div className="scanner-controls">

            {!scanning ? (
              <button
                type="button"
                className="start-scan-button"
                onClick={
                  startScanner
                }
              >
                Start Scanner
              </button>
            ) : (
              <button
                type="button"
                className="stop-scan-button"
                onClick={
                  stopScanner
                }
              >
                Stop Scanner
              </button>
            )}

          </div>

          {/* MESSAGE */}

          {scanMessage && (
            <div
              className={`scan-message ${
                lastStudent?.scanStatus ===
                "success"
                  ? "success"
                  : lastStudent?.scanStatus ===
                    "duplicate"
                  ? "duplicate"
                  : "error"
              }`}
            >
              {scanMessage}
            </div>
          )}

        </div>

        {/* ==================================================
            SIDE
        ================================================== */}

        <div className="attendance-scan-side">

          {/* LAST SCAN */}

          <div className="scan-result-card">

            <div className="scan-result-header">

              <h2>
                Last Scan
              </h2>

              {lastStudent && (
                <button
                  type="button"
                  onClick={
                    resetScanResult
                  }
                >
                  Clear
                </button>
              )}

            </div>

            {lastStudent ? (

              <div className="student-scan-result">

                <div className="student-result-avatar">
                  {lastStudent.name
                    ?.charAt(0)
                    ?.toUpperCase() ||
                    "S"}
                </div>

                <div className="student-result-info">

                  <h3>
                    {lastStudent.name}
                  </h3>

                  <p>
                    ID:{" "}
                    {lastStudent.id}
                  </p>

                </div>

               <div
  className={`result-status ${
    lastStudent.scanStatus
  }`}
>
  {lastStudent.scanStatus ===
  "success"
    ? lastStudent.attendanceStatus
    : lastStudent.scanStatus ===
      "paused"
    ? "Recording Paused"
    : "Already Marked"}
</div>

                <div className="result-details">

                  <div>
                    <span>
                      Class
                    </span>

                    <strong>
                      {lastStudent.className ||
                        lastStudent.classId ||
                        "Unassigned"}
                    </strong>
                  </div>

                  <div>
                    <span>
                      Session
                    </span>

                    <strong>
                      {
                        lastStudent.scanSession
                      }
                    </strong>
                  </div>

                  <div>
                    <span>
                      Check-in
                    </span>

                    <strong>
                      {
                        lastStudent.scanTime
                      }
                    </strong>
                  </div>

                </div>

              </div>

            ) : (

              <div className="no-scan-result">

                <p>
                  No student scanned yet.
                </p>

              </div>

            )}

          </div>

          {/* SCAN SUMMARY */}

          <div className="scan-stat-card">

            <h2>
              Scan Summary
            </h2>

            <div className="scan-stat-grid">

              <div>
                <span>
                  Successful
                </span>

                <strong className="success-number">
                  {
                    scanStats.success
                  }
                </strong>
              </div>

              <div>
                <span>
                  Duplicate
                </span>

                <strong className="duplicate-number">
                  {
                    scanStats.duplicate
                  }
                </strong>
              </div>

              <div>
                <span>
                  Failed
                </span>

                <strong className="failed-number">
                  {
                    scanStats.failed
                  }
                </strong>
              </div>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}

export default AttendanceLeaderScan;