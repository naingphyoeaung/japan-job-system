import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  collection,
  doc,
  getDoc, 
  getDocs,
} from "firebase/firestore";
import { db } from "../firebase/firebase";
import "./AttendanceStudentDetail.css";

function AttendanceStudentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [attendance, setAttendance] = useState([]);
  const [reviews, setReviews] = useState([]);

  /* =========================
     LOAD DATA
  ========================= */

  useEffect(() => {
    const loadData = async () => {
      try {
        /* =========================
           LOAD STUDENTS FROM FIREBASE
        ========================= */

        const studentRef = doc(
  db,
  "attendanceStudents",
  String(id)
);

const studentSnapshot = await getDoc(studentRef);

let foundStudent = null;

if (studentSnapshot.exists()) {
  foundStudent = {
    id: studentSnapshot.id,
    ...studentSnapshot.data(),
  };
}

/* =========================
   FALLBACK TO LOCAL STORAGE
========================= */

if (!foundStudent) {
  const localStudents = JSON.parse(
    localStorage.getItem("attendanceStudents") || "[]"
  );

  foundStudent = localStudents.find(
    (item) => String(item.id) === String(id)
  );
}

if (!foundStudent) {
  setStudent(null);
  setLoading(false);

  navigate(
    "/attendance/students-management",
    {
      replace: true,
    }
  );

  return;
}

setStudent(foundStudent);

        /* =========================
           LOAD ATTENDANCE FROM FIREBASE
        ========================= */

        const attendanceSnapshot = await getDocs(
          collection(db, "attendance")
        );

        let loadedAttendance =
          attendanceSnapshot.docs.map(
            (item) => item.data()
          );

        /* =========================
           FALLBACK TO LOCAL STORAGE
        ========================= */

        if (loadedAttendance.length === 0) {
          loadedAttendance = JSON.parse(
            localStorage.getItem("attendance") || "[]"
          );
        }

        setAttendance(loadedAttendance);

        /* =========================
           LOAD REVIEWS FROM FIREBASE
        ========================= */

        const reviewsSnapshot = await getDocs(
          collection(db, "teacherReviews")
        );

        let loadedReviews =
          reviewsSnapshot.docs.map(
            (item) => item.data()
          );

        /* =========================
           FALLBACK TO LOCAL STORAGE
        ========================= */

        if (loadedReviews.length === 0) {
          loadedReviews = JSON.parse(
            localStorage.getItem("teacherReviews") || "[]"
          );
        }

        setReviews(loadedReviews);

        /* =========================
           UPDATE LOCAL CACHE
        ========================= */

        localStorage.setItem(
  "attendanceStudents",
  JSON.stringify([foundStudent])
);

        localStorage.setItem(
          "attendance",
          JSON.stringify(loadedAttendance)
        );

        localStorage.setItem(
          "teacherReviews",
          JSON.stringify(loadedReviews)
        );

        setLoading(false);
      } catch (error) {
        console.error(
          "Error loading student detail from Firebase:",
          error
        );

        /* =========================
           LOCAL STORAGE FALLBACK
        ========================= */

        const students = JSON.parse(
          localStorage.getItem("attendanceStudents") || "[]"
        );

        const foundStudent = students.find(
          (item) => String(item.id) === String(id)
        );

        if (!foundStudent) {
          setStudent(null);
          setLoading(false);

          navigate(
            "/attendance/students-management",
            {
              replace: true,
            }
          );

          return;
        }

        setStudent(foundStudent);

        const savedAttendance = JSON.parse(
          localStorage.getItem("attendance") || "[]"
        );

        const savedReviews = JSON.parse(
          localStorage.getItem("teacherReviews") || "[]"
        );

        setAttendance(savedAttendance);
        setReviews(savedReviews);
        setLoading(false);
      }
    };

    loadData();
  }, [id, navigate]);

  /* =========================
     STUDENT ATTENDANCE
  ========================= */

  const studentAttendance = useMemo(() => {
    return attendance.filter(
      (record) =>
        String(record.studentId) === String(id) &&
        !record.historyDeleted
    );
  }, [attendance, id]);

  /* =========================
     ATTENDANCE STATS
  ========================= */

  const attendanceStats = useMemo(() => {
    let present = 0;
    let late = 0;
    let absent = 0;

    studentAttendance.forEach((record) => {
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

    const total = present + late + absent;
    const attended = present + late;

    const rate =
      total > 0
        ? Math.round((attended / total) * 100)
        : 0;

    return {
      present,
      late,
      absent,
      total,
      attended,
      rate,
    };
  }, [studentAttendance]);

  /* =========================
     STUDENT REVIEWS
  ========================= */

  const studentReviews = useMemo(() => {
    return reviews
      .filter(
        (review) =>
          String(review.studentId) === String(id)
      )
      .sort((a, b) => {
        return (
          new Date(b.date || 0) -
          new Date(a.date || 0)
        );
      });
  }, [reviews, id]);

  /* =========================
     REVIEW SCORE
  ========================= */

  const reviewScore = useMemo(() => {
    if (studentReviews.length === 0) {
      return 0;
    }

    const total = studentReviews.reduce(
      (sum, review) =>
        sum + Number(review.overall || 0),
      0
    );

    return Number(
      (total / studentReviews.length).toFixed(1)
    );
  }, [studentReviews]);

  const reviewPercentage = Math.round(
    (reviewScore / 5) * 100
  );

  /* =========================
     RECENT ATTENDANCE
  ========================= */

  const recentAttendance = useMemo(() => {
    return [...studentAttendance]
      .sort((a, b) => {
        return (
          new Date(b.date || 0) -
          new Date(a.date || 0)
        );
      })
      .slice(0, 10);
  }, [studentAttendance]);

  /* =========================
     LOADING
  ========================= */

  if (loading) {
    return null;
  }

  if (!student) {
    return null;
  }

  return (
    <div className="attendance-student-detail-page">

      {/* HEADER */}

      <div className="attendance-detail-header">

        <div>

          <button
            type="button"
            className="attendance-detail-back-button"
            onClick={() =>
              navigate(
                "/attendance/students-management"
              )
            }
          >
            ← Back to Student List
          </button>

          <h1>Student Detail</h1>

          <p>
            View student information, attendance and review performance.
          </p>

        </div>

        <button
          type="button"
          className="attendance-detail-edit-button"
          onClick={() =>
            navigate(
              `/attendance/students-management/edit/${encodeURIComponent(
                student.id
              )}`
            )
          }
        >
          Edit Student
        </button>

      </div>

      {/* PROFILE */}

      <section className="attendance-detail-card attendance-detail-profile-card">

        <div className="attendance-detail-profile">

          <div className="attendance-detail-avatar">

            {student.profileImage ? (
              <img
                src={student.profileImage}
                alt={student.name}
              />
            ) : (
              <span>
                {(student.name || "?")
                  .charAt(0)
                  .toUpperCase()}
              </span>
            )}

          </div>

          <div className="attendance-detail-profile-main">

            <h2>{student.name || "-"}</h2>

            {student.furigana && (
              <p className="attendance-detail-furigana">
                {student.furigana}
              </p>
            )}

            <div className="attendance-detail-profile-meta">

              <span>
                ID: <strong>{student.id}</strong>
              </span>

              <span>
                Class:{" "}
                <strong>
                  {student.className || "-"}
                </strong>
              </span>

              <span>
                JLPT:{" "}
                <strong>
                  {student.jlptLevel || "-"}
                </strong>
              </span>

              <span>
                Status:{" "}
                <strong>
                  {student.status || "Active"}
                </strong>
              </span>

            </div>

          </div>

        </div>

      </section>

      {/* INFORMATION */}

      <div className="attendance-detail-info-grid">

        <section className="attendance-detail-card">

          <div className="attendance-detail-card-header">
            <h2>Personal Information</h2>
          </div>

          <div className="attendance-detail-info-list">

 <div>
  <span>Enrollment Date</span>
  <strong>
    {student.enrollmentDate || "-"}
  </strong>
</div>

            <div>
              <span>Date of Birth</span>
              <strong>
                {student.dateOfBirth || "-"}
              </strong>
            </div>

            <div>
              <span>Gender</span>
              <strong>
                {student.gender || "-"}
              </strong>
            </div>

            <div>
              <span>Nationality</span>
              <strong>
                {student.nationality || "-"}
              </strong>
            </div>

            <div>
              <span>Nickname</span>
              <strong>
                {student.nickname || "-"}
              </strong>
            </div>

          </div>

        </section>

        <section className="attendance-detail-card">

          <div className="attendance-detail-card-header">
            <h2>Contact Information</h2>
          </div>

          <div className="attendance-detail-info-list">

            <div>
              <span>Phone</span>
              <strong>
                {student.phone || "-"}
              </strong>
            </div>

            <div>
              <span>Email</span>
              <strong>
                {student.email || "-"}
              </strong>
            </div>

            <div>
              <span>Guardian</span>
              <strong>
                {student.guardianName || "-"}
              </strong>
            </div>

            <div>
              <span>Guardian Phone</span>
              <strong>
                {student.guardianPhone || "-"}
              </strong>
            </div>

          </div>

        </section>

      </div>

      {/* ANALYTICS */}

      <div className="attendance-detail-analytics-grid">

        <section className="attendance-detail-card attendance-analytics-card">

          <div className="attendance-detail-card-header">

            <div>

              <h2>Attendance Rate</h2>

              <p>
                Overall class attendance
              </p>

            </div>

          </div>

          <div className="attendance-donut-layout">

            <div
              className="attendance-donut"
              style={{
                "--attendance-rate":
                  `${attendanceStats.rate}%`,
              }}
            >

              <div className="attendance-donut-inner">

                <strong>
                  {attendanceStats.rate}%
                </strong>

                <span>
                  Attendance
                </span>

              </div>

            </div>

            <div className="attendance-stat-list">

              <div>
                <span className="attendance-stat-dot present"></span>
                <span>Present</span>
                <strong>
                  {attendanceStats.present}
                </strong>
              </div>

              <div>
                <span className="attendance-stat-dot late"></span>
                <span>Late</span>
                <strong>
                  {attendanceStats.late}
                </strong>
              </div>

              <div>
                <span className="attendance-stat-dot absent"></span>
                <span>Absent</span>
                <strong>
                  {attendanceStats.absent}
                </strong>
              </div>

            </div>

          </div>

        </section>

        <section className="attendance-detail-card attendance-analytics-card">

          <div className="attendance-detail-card-header">

            <div>

              <h2>Teacher Review</h2>

              <p>
                Overall teacher evaluation
              </p>

            </div>

          </div>

          <div className="attendance-donut-layout">

            <div
              className="review-donut"
              style={{
                "--review-rate":
                  `${reviewPercentage}%`,
              }}
            >

              <div className="review-donut-inner">

                <strong>
                  {reviewScore.toFixed(1)}
                </strong>

                <span>
                  / 5.0
                </span>

              </div>

            </div>

            <div className="review-score-content">

              <strong>
                {reviewPercentage}%
              </strong>

              <span>
                {studentReviews.length} review
                {studentReviews.length !== 1
                  ? "s"
                  : ""}
              </span>

              {studentReviews.length === 0 && (
                <small>
                  No teacher review yet
                </small>
              )}

            </div>

          </div>

        </section>

      </div>

      {/* REVIEW HISTORY */}

      <section className="attendance-detail-card">

        <div className="attendance-detail-card-header">

          <div>

            <h2>
              Recent Teacher Reviews
            </h2>

            <p>
              Teacher feedback and evaluation history
            </p>

          </div>

        </div>

        {studentReviews.length === 0 ? (

          <div className="attendance-detail-empty">
            No teacher reviews yet.
          </div>

        ) : (

          <div className="attendance-review-list">

            {studentReviews
              .slice(0, 5)
              .map((review) => (

                <div
                  className="attendance-review-item"
                  key={review.id}
                >

                  <div className="attendance-review-top">

                    <div>

                      <strong>
                        {review.teacherName ||
                          "Teacher"}
                      </strong>

                      <span>
                        {review.date || "-"}
                      </span>

                    </div>

                    <div className="attendance-review-score">

                      {Number(
                        review.overall || 0
                      ).toFixed(1)}
                      /5

                    </div>

                  </div>

                  {review.comment && (
                    <p>
                      {review.comment}
                    </p>
                  )}

                </div>

              ))}

          </div>

        )}

      </section>

      {/* ATTENDANCE HISTORY */}

      <section className="attendance-detail-card">

        <div className="attendance-detail-card-header">

          <div>

            <h2>
              Attendance History
            </h2>

            <p>
              Recent attendance records
            </p>

          </div>

        </div>

        {recentAttendance.length === 0 ? (

          <div className="attendance-detail-empty">
            No attendance records yet.
          </div>

        ) : (

          <div className="attendance-detail-table-wrapper">

            <table className="attendance-detail-table">

              <thead>

                <tr>
                  <th>Date</th>
                  <th>Class</th>
                  <th>Session</th>
                  <th>Check In</th>
                  <th>Status</th>
                </tr>

              </thead>

              <tbody>

                {recentAttendance.map((record) => (

                  <tr key={record.id}>

                    <td>
                      {record.date || "-"}
                    </td>

                    <td>
                      {record.classId ||
                        student.className ||
                        "-"}
                    </td>

                    <td>
                      {record.session || "-"}
                    </td>

                    <td>
                      {record.checkInTime || "-"}
                    </td>

                    <td>

                      <span
                        className={`attendance-detail-status ${String(
                          record.status || ""
                        ).toLowerCase()}`}
                      >
                        {record.status || "-"}
                      </span>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </section>

    </div>
  );
}

export default AttendanceStudentDetail;