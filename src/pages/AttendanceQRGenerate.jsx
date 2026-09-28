import { useEffect, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";

import {
  collection,
  getDocs,
} from "firebase/firestore";

import { db } from "../firebase/firebase";

import "./AttendanceQRGenerate.css";

function AttendanceQRGenerate() {
  const [students, setStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] =
    useState("");
  const [loading, setLoading] = useState(true);

  // ==========================================
  // LOAD ATTENDANCE STUDENTS FROM FIREBASE
  // ==========================================
  useEffect(() => {
    const loadStudents = async () => {
      try {
        console.log(
          "Loading attendance students for QR..."
        );

        const snapshot = await getDocs(
          collection(db, "attendanceStudents")
        );

        const firebaseStudents =
          snapshot.docs.map((item) => ({
            id: item.id,
            ...item.data(),
          }));

        setStudents(firebaseStudents);

        console.log(
          "✅ Attendance students loaded for QR:",
          firebaseStudents
        );
      } catch (error) {
        console.error(
          "❌ Failed to load attendance students for QR:",
          error
        );

        alert(
          `Failed to load students.\n\n${
            error?.message ||
            "Unknown Firebase error"
          }`
        );
      } finally {
        setLoading(false);
      }
    };

    loadStudents();
  }, []);

  const selectedStudent = students.find(
    (student) =>
      String(student.id) ===
      String(selectedStudentId)
  );

  // ==========================================
  // DOWNLOAD QR
  // ==========================================
  const downloadQR = () => {
    if (!selectedStudent) return;

    const canvas = document.querySelector(
      "#student-qr canvas"
    );

    if (!canvas) return;

    const image = canvas.toDataURL("image/png");

    const link = document.createElement("a");

    link.href = image;
    link.download = `${selectedStudent.id}-QR.png`;

    link.click();
  };

  // ==========================================
  // PRINT QR
  // ==========================================
  const printQR = () => {
    if (!selectedStudent) return;

    const canvas = document.querySelector(
      "#student-qr canvas"
    );

    if (!canvas) return;

    const image = canvas.toDataURL("image/png");

    const printWindow = window.open(
      "",
      "_blank"
    );

    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>Student QR Code</title>

          <style>
            body {
              margin: 0;
              padding: 40px;
              text-align: center;
              font-family: Arial, sans-serif;
            }

            img {
              width: 250px;
              height: 250px;
              margin: 20px;
            }

            h1 {
              margin-bottom: 5px;
            }

            p {
              margin: 5px;
            }
          </style>
        </head>

        <body>
          <h1>
            ${selectedStudent.name || "-"}
          </h1>

          <p>
            Student ID: ${selectedStudent.id}
          </p>

          <img src="${image}" />

          <p>
            Class:
            ${
              selectedStudent.className ||
              "Unassigned"
            }
          </p>

          <p>
            JLPT:
            ${
              selectedStudent.jlptLevel ||
              "-"
            }
          </p>
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();

    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 300);
  };

  return (
    <div className="attendance-qr-page">

      {/* HEADER */}

      <div className="attendance-qr-header">

        <div>
          <h1>QR Generate</h1>

          <p>
            Generate a QR code for an attendance student.
          </p>
        </div>

        <div className="attendance-qr-date">
          {new Date().toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })}
        </div>

      </div>


      {/* CONTENT */}

      <div className="attendance-qr-content">

        <div className="attendance-qr-card">

          <div className="attendance-qr-card-header">

            <div>
              <h2>
                Generate Student QR
              </h2>

              <p>
                Select an attendance student.
              </p>
            </div>

          </div>


          {/* STUDENT SELECT */}

          <div className="attendance-qr-select-group">

            <label>
              Student
            </label>

            <select
              value={selectedStudentId}
              onChange={(e) =>
                setSelectedStudentId(
                  e.target.value
                )
              }
              disabled={loading}
            >
              <option value="">
                {loading
                  ? "Loading Students..."
                  : "Select Student"}
              </option>

              {students.map((student) => (
                <option
                  key={student.id}
                  value={student.id}
                >
                  {student.id} -{" "}
                  {student.name ||
                    "Unnamed Student"}
                </option>
              ))}
            </select>

          </div>


          {/* QR */}

          {selectedStudent ? (

            <div className="attendance-qr-result">

              <div
                id="student-qr"
                className="attendance-qr-code"
              >

                <QRCodeCanvas
                  value={String(
                    selectedStudent.id
                  )}
                  size={220}
                  level="H"
                  includeMargin={true}
                />

              </div>


              <div className="attendance-qr-student-info">

                <h3>
                  {selectedStudent.name || "-"}
                </h3>

                <p>
                  Student ID:{" "}
                  {selectedStudent.id}
                </p>

                <p>
                  Class:{" "}
                  {selectedStudent.className ||
                    "Unassigned"}
                </p>

                <p>
                  JLPT:{" "}
                  {selectedStudent.jlptLevel ||
                    "-"}
                </p>

              </div>


              <div className="attendance-qr-actions">

                <button
                  type="button"
                  onClick={downloadQR}
                >
                  Download QR
                </button>

                <button
                  type="button"
                  onClick={printQR}
                >
                  Print QR
                </button>

              </div>

            </div>

          ) : (

            <div className="attendance-qr-empty">

              <p>
                {loading
                  ? "Loading students..."
                  : "Select a student to generate QR code."}
              </p>

            </div>

          )}

        </div>

      </div>

    </div>
  );
}

export default AttendanceQRGenerate;