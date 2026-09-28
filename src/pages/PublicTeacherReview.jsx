import { useEffect, useMemo, useState } from "react";
import "./PublicTeacherReview.css";

const REVIEW_FIELDS = [
  { key: "attendance", label: "Attendance" },
  { key: "participation", label: "Participation" },
  { key: "japanese", label: "Japanese" },
  { key: "attitude", label: "Attitude" },
  { key: "effort", label: "Effort" },
];

const getInitialForm = () => ({
  studentId: "",
  teacherName: "",
  date: new Date().toISOString().split("T")[0],
  attendance: 5,
  participation: 5,
  japanese: 5,
  attitude: 5,
  effort: 5,
  comment: "",
});

function PublicTeacherReview() {
  const [students, setStudents] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [form, setForm] = useState(getInitialForm());
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const savedStudents = JSON.parse(
      localStorage.getItem("attendanceStudents") || "[]"
    );

    setStudents(savedStudents);
  }, []);

  const classList = useMemo(() => {
    return [
      ...new Set(
        students
          .map((student) => student.className)
          .filter(Boolean)
      ),
    ].sort();
  }, [students]);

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

  const selectedStudent = useMemo(() => {
    return classStudents.find(
      (student) =>
        String(student.id) ===
        String(selectedStudentId)
    );
  }, [classStudents, selectedStudentId]);

  const overallScore = useMemo(() => {
    const total = REVIEW_FIELDS.reduce(
      (sum, field) =>
        sum + Number(form[field.key] || 0),
      0
    );

    return (total / REVIEW_FIELDS.length).toFixed(1);
  }, [form]);

  const handleClassChange = (e) => {
    setSelectedClass(e.target.value);
    setSelectedStudentId("");
    setForm(getInitialForm());
    setSaved(false);
  };

  const handleStudentSelect = (studentId) => {
    const student = classStudents.find(
      (item) =>
        String(item.id) === String(studentId)
    );

    if (!student) return;

    setSelectedStudentId(student.id);

    setForm({
      ...getInitialForm(),
      studentId: student.id,
    });

    setSaved(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setSaved(false);
  };

  const handleRatingChange = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: Number(value),
    }));

    setSaved(false);
  };

  const handleSubmit = (e) => {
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

    const existingReviews = JSON.parse(
      localStorage.getItem("teacherReviews") || "[]"
    );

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

    const updatedReviews = [
      ...existingReviews,
      newReview,
    ];

    localStorage.setItem(
      "teacherReviews",
      JSON.stringify(updatedReviews)
    );

    setSaved(true);

    setForm({
      ...getInitialForm(),
      teacherName: form.teacherName,
    });
  };

  return (
    <div className="public-teacher-review">

      {/* HEADER */}

      <header className="public-review-header">

        <div className="public-review-brand">
          <div className="public-review-logo">
            K
          </div>

          <div>
            <strong>
              KIBO Language School
            </strong>

            <span>
              Teacher Portal
            </span>
          </div>
        </div>

        <div className="public-review-header-badge">
          Teacher Review
        </div>

      </header>

      {/* MAIN */}

      <main className="public-review-container">

        <div className="public-review-title">

          <span className="public-review-eyebrow">
            TEACHER PORTAL
          </span>

          <h1>
            Student Review
          </h1>

          <p>
            Select a class and student, then
            complete the performance review.
          </p>

        </div>

        {/* SUCCESS */}

        {saved && (
          <div className="public-review-success">
            <div className="public-review-success-icon">
              ✓
            </div>

            <div>
              <strong>
                Review saved successfully
              </strong>

              <span>
                The student review has been recorded.
              </span>
            </div>
          </div>
        )}

        {/* CLASS */}

        <section className="public-review-card">

          <div className="public-review-card-header">
            <div className="public-review-number">
              01
            </div>

            <div>
              <h2>
                Select Class
              </h2>

              <p>
                Choose the class you want to review.
              </p>
            </div>
          </div>

          <div className="public-review-field">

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

        </section>

        {/* STUDENTS */}

        {selectedClass && (
          <section className="public-review-card">

            <div className="public-review-card-header">
              <div className="public-review-number">
                02
              </div>

              <div>
                <h2>
                  Select Student
                </h2>

                <p>
                  {classStudents.length} student
                  {classStudents.length !== 1
                    ? "s"
                    : ""}{" "}
                  in {selectedClass}
                </p>
              </div>
            </div>

            {classStudents.length === 0 ? (

              <div className="public-review-empty">
                No students found in this class.
              </div>

            ) : (

              <div className="public-review-students">

                {classStudents.map((student) => {

                  const selected =
                    String(selectedStudentId) ===
                    String(student.id);

                  return (
                    <button
                      type="button"
                      key={student.id}
                      className={`public-review-student ${
                        selected ? "selected" : ""
                      }`}
                      onClick={() =>
                        handleStudentSelect(
                          student.id
                        )
                      }
                    >

                      <div className="public-review-student-avatar">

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

                      <div className="public-review-student-info">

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

                      <div
                        className={`public-review-student-check ${
                          selected ? "selected" : ""
                        }`}
                      >
                        {selected ? "✓" : "›"}
                      </div>

                    </button>
                  );
                })}

              </div>
            )}

          </section>
        )}

        {/* FORM */}

        {selectedStudent && (
          <form
            className="public-review-form"
            onSubmit={handleSubmit}
          >

            {/* STUDENT INFO */}

            <section className="public-review-card">

              <div className="public-review-card-header">
                <div className="public-review-number">
                  03
                </div>

                <div>
                  <h2>
                    Review Information
                  </h2>

                  <p>
                    Enter the teacher information
                    for this review.
                  </p>
                </div>
              </div>

              <div className="public-review-grid">

                <div className="public-review-field">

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

                <div className="public-review-field">

                  <label>
                    Class
                  </label>

                  <input
                    type="text"
                    value={selectedClass}
                    readOnly
                  />

                </div>

                <div className="public-review-field">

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

                <div className="public-review-field">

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

            {/* PERFORMANCE */}

            <section className="public-review-card">

              <div className="public-review-card-header">
                <div className="public-review-number">
                  04
                </div>

                <div>
                  <h2>
                    Performance Review
                  </h2>

                  <p>
                    Rate the student from 1 to 5
                    for each category.
                  </p>
                </div>
              </div>

              <div className="public-review-rating-list">

                {REVIEW_FIELDS.map((field) => (

                  <div
                    className="public-review-rating-row"
                    key={field.key}
                  >

                    <div className="public-review-rating-label">

                      <strong>
                        {field.label}
                      </strong>

                      <span>
                        {form[field.key]} / 5
                      </span>

                    </div>

                    <div className="public-review-stars">

                      {[1, 2, 3, 4, 5].map(
                        (rating) => (

                          <button
                            type="button"
                            key={rating}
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

              <div className="public-review-overall">

                <div className="public-review-overall-top">

                  <span>
                    Overall Score
                  </span>

                  <strong>
                    {overallScore} / 5.0
                  </strong>

                </div>

                <div className="public-review-progress">
                  <div
                    style={{
                      width: `${
                        (Number(overallScore) / 5) *
                        100
                      }%`,
                    }}
                  />
                </div>

              </div>

            </section>

            {/* COMMENT */}

            <section className="public-review-card">

              <div className="public-review-card-header">
                <div className="public-review-number">
                  05
                </div>

                <div>
                  <h2>
                    Teacher Comment
                  </h2>

                  <p>
                    Add comments or feedback
                    about the student.
                  </p>
                </div>
              </div>

              <textarea
                name="comment"
                value={form.comment}
                onChange={handleChange}
                placeholder="Write your comments or feedback..."
                rows={6}
              />

            </section>

            {/* ACTION */}

            <div className="public-review-actions">

              <button
                type="button"
                className="public-review-cancel"
                onClick={() => {
                  setSelectedStudentId("");
                  setSaved(false);
                }}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="public-review-save"
              >
                Save Review
              </button>

            </div>

          </form>
        )}

      </main>

      <footer className="public-review-footer">
        KIBO Language School · Teacher Review Portal
      </footer>

    </div>
  );
}

export default PublicTeacherReview;