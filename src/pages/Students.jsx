import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { db } from "../firebase/firebase";

import {
  collection,
  getDocs,
  deleteDoc,
  setDoc,
  doc,
} from "firebase/firestore";

import "./Students.css";

import {
  FaEye,
  FaPen,
  FaTrash,
  FaUserPlus,
  FaCheck,
  FaTimes,
} from "react-icons/fa";

function Students() {
  const navigate = useNavigate();

  // =========================================================
  // FILTER STATES
  // =========================================================

  const [search, setSearch] = useState("");
  const [filterLevel, setFilterLevel] = useState("All");
  const [filterReligion, setFilterReligion] = useState("All");
  const [filterApplicationHistory, setFilterApplicationHistory] =
    useState("All");

  // =========================================================
  // STUDENTS
  // =========================================================

  const [students, setStudents] = useState([]);

  // =========================================================
  // PENDING APPLICATIONS
  // =========================================================

  const [pendingApplications, setPendingApplications] = useState([]);

  // =========================================================
  // LOAD APPROVED STUDENTS FROM FIREBASE
  // =========================================================

  useEffect(() => {
    const loadStudents = async () => {
      try {
        const snapshot = await getDocs(
          collection(db, "jobStudents")
        );

        const firebaseStudents = snapshot.docs.map(
          (item) => ({
            id: item.id,
            ...item.data(),
          })
        );

        setStudents(firebaseStudents);

        console.log(
          "Job Students loaded from Firebase successfully."
        );
      } catch (error) {
        console.error(
          "Error loading Job Students from Firebase:",
          error
        );
      }
    };

    loadStudents();
  }, []);

  // =========================================================
  // LOAD PENDING APPLICATIONS
  // =========================================================

  useEffect(() => {
    const loadPendingApplications = async () => {
      try {
        const snapshot = await getDocs(
          collection(db, "jobStudentApplications")
        );

        const applications = snapshot.docs
          .map((item) => ({
            firestoreId: item.id,
            ...item.data(),
          }))
          .filter(
            (application) =>
              application.applicationStatus === "Pending"
          );

        setPendingApplications(applications);

        console.log(
          "Pending Job Student Applications loaded:",
          applications
        );
      } catch (error) {
        console.error(
          "Error loading pending applications:",
          error
        );
      }
    };

    loadPendingApplications();
  }, []);

  // =========================================================
  // APPROVE APPLICATION
  // =========================================================

  const approveApplication = async (application) => {
    const confirmed = window.confirm(
      `Approve ${application.name || "this student"}?`
    );

    if (!confirmed) return;

    try {
      const studentId =
        application.id || String(Date.now());

      const approvedStudent = {
        ...application,

        id: String(studentId),

        status: "Active",

        applicationStatus: "Approved",

        createdDate:
          application.submittedAt ||
          new Date().toISOString(),
      };

      // firestoreId is only for the pending document.
      // It should NOT be stored inside jobStudents.
      delete approvedStudent.firestoreId;

      // -------------------------------------------------------
      // SAVE TO APPROVED STUDENTS
      // -------------------------------------------------------

      await setDoc(
        doc(
          db,
          "jobStudents",
          String(studentId)
        ),
        approvedStudent
      );

      // -------------------------------------------------------
      // DELETE FROM PENDING APPLICATIONS
      // -------------------------------------------------------

      await deleteDoc(
        doc(
          db,
          "jobStudentApplications",
          application.firestoreId
        )
      );

      // -------------------------------------------------------
      // UPDATE APPROVED STUDENTS LIST
      // -------------------------------------------------------

      setStudents((prev) => [
        ...prev,
        approvedStudent,
      ]);

      // -------------------------------------------------------
      // REMOVE FROM PENDING LIST
      // -------------------------------------------------------

      setPendingApplications((prev) =>
        prev.filter(
          (item) =>
            item.firestoreId !==
            application.firestoreId
        )
      );

      alert(
        `${application.name || "Student"} has been approved successfully.`
      );
    } catch (error) {
      console.error(
        "Error approving application:",
        error
      );

      alert(
        error?.message ||
          "Failed to approve application."
      );
    }
  };

  // =========================================================
  // REJECT APPLICATION
  // =========================================================

  const rejectApplication = async (application) => {
    const confirmed = window.confirm(
      `Reject ${application.name || "this student"}?`
    );

    if (!confirmed) return;

    try {
      await deleteDoc(
        doc(
          db,
          "jobStudentApplications",
          application.firestoreId
        )
      );

      setPendingApplications((prev) =>
        prev.filter(
          (item) =>
            item.firestoreId !==
            application.firestoreId
        )
      );

      alert(
        `${application.name || "Student"} has been rejected.`
      );
    } catch (error) {
      console.error(
        "Error rejecting application:",
        error
      );

      alert(
        error?.message ||
          "Failed to reject application."
      );
    }
  };

  // =========================================================
  // DELETE APPROVED STUDENT
  // =========================================================

  const deleteStudent = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this student?"
    );

    if (!confirmDelete) return;

    try {
      await deleteDoc(
        doc(
          db,
          "jobStudents",
          String(id)
        )
      );

      setStudents((prev) =>
        prev.filter(
          (student) =>
            String(student.id) !== String(id)
        )
      );

      console.log(
        "Job Student deleted from Firebase:",
        id
      );
    } catch (error) {
      console.error(
        "Error deleting student:",
        error
      );

      alert(
        error?.message ||
          "Failed to delete student. Please try again."
      );
    }
  };

  // =========================================================
  // ADD STUDENT
  // =========================================================
  //
  // Admin Add Student
  //       ↓
  // /students/add
  //       ↓
  // PublicJobStudentRegistration mode="admin"
  //       ↓
  // jobStudentApplications
  //       ↓
  // Pending
  //
  // =========================================================

  const openAddForm = () => {
    navigate("/students/add");
  };

  // =========================================================
  // FILTER STUDENTS
  // =========================================================

  const filteredStudents = students

    // =======================================================
    // SEARCH
    // =======================================================

    .filter((student) =>
      student.name
        ?.toLowerCase()
        .startsWith(
          search.toLowerCase()
        )
    )

    // =======================================================
    // JLPT FILTER
    // =======================================================

    .filter((student) =>
      filterLevel === "All"
        ? true
        : (
            student.jlptLevel ||
            student.level ||
            ""
          ) === filterLevel
    )

    // =======================================================
    // RELIGION FILTER
    // =======================================================

    .filter((student) =>
      filterReligion === "All"
        ? true
        : student.religion === filterReligion
    )

    // =======================================================
    // APPLICATION HISTORY FILTER
    // =======================================================

    .filter((student) =>
      filterApplicationHistory === "All"
        ? true
        : student.applicationHistory ===
          filterApplicationHistory
    );

  // =========================================================
  // UI
  // =========================================================

  return (
    <div className="page students-page">

      {/* =====================================================
          SEARCH & FILTER BAR
      ===================================================== */}

      <div className="search-box">

        {/* SEARCH */}

        <div className="search-input-wrapper">

          <span className="search-icon">
            🔍
          </span>

          <input
            type="text"
            placeholder="Search student name..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />

          {search && (
            <button
              type="button"
              className="search-clear"
              onClick={() =>
                setSearch("")
              }
              title="Clear"
            >
              ×
            </button>
          )}

        </div>

        {/* JLPT FILTER */}

        <div className="filter-wrapper">

          <span className="filter-icon">
            🎓
          </span>

          <select
            value={filterLevel}
            onChange={(e) =>
              setFilterLevel(
                e.target.value
              )
            }
          >
            <option value="All">
              All Level
            </option>

            <option value="N1">
              N1
            </option>

            <option value="N2">
              N2
            </option>

            <option value="N3">
              N3
            </option>

            <option value="N4">
              N4
            </option>

            <option value="N5">
              N5
            </option>
          </select>

        </div>

        {/* RELIGION FILTER */}

        <div className="filter-wrapper">

          <span className="filter-icon">
            ◉
          </span>

          <select
            value={filterReligion}
            onChange={(e) =>
              setFilterReligion(
                e.target.value
              )
            }
          >
            <option value="All">
              All Religion
            </option>

            <option value="Buddhist">
              Buddhist
            </option>

            <option value="Christian">
              Christian
            </option>

            <option value="Muslim">
              Muslim
            </option>

            <option value="Hindu">
              Hindu
            </option>

            <option value="Other">
              Other
            </option>
          </select>

        </div>

        {/* APPLICATION HISTORY FILTER */}

        <div className="filter-wrapper">

          <span className="filter-icon">
            📄
          </span>

          <select
            value={
              filterApplicationHistory
            }
            onChange={(e) =>
              setFilterApplicationHistory(
                e.target.value
              )
            }
          >
            <option value="All">
              All Application History
            </option>

            <option value="Yes">
              Yes
            </option>

            <option value="No">
              No
            </option>
          </select>

        </div>

        {/* ADD STUDENT */}

        <button
          type="button"
          className="add-btn"
          onClick={openAddForm}
          title="Add Student"
        >
          <FaUserPlus />
        </button>

      </div>

      {/* =====================================================
          PENDING APPLICATIONS
      ===================================================== */}

      {pendingApplications.length > 0 && (
        <div className="pending-applications-section">

          <div className="pending-section-header">

            <div>
              <h2>
                Pending Applications
              </h2>

              <span>
                {pendingApplications.length} pending application
                {pendingApplications.length !== 1
                  ? "s"
                  : ""}
              </span>
            </div>

          </div>

          <div className="pending-table-wrapper">

            <table className="pending-applications-table">

              <thead>

                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>JLPT</th>
                  <th>Desired Job</th>
                  <th>Submitted</th>
                  <th>Action</th>
                </tr>

              </thead>

              <tbody>

                {pendingApplications.map(
                  (application) => (
                    <tr
                      key={
                        application.firestoreId
                      }
                    >

                      {/* ID */}

                      <td>
                        {application.id || "-"}
                      </td>

                      {/* NAME */}

                      <td>

                        <div className="student-name-cell">

                          <div className="student-avatar">

                            {application.profileImage ? (

                              <img
                                src={
                                  application.profileImage
                                }
                                alt={
                                  application.name ||
                                  "Student"
                                }
                              />

                            ) : (

                              application.name
                                ?.charAt(0)
                                .toUpperCase() || "?"

                            )}

                          </div>

                          <div>

                            <div className="student-name">
                              {
                                application.name ||
                                "-"
                              }
                            </div>

                            <div className="student-id">
                              ID:{" "}
                              {
                                application.id ||
                                "-"
                              }
                            </div>

                          </div>

                        </div>

                      </td>

                      {/* PHONE */}

                      <td>
                        {
                          application.phone ||
                          "-"
                        }
                      </td>

                      {/* JLPT */}

                      <td>

                        <span className="level-badge">
                          {
                            application.jlptLevel ||
                            application.level ||
                            "-"
                          }
                        </span>

                      </td>

                      {/* JOB */}

                      <td>
                        {
                          application.desiredJob ||
                          "-"
                        }
                      </td>

                      {/* SUBMITTED DATE */}

                      <td>
                        {
                          application.submittedAt
                            ? new Date(
                                application.submittedAt
                              ).toLocaleDateString()
                            : "-"
                        }
                      </td>

                      {/* ACTION */}

                      <td className="action-cell">

                        {/* APPROVE */}

                        <button
                          type="button"
                          className="action-approve"
                          onClick={() =>
                            approveApplication(
                              application
                            )
                          }
                          title="Approve"
                        >
                          <FaCheck />
                        </button>

                        {/* REJECT */}

                        <button
                          type="button"
                          className="action-reject"
                          onClick={() =>
                            rejectApplication(
                              application
                            )
                          }
                          title="Reject"
                        >
                          <FaTimes />
                        </button>

                      </td>

                    </tr>
                  )
                )}

              </tbody>

            </table>

          </div>

        </div>
      )}

      {/* =====================================================
          APPROVED / ACTIVE STUDENTS
      ===================================================== */}

      <table>

        <thead>

          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Phone</th>
            <th>JLPT</th>
            <th>Job</th>
            <th>Status</th>
            <th>Action</th>
          </tr>

        </thead>

        <tbody>

          {filteredStudents.length === 0 ? (

            <tr>

              <td
                colSpan="7"
                style={{
                  textAlign: "center",
                  padding: "30px",
                }}
              >
                No students found.
              </td>

            </tr>

          ) : (

            filteredStudents.map(
              (student) => (

                <tr
                  key={student.id}
                >

                  {/* ID */}

                  <td>
                    {student.id}
                  </td>

                  {/* NAME */}

                  <td>

                    <div className="student-name-cell">

                      <div className="student-avatar">

                        {student.profileImage ? (

                          <img
                            src={
                              student.profileImage
                            }
                            alt={
                              student.name ||
                              "Student"
                            }
                          />

                        ) : (

                          student.name
                            ?.charAt(0)
                            .toUpperCase()

                        )}

                      </div>

                      <div>

                        <div className="student-name">
                          {
                            student.name ||
                            "-"
                          }
                        </div>

                        <div className="student-id">
                          ID:{" "}
                          {
                            student.id
                          }
                        </div>

                      </div>

                    </div>

                  </td>

                  {/* PHONE */}

                  <td>
                    {
                      student.phone ||
                      "-"
                    }
                  </td>

                  {/* JLPT */}

                  <td>

                    <span className="level-badge">

                      {
                        student.jlptLevel ||
                        student.level ||
                        "-"
                      }

                    </span>

                  </td>

                  {/* JOB */}

                  <td>
                    {
                      student.desiredJob ||
                      "-"
                    }
                  </td>

                  {/* STATUS */}

                  <td>

                    <span
                      className={`status-badge ${
                        String(
                          student.status ||
                            "Active"
                        ).toLowerCase()
                      }`}
                    >

                      {
                        student.status ||
                        "Active"
                      }

                    </span>

                  </td>

                  {/* ACTIONS */}

                  <td className="action-cell">

                    {/* VIEW */}

                    <button
                      type="button"
                      className="action-view"
                      onClick={() =>
                        navigate(
                          `/student/${student.id}`
                        )
                      }
                      title="View"
                    >
                      <FaEye />
                    </button>

                    {/* EDIT */}

                    <button
                      type="button"
                      className="action-edit"
                      onClick={() =>
                        navigate(
                          `/students/edit/${student.id}`
                        )
                      }
                      title="Edit"
                    >
                      <FaPen />
                    </button>

                    {/* DELETE */}

                    <button
                      type="button"
                      className="action-delete"
                      onClick={() =>
                        deleteStudent(
                          student.id
                        )
                      }
                      title="Delete"
                    >
                      <FaTrash />
                    </button>

                  </td>

                </tr>

              )
            )

          )}

        </tbody>

      </table>

    </div>
  );
}

export default Students;