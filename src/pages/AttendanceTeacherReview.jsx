import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  collection,
  getDocs,
  setDoc,
  doc,
} from "firebase/firestore";
import { db } from "../firebase/firebase";
import "./AttendanceTeacherReview.css";

const REVIEW_FIELDS = [
  { key: "attendance", label: "Attendance" },
  { key: "participation", label: "Participation" },
  { key: "japanese", label: "Japanese" },
  { key: "attitude", label: "Attitude" },
  { key: "effort", label: "Effort" },
];

const INITIAL_REVIEW = {
  studentId: "",
  teacherName: "",
  date: new Date().toISOString().split("T")[0],
  attendance: 5,
  participation: 5,
  japanese: 5,
  attitude: 5,
  effort: 5,
  comment: "",
};

function AttendanceTeacherReview() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [students, setStudents] = useState([]);
  const [reviews, setReviews] = useState([]);

  const [selectedClass, setSelectedClass] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState("");

  const [form, setForm] = useState(INITIAL_REVIEW);

  /* =========================
     LOAD DATA FROM FIREBASE
  ========================= */

  useEffect(() => {
    const loadData = async () => {
      try {
        /* =========================
           LOAD STUDENTS
        ========================= */

        const studentsSnapshot = await getDocs(
          collection(db, "attendanceStudents")
        );

        let loadedStudents = studentsSnapshot.docs.map(
          (item) => item.data()
        );

        /* =========================
           FALLBACK / MIGRATION
        ========================= */

        if (loadedStudents.length === 0) {
          const savedStudents = JSON.parse(
            localStorage.getItem("attendanceStudents") || "[]"
          );

          loadedStudents = savedStudents;

          if (savedStudents.length > 0) {
            for (const student of savedStudents) {
              if (!student?.id) continue;

              await setDoc(
                doc(
                  db,
                  "attendanceStudents",
                  String(student.id)
                ),
                student
              );
            }
          }
        }

        /* =========================
           LOAD TEACHER REVIEWS
        ========================= */

        const reviewsSnapshot = await getDocs(
          collection(db, "teacherReviews")
        );

        let loadedReviews = reviewsSnapshot.docs.map(
          (item) => item.data()
        );

        /* =========================
           FALLBACK / MIGRATION
        ========================= */

        if (loadedReviews.length === 0) {
          const savedReviews = JSON.parse(
            localStorage.getItem("teacherReviews") || "[]"
          );

          loadedReviews = savedReviews;

          if (savedReviews.length > 0) {
            for (const review of savedReviews) {
              if (!review?.id) continue;

              await setDoc(
                doc(
                  db,
                  "teacherReviews",
                  String(review.id)
                ),
                review
              );
            }
          }
        }

        setStudents(loadedStudents);
        setReviews(loadedReviews);

        /* =========================
           CACHE
        ========================= */

        localStorage.setItem(
          "attendanceStudents",
          JSON.stringify(loadedStudents)
        );

        localStorage.setItem(
          "teacherReviews",
          JSON.stringify(loadedReviews)
        );
      } catch (error) {
        console.error(
          "Error loading teacher review data from Firebase:",
          error
        );

        /* =========================
           LOCAL STORAGE FALLBACK
        ========================= */

        const savedStudents = JSON.parse(
          localStorage.getItem("attendanceStudents") || "[]"
        );

        const savedReviews = JSON.parse(
          localStorage.getItem("teacherReviews") || "[]"
        );

        setStudents(savedStudents);
        setReviews(savedReviews);
      }
    };

    loadData();

    const classFromUrl = searchParams.get("classId");
    const studentFromUrl = searchParams.get("studentId");

    if (classFromUrl) {
      setSelectedClass(classFromUrl);
    }

    if (studentFromUrl) {
      setSelectedStudentId(studentFromUrl);
    }
  }, [searchParams]);

  /* =========================
     CLASS LIST
  ========================= */

  const classList = useMemo(() => {
    return [
      ...new Set(
        students
          .map((student) => student.className)
          .filter(Boolean)
      ),
    ].sort();
  }, [students]);

  /* =========================
     STUDENTS IN SELECTED CLASS
  ========================= */

  const classStudents = useMemo(() => {
    if (!selectedClass) return [];

    return students
      .filter(
        (student) =>
          String(student.className || "") ===
          String(selectedClass)
      )
      .sort((a, b) =>
        String(a.name || "").localeCompare(
          String(b.name || "")
        )
      );
  }, [students, selectedClass]);

  /* =========================
     SELECTED STUDENT
  ========================= */

  const selectedStudent = useMemo(() => {
    return classStudents.find(
      (student) =>
        String(student.id) === String(selectedStudentId)
    );
  }, [classStudents, selectedStudentId]);

  /* =========================
     CHECK REVIEWED
  ========================= */

  const getStudentReview = (studentId) => {
    return reviews
      .filter(
        (review) =>
          String(review.studentId) === String(studentId) &&
          String(review.classId) === String(selectedClass)
      )
      .sort((a, b) =>
        String(b.date || "").localeCompare(
          String(a.date || "")
        )
      )[0];
  };

  /* =========================
     SELECT CLASS
  ========================= */

  const handleClassChange = (e) => {
    const classId = e.target.value;

    setSelectedClass(classId);
    setSelectedStudentId("");
    setForm(INITIAL_REVIEW);
  };

  /* =========================
     SELECT STUDENT
  ========================= */

  const handleStudentSelect = (studentId) => {
    const student = classStudents.find(
      (item) => String(item.id) === String(studentId)
    );

    if (!student) return;

    setSelectedStudentId(student.id);

    setForm({
      ...INITIAL_REVIEW,
      studentId: student.id,
    });
  };

  /* =========================
     FORM CHANGE
  ========================= */

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  /* =========================
     RATING
  ========================= */

  const handleRatingChange = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: Number(value),
    }));
  };

  /* =========================
     OVERALL SCORE
  ========================= */

  const overallScore = useMemo(() => {
    const total = REVIEW_FIELDS.reduce(
      (sum, field) =>
        sum + Number(form[field.key] || 0),
      0
    );

    return (
      total / REVIEW_FIELDS.length
    ).toFixed(1);
  }, [form]);

  /* =========================
     SAVE REVIEW
  ========================= */

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedClass) {
      alert("Please select a class.");
      return;
    }

    if (!selectedStudent) {
      alert("Please select a student.");
      return;
    }

    if (!form.teacherName.trim()) {
      alert("Please enter teacher name.");
      return;
    }

    if (!form.date) {
      alert("Please select review date.");
      return;
    }

    const newReview = {
      id: `review-${Date.now()}`,

      studentId: selectedStudent.id,

      classId: selectedClass,

      teacherName: form.teacherName.trim(),

      date: form.date,

      attendance: Number(form.attendance),

      participation: Number(form.participation),

      japanese: Number(form.japanese),

      attitude: Number(form.attitude),

      effort: Number(form.effort),

      overall: Number(overallScore),

      comment: form.comment.trim(),
    };

    try {
      /* =========================
         SAVE TO FIREBASE
      ========================= */

      await setDoc(
        doc(
          db,
          "teacherReviews",
          String(newReview.id)
        ),
        newReview
      );

      /* =========================
         UPDATE STATE
      ========================= */

      const updatedReviews = [
        ...reviews,
        newReview,
      ];

      setReviews(updatedReviews);

      /* =========================
         CACHE LOCAL STORAGE
      ========================= */

      localStorage.setItem(
        "teacherReviews",
        JSON.stringify(updatedReviews)
      );

      alert("Teacher review saved successfully.");

      /* =========================
         GO TO STUDENT DETAIL
      ========================= */

      navigate(
        `/attendance/students/${encodeURIComponent(
          selectedStudent.id
        )}`
      );
    } catch (error) {
      console.error(
        "Firebase teacher review save error:",
        error
      );

      /*
        Firebase save failed.
        Do NOT pretend it was saved successfully.
      */

      alert(
        "Failed to save teacher review. Please try again."
      );
    }
  };

  /* =========================
     BACK
  ========================= */

  const handleBack = () => {
    navigate("/attendance/teacher-review");
  };

  return (
    <div className="attendance-teacher-review-page">

      {/* =========================
          HEADER
      ========================= */}

      <div className="attendance-teacher-review-header">

        <div>
          <button
            type="button"
            className="attendance-review-back-button"
            onClick={handleBack}
          >
            ← Back
          </button>

          <h1>Teacher Review</h1>

          <p>
            Review students in your assigned class
          </p>
        </div>

      </div>

      {/* =========================
          CLASS SELECTION
      ========================= */}

      <section className="attendance-review-card">

        <div className="attendance-review-section-title">
          <h2>Class Selection</h2>

          <p>
            Select your class to review students in that class.
          </p>
        </div>

        <div className="attendance-review-grid">

          <div className="attendance-review-field">

            <label>
              Class <span>*</span>
            </label>

            <select
              value={selectedClass}
              onChange={handleClassChange}
            >
              <option value="">
                Select Class
              </option>

              {classList.map((className) => (
                <option
                  key={className}
                  value={className}
                >
                  {className}
                </option>
              ))}

            </select>

          </div>

        </div>

      </section>

      {/* =========================
          STUDENT LIST
      ========================= */}

      {selectedClass && (
        <section className="attendance-review-card">

          <div className="attendance-review-section-title">

            <h2>
              {selectedClass} - Students
            </h2>

            <p>
              {classStudents.length} student
              {classStudents.length !== 1
                ? "s"
                : ""}
            </p>

          </div>

          {classStudents.length === 0 ? (

            <div className="attendance-review-empty">
              No students found in this class.
            </div>

          ) : (

            <div className="attendance-review-student-list">

              {classStudents.map((student) => {

                const existingReview =
                  getStudentReview(student.id);

                const isSelected =
                  String(selectedStudentId) ===
                  String(student.id);

                return (
                  <div
                    key={student.id}
                    className={`attendance-review-student-row ${
                      isSelected
                        ? "selected"
                        : ""
                    }`}
                  >

                    <div className="attendance-review-student-info">

                      <div className="attendance-review-avatar">

                        {student.profileImage ? (
                          <img
                            src={student.profileImage}
                            alt={student.name}
                          />
                        ) : (
                          String(
                            student.name || "?"
                          )
                            .charAt(0)
                            .toUpperCase()
                        )}

                      </div>

                      <div>

                        <strong>
                          {student.name || "-"}
                        </strong>

                        {student.furigana && (
                          <span>
                            {student.furigana}
                          </span>
                        )}

                        <small>
                          ID: {student.id}
                        </small>

                      </div>

                    </div>

                    <div className="attendance-review-student-action">

                      {existingReview && (
                        <span className="attendance-review-reviewed">
                          Reviewed
                        </span>
                      )}

                      <button
                        type="button"
                        className="attendance-review-select-button"
                        onClick={() =>
                          handleStudentSelect(
                            student.id
                          )
                        }
                      >
                        {isSelected
                          ? "Selected"
                          : existingReview
                          ? "Review Again"
                          : "Review"}
                      </button>

                    </div>

                  </div>
                );
              })}

            </div>

          )}

        </section>
      )}

      {/* =========================
          REVIEW FORM
      ========================= */}

      {selectedStudent && (
        <form
          className="attendance-teacher-review-form"
          onSubmit={handleSubmit}
        >

          {/* Student Information */}

          <section className="attendance-review-card">

            <div className="attendance-review-section-title">

              <h2>
                Student Review
              </h2>

              <p>
                Review performance for{" "}
                <strong>
                  {selectedStudent.name}
                </strong>
              </p>

            </div>

            <div className="attendance-review-grid">

              <div className="attendance-review-field">

                <label>
                  Student
                </label>

                <input
                  type="text"
                  value={`${selectedStudent.id} - ${
                    selectedStudent.name || ""
                  }`}
                  readOnly
                />

              </div>

              <div className="attendance-review-field">

                <label>
                  Class
                </label>

                <input
                  type="text"
                  value={selectedClass}
                  readOnly
                />

              </div>

              <div className="attendance-review-field">

                <label>
                  Teacher Name <span>*</span>
                </label>

                <input
                  type="text"
                  name="teacherName"
                  value={form.teacherName}
                  onChange={handleChange}
                  placeholder="Enter teacher name"
                />

              </div>

              <div className="attendance-review-field">

                <label>
                  Review Date <span>*</span>
                </label>

                <input
                  type="date"
                  name="date"
                  value={form.date}
                  onChange={handleChange}
                />

              </div>

            </div>

          </section>

          {/* Performance */}

          <section className="attendance-review-card">

            <div className="attendance-review-section-title">

              <h2>
                Performance Review
              </h2>

              <p>
                Rate the student from 1 to 5
                for each category.
              </p>

            </div>

            <div className="attendance-review-rating-list">

              {REVIEW_FIELDS.map((field) => (

                <div
                  className="attendance-review-rating-row"
                  key={field.key}
                >

                  <div className="attendance-review-rating-label">

                    <strong>
                      {field.label}
                    </strong>

                    <span>
                      {form[field.key]} / 5
                    </span>

                  </div>

                  <div className="attendance-review-stars">

                    {[1, 2, 3, 4, 5].map(
                      (rating) => (

                        <button
                          key={rating}
                          type="button"
                          className={
                            rating <=
                            Number(
                              form[field.key]
                            )
                              ? "active"
                              : ""
                          }
                          onClick={() =>
                            handleRatingChange(
                              field.key,
                              rating
                            )
                          }
                          aria-label={`${field.label} ${rating}`}
                        >
                          ★
                        </button>

                      )
                    )}

                  </div>

                </div>

              ))}

            </div>

            <div className="attendance-review-overall">

              <div>

                <span>
                  Overall Score
                </span>

                <strong>
                  {overallScore} / 5.0
                </strong>

              </div>

              <div
                className="attendance-review-overall-bar"
                style={{
                  "--review-width": `${
                    (Number(overallScore) / 5) *
                    100
                  }%`,
                }}
              >
                <div />
              </div>

            </div>

          </section>

          {/* Comment */}

          <section className="attendance-review-card">

            <div className="attendance-review-section-title">

              <h2>
                Teacher Comment
              </h2>

              <p>
                Add comments or feedback about
                the student.
              </p>

            </div>

            <textarea
              name="comment"
              value={form.comment}
              onChange={handleChange}
              placeholder="Write your comments or feedback..."
              rows="6"
            />

          </section>

          {/* Actions */}

          <div className="attendance-review-form-actions">

            <button
              type="button"
              className="attendance-review-cancel-button"
              onClick={() =>
                setSelectedStudentId("")
              }
            >
              Cancel
            </button>

            <button
              type="submit"
              className="attendance-review-save-button"
            >
              Save Review
            </button>

          </div>

        </form>
      )}

    </div>
  );
}

export default AttendanceTeacherReview;