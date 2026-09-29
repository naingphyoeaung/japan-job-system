import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  collection,
  doc,
  getDocs,
  writeBatch,
} from "firebase/firestore";

import { db } from "../firebase/firebase";

import "./AttendanceStudentManagement.css";

function AttendanceStudentManagement() {
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [applications, setApplications] = useState([]);

  const [search, setSearch] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedJLPT, setSelectedJLPT] = useState("");
  const [selectedGender, setSelectedGender] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");

  const [loadingApplications, setLoadingApplications] =
    useState(true);

  const [processingApplicationId, setProcessingApplicationId] =
    useState(null);

  // ==========================================
  // LOAD STUDENTS + PENDING APPLICATIONS
  // ==========================================
  useEffect(() => {
    const loadData = async () => {
      try {
        console.log("=================================");
        console.log("Loading attendance students...");

        // ------------------------------------------
        // 1. LOAD PRIVATE ATTENDANCE STUDENTS
        // ------------------------------------------
        const studentSnapshot = await getDocs(
          collection(db, "attendanceStudents")
        );

        const firebaseStudents = studentSnapshot.docs.map(
          (item) => ({
            id: item.id,
            ...item.data(),
          })
        );

        console.log(
          "Students loaded from Firebase:",
          firebaseStudents
        );

        // ------------------------------------------
        // 2. SYNC PUBLIC STUDENTS
        // ------------------------------------------
        if (firebaseStudents.length > 0) {
          console.log(
            "Syncing students to attendancePublicStudents..."
          );

          const batch = writeBatch(db);

          firebaseStudents.forEach((student) => {
            const publicStudentRef = doc(
              db,
              "attendancePublicStudents",
              String(student.id)
            );

            batch.set(publicStudentRef, {
              id: String(student.id),
              name: student.name || "",
              className:
                student.className ||
                student.classId ||
                "",
              status: student.status || "Active",
            });
          });

          await batch.commit();

          console.log(
            "✅ All students synced to attendancePublicStudents."
          );
        }

        setStudents(firebaseStudents);

        // ------------------------------------------
        // 3. LOAD PENDING APPLICATIONS
        // ------------------------------------------
        console.log(
          "Loading student registration applications..."
        );

        const applicationSnapshot = await getDocs(
          collection(
            db,
            "attendanceStudentApplications"
          )
        );

        const pendingApplications =
          applicationSnapshot.docs
            .map((item) => ({
              firestoreId: item.id,
              ...item.data(),
            }))
            .filter(
              (application) =>
                application.applicationStatus ===
                "Pending"
            )
            .sort((a, b) => {
              return (
                new Date(
                  b.submittedAt || 0
                ) -
                new Date(
                  a.submittedAt || 0
                )
              );
            });

        console.log(
          "Pending applications:",
          pendingApplications
        );

        setApplications(pendingApplications);
      } catch (error) {
        console.error(
          "Failed to load attendance student data:"
        );
        console.error("Error code:", error?.code);
        console.error(
          "Error message:",
          error?.message
        );
        console.error(error);

        alert(
          `Failed to load students.\n\n${
            error?.message ||
            "Unknown Firebase error"
          }`
        );
      } finally {
        setLoadingApplications(false);
      }
    };

    loadData();
  }, []);

  // ==========================================
  // CLASS LIST
  // ==========================================
  const classList = useMemo(() => {
    return [
      ...new Set(
        students
          .map((student) => student.className)
          .filter(Boolean)
      ),
    ].sort();
  }, [students]);

  // ==========================================
  // FILTER STUDENTS
  // ==========================================
  const filteredStudents = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return students.filter((student) => {
      const matchesSearch =
        !keyword ||
        String(student.id || "")
          .toLowerCase()
          .includes(keyword) ||
        String(student.name || "")
          .toLowerCase()
          .includes(keyword) ||
        String(student.furigana || "")
          .toLowerCase()
          .includes(keyword) ||
        String(student.phone || "")
          .toLowerCase()
          .includes(keyword);

      const matchesClass =
        !selectedClass ||
        student.className === selectedClass;

      const matchesJLPT =
        !selectedJLPT ||
        student.jlptLevel === selectedJLPT;

      const matchesGender =
        !selectedGender ||
        student.gender === selectedGender;

      const matchesStatus =
        !selectedStatus ||
        student.status === selectedStatus;

      return (
        matchesSearch &&
        matchesClass &&
        matchesJLPT &&
        matchesGender &&
        matchesStatus
      );
    });
  }, [
    students,
    search,
    selectedClass,
    selectedJLPT,
    selectedGender,
    selectedStatus,
  ]);

  // ==========================================
  // CLEAR FILTERS
  // ==========================================
  const clearFilters = () => {
    setSearch("");
    setSelectedClass("");
    setSelectedJLPT("");
    setSelectedGender("");
    setSelectedStatus("");
  };

  const hasFilters =
    search ||
    selectedClass ||
    selectedJLPT ||
    selectedGender ||
    selectedStatus;

  // ==========================================
  // NAVIGATION
  // ==========================================
 const openAddStudent = () => {
  navigate("/student-registration");
};

  const openStudentDetail = (studentId) => {
    navigate(
      `/attendance/students/${encodeURIComponent(
        studentId
      )}`
    );
  };

  const openEditStudent = (studentId) => {
    navigate(
      `/attendance/students-management/edit/${encodeURIComponent(
        studentId
      )}`
    );
  };

  // ==========================================
  // DELETE STUDENT
  // ==========================================
 const deleteStudent = async (studentId) => {
  const student = students.find(
    (item) => item.id === studentId
  );

  if (!student) return;

  const confirmed = window.confirm(
    `Delete ${student.name || student.id}?`
  );

  if (!confirmed) return;

  try {
    console.log(
      "Deleting student from Firebase:",
      studentId
    );

    // ------------------------------------------
    // 1. DELETE FIREBASE DATA
    // ------------------------------------------
    const batch = writeBatch(db);

    batch.delete(
      doc(
        db,
        "attendanceStudents",
        String(studentId)
      )
    );

    batch.delete(
      doc(
        db,
        "attendancePublicStudents",
        String(studentId)
      )
    );

    await batch.commit();

    console.log(
      "Student deleted from Firebase successfully."
    );

    // ------------------------------------------
    // 2. DELETE SUPABASE PHOTOS
    // ------------------------------------------
    const imageUrls = [
      student.profileImage,
      student.originalProfileImage,
    ].filter(Boolean);

    if (imageUrls.length > 0) {
      try {
        const response = await fetch(
          "https://japan-job-system-backend-production.up.railway.app/api/delete-images",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              urls: imageUrls,
            }),
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          console.error(
            "Failed to delete student photos from Supabase:",
            result
          );
        } else {
          console.log(
            "Student photos deleted from Supabase:",
            result.deleted
          );
        }
      } catch (imageError) {
        console.error(
          "Supabase photo deletion request failed:",
          imageError
        );
      }
    }

    // ------------------------------------------
    // 3. UPDATE UI
    // ------------------------------------------
    setStudents((currentStudents) =>
      currentStudents.filter(
        (item) => item.id !== studentId
      )
    );

    alert("Student deleted successfully.");
  } catch (error) {
    console.error(
      "Failed to delete student from Firebase:"
    );
    console.error("Error code:", error?.code);
    console.error(
      "Error message:",
      error?.message
    );
    console.error(error);

    alert(
      `Failed to delete student.\n\n${
        error?.message ||
        "Unknown Firebase error"
      }`
    );
  }
};
  // ==========================================
  // VIEW APPLICATION
  // ==========================================
  const viewApplication = (application) => {
    const details = [
      `Student ID: ${application.id || "-"}`,
      `Name: ${application.name || "-"}`,
      `Furigana: ${application.furigana || "-"}`,
      `Nickname: ${application.nickname || "-"}`,
      `Date of Birth: ${
        application.dateOfBirth || "-"
      }`,
      `Gender: ${application.gender || "-"}`,
      `Nationality: ${
        application.nationality || "-"
      }`,
      `Phone: ${application.phone || "-"}`,
      `Email: ${application.email || "-"}`,
      `Address: ${application.address || "-"}`,
      `Class: ${application.className || "-"}`,
      `JLPT: ${application.jlptLevel || "-"}`,
      `Enrollment Date: ${
        application.enrollmentDate || "-"
      }`,
      `Guardian: ${
        application.guardianName || "-"
      }`,
      `Guardian Phone: ${
        application.guardianPhone || "-"
      }`,
      `Emergency Contact: ${
        application.emergencyContact || "-"
      }`,
      `Notes: ${application.notes || "-"}`,
    ];

    window.alert(details.join("\n"));
  };

  // ==========================================
  // APPROVE APPLICATION
  // ==========================================
  const approveApplication = async (application) => {
    const studentId = String(
      application.id || ""
    ).trim();

    if (!studentId) {
      alert(
        "This application does not have a Student ID."
      );
      return;
    }

    if (!application.name?.trim()) {
      alert(
        "This application does not have a Student Name."
      );
      return;
    }

    if (!application.className?.trim()) {
      alert(
        "This application does not have a Class."
      );
      return;
    }

    const confirmed = window.confirm(
      `Approve ${application.name} (${studentId})?`
    );

    if (!confirmed) return;

    try {
      setProcessingApplicationId(
        application.firestoreId
      );

      // ------------------------------------------
      // CHECK DUPLICATE STUDENT ID
      // ------------------------------------------
      const existingStudent = students.find(
        (student) =>
          String(student.id) === studentId
      );

      if (existingStudent) {
        alert(
          `Student ID "${studentId}" already exists.`
        );
        return;
      }

      // ------------------------------------------
      // FULL PRIVATE STUDENT DATA
      // ------------------------------------------
      const studentData = {
        id: studentId,

        name: application.name || "",
        furigana:
          application.furigana || "",
        nickname:
          application.nickname || "",
       profileImage:
  application.profileImage || "",

originalProfileImage:
  application.originalProfileImage || "",

dateOfBirth:
  application.dateOfBirth || "",
        gender:
          application.gender || "",
        nationality:
          application.nationality || "",

        phone:
          application.phone || "",
        email:
          application.email || "",
        address:
          application.address || "",

        className:
          application.className || "",
        jlptLevel:
          application.jlptLevel || "",

        enrollmentDate:
          application.enrollmentDate || "",

        status: "Active",

        guardianName:
          application.guardianName || "",
        guardianPhone:
          application.guardianPhone || "",
        emergencyContact:
          application.emergencyContact || "",

        notes:
          application.notes || "",

        createdAt:
          application.submittedAt ||
          new Date().toISOString(),

        approvedAt:
          new Date().toISOString(),

        source:
          "public-registration",
      };

      // ------------------------------------------
      // PUBLIC-SAFE DATA
      // ------------------------------------------
      const publicStudentData = {
        id: studentId,
        name: application.name || "",
        className:
          application.className || "",
        status: "Active",
      };

      // ------------------------------------------
      // FIRESTORE BATCH
      // ------------------------------------------
      const batch = writeBatch(db);

      // Create private student
      batch.set(
        doc(
          db,
          "attendanceStudents",
          studentId
        ),
        studentData
      );

      // Create public student
      batch.set(
        doc(
          db,
          "attendancePublicStudents",
          studentId
        ),
        publicStudentData
      );

      // Remove pending application
      batch.delete(
        doc(
          db,
          "attendanceStudentApplications",
          application.firestoreId
        )
      );

      await batch.commit();

      // ------------------------------------------
      // UPDATE UI
      // ------------------------------------------
      setStudents((currentStudents) => [
        ...currentStudents,
        studentData,
      ]);

      setApplications(
        (currentApplications) =>
          currentApplications.filter(
            (item) =>
              item.firestoreId !==
              application.firestoreId
          )
      );

      alert(
        `${application.name} has been approved successfully.`
      );

      console.log(
        "Student application approved:",
        studentData
      );
    } catch (error) {
      console.error(
        "Failed to approve student application:"
      );
      console.error("Error code:", error?.code);
      console.error(
        "Error message:",
        error?.message
      );
      console.error(error);

      alert(
        `Failed to approve application.\n\n${
          error?.message ||
          "Unknown Firebase error"
        }`
      );
    } finally {
      setProcessingApplicationId(null);
    }
  };

  // ==========================================
  // REJECT APPLICATION
  // ==========================================
  const rejectApplication = async (application) => {
  const confirmed = window.confirm(
    `Reject ${application.name || application.id}?`
  );

  if (!confirmed) return;

  try {
    setProcessingApplicationId(
      application.firestoreId
    );

    // ------------------------------------------
    // 1. DELETE PENDING APPLICATION FROM FIREBASE
    // ------------------------------------------
    await writeBatch(db)
      .delete(
        doc(
          db,
          "attendanceStudentApplications",
          application.firestoreId
        )
      )
      .commit();

    console.log(
      "Pending application deleted from Firebase:",
      application.firestoreId
    );

    // ------------------------------------------
    // 2. DELETE SUPABASE PHOTOS
    // ------------------------------------------
    const imageUrls = [
      application.profileImage,
      application.originalProfileImage,
    ].filter(Boolean);

    if (imageUrls.length > 0) {
      try {
        const response = await fetch(
          "https://japan-job-system-backend-production.up.railway.app/api/delete-images",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              urls: imageUrls,
            }),
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          console.error(
            "Failed to delete application photos from Supabase:",
            result
          );
        } else {
          console.log(
            "Application photos deleted from Supabase:",
            result.deleted
          );
        }
      } catch (imageError) {
        console.error(
          "Supabase photo deletion request failed:",
          imageError
        );
      }
    }

    // ------------------------------------------
    // 3. UPDATE UI
    // ------------------------------------------
    setApplications(
      (currentApplications) =>
        currentApplications.filter(
          (item) =>
            item.firestoreId !==
            application.firestoreId
        )
    );

    alert("Application rejected.");

    console.log(
      "Student application rejected:",
      application
    );
  } catch (error) {
    console.error(
      "Failed to reject application:"
    );
    console.error("Error code:", error?.code);
    console.error(
      "Error message:",
      error?.message
    );
    console.error(error);

    alert(
      `Failed to reject application.\n\n${
        error?.message ||
        "Unknown Firebase error"
      }`
    );
  } finally {
    setProcessingApplicationId(null);
  }
};

  // ==========================================
  // STUDENT INITIAL
  // ==========================================
  const getStudentInitial = (student) => {
    const name = String(
      student?.name || ""
    ).trim();

    if (!name) {
      return "?";
    }

    return name.charAt(0).toUpperCase();
  };

  // ==========================================
  // APPLICATION INITIAL
  // ==========================================
  const getApplicationInitial = (
    application
  ) => {
    const name = String(
      application?.name || ""
    ).trim();

    if (!name) {
      return "?";
    }

    return name.charAt(0).toUpperCase();
  };

  return (
    <div className="attendance-student-management-page">

      {/* ==========================================
          HEADER
      ========================================== */}
      <div className="attendance-management-header">
        <div>
          <h1>Student Management</h1>

          <p>
            Manage attendance students and student
            information
          </p>
        </div>

        <button
          type="button"
          className="attendance-add-student-button"
          onClick={openAddStudent}
        >
          <span className="attendance-add-icon">
            +
          </span>
          Add Student
        </button>
      </div>

      {/* ==========================================
          PENDING APPLICATIONS
      ========================================== */}
      <div className="attendance-management-section">

        <div className="attendance-management-section-header">
          <div>
            <h2>
              Pending Student Applications
            </h2>

            <p>
              Students who submitted registration
              forms
            </p>
          </div>

          <div
            className="attendance-student-list-count"
            style={{
              background:
                applications.length > 0
                  ? "#fff7ed"
                  : undefined,
              color:
                applications.length > 0
                  ? "#ea580c"
                  : undefined,
            }}
          >
            {applications.length}
          </div>
        </div>

        {loadingApplications ? (
          <div
            className="attendance-management-empty"
            style={{
              padding: "32px",
            }}
          >
            Loading applications...
          </div>
        ) : applications.length === 0 ? (
          <div
            className="attendance-management-empty"
            style={{
              padding: "32px",
            }}
          >
            <div className="attendance-empty-content">
              <div className="attendance-empty-icon">
                ✓
              </div>

              <strong>
                No pending applications
              </strong>

              <span>
                New student registrations will
                appear here.
              </span>
            </div>
          </div>
        ) : (
          <div className="attendance-management-table-wrapper">

            <table className="attendance-management-table">

              <thead>
                <tr>
                  <th>Student</th>
                  <th>Class</th>
                  <th>JLPT</th>
                  <th>Submitted</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {applications.map(
                  (application) => {
                    const isProcessing =
                      processingApplicationId ===
                      application.firestoreId;

                    return (
                      <tr
                        key={
                          application.firestoreId
                        }
                      >

                        {/* STUDENT */}
                        <td>
                          <div className="attendance-student-cell">

                            <div className="attendance-student-avatar">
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
                                <span>
                                  {getApplicationInitial(
                                    application
                                  )}
                                </span>
                              )}
                            </div>

                            <div className="attendance-student-info">
                              <strong>
                                {application.name ||
                                  "-"}
                              </strong>

                              {application.furigana && (
                                <span className="attendance-student-furigana">
                                  {
                                    application.furigana
                                  }
                                </span>
                              )}

                              <span className="attendance-student-id">
                                ID:{" "}
                                {application.id ||
                                  "-"}
                              </span>
                            </div>

                          </div>
                        </td>

                        {/* CLASS */}
                        <td>
                          {application.className ? (
                            <span className="attendance-class-badge">
                              {
                                application.className
                              }
                            </span>
                          ) : (
                            <span className="attendance-muted">
                              -
                            </span>
                          )}
                        </td>

                        {/* JLPT */}
                        <td>
                          {application.jlptLevel ? (
                            <span
                              className={`attendance-jlpt-badge attendance-jlpt-${String(
                                application.jlptLevel
                              ).toLowerCase()}`}
                            >
                              {
                                application.jlptLevel
                              }
                            </span>
                          ) : (
                            <span className="attendance-muted">
                              -
                            </span>
                          )}
                        </td>

                        {/* SUBMITTED */}
                        <td>
                          <span className="attendance-gender-text">
                            {application.submittedAt
                              ? new Date(
                                  application.submittedAt
                                ).toLocaleDateString()
                              : "-"}
                          </span>
                        </td>

                        {/* STATUS */}
                        <td>
                          <span className="attendance-student-status inactive">
                            <span className="attendance-status-dot" />
                            Pending
                          </span>
                        </td>

                        {/* ACTION */}
                        <td>
                          <div className="attendance-action-buttons">

                            <button
                              type="button"
                              className="attendance-view-button"
                              disabled={
                                isProcessing
                              }
                              onClick={() =>
                                viewApplication(
                                  application
                                )
                              }
                            >
                              View
                            </button>

                            <button
                              type="button"
                              className="attendance-edit-button"
                              disabled={
                                isProcessing
                              }
                              onClick={() =>
                                approveApplication(
                                  application
                                )
                              }
                            >
                              {isProcessing
                                ? "..."
                                : "Approve"}
                            </button>

                            <button
                              type="button"
                              className="attendance-delete-button"
                              disabled={
                                isProcessing
                              }
                              onClick={() =>
                                rejectApplication(
                                  application
                                )
                              }
                            >
                              Reject
                            </button>

                          </div>
                        </td>

                      </tr>
                    );
                  }
                )}
              </tbody>

            </table>

          </div>
        )}
      </div>

      {/* ==========================================
          SEARCH & FILTER
      ========================================== */}
      <div className="attendance-management-filter-card">

        <div className="attendance-management-search">
          <label>Search Student</label>

          <div className="attendance-search-input-wrap">
            <span className="attendance-search-icon">
              ⌕
            </span>

            <input
              type="text"
              placeholder="Search by ID, name, furigana or phone..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />
          </div>
        </div>

        <div className="attendance-management-filter">
          <label>Class</label>

          <select
            value={selectedClass}
            onChange={(e) =>
              setSelectedClass(e.target.value)
            }
          >
            <option value="">
              All Classes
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

        <div className="attendance-management-filter">
          <label>JLPT</label>

          <select
            value={selectedJLPT}
            onChange={(e) =>
              setSelectedJLPT(e.target.value)
            }
          >
            <option value="">
              All JLPT
            </option>
            <option value="N1">N1</option>
            <option value="N2">N2</option>
            <option value="N3">N3</option>
            <option value="N4">N4</option>
            <option value="N5">N5</option>
          </select>
        </div>

        <div className="attendance-management-filter">
          <label>Gender</label>

          <select
            value={selectedGender}
            onChange={(e) =>
              setSelectedGender(e.target.value)
            }
          >
            <option value="">
              All Gender
            </option>
            <option value="Male">
              Male
            </option>
            <option value="Female">
              Female
            </option>
            <option value="Other">
              Other
            </option>
          </select>
        </div>

        <div className="attendance-management-filter">
          <label>Status</label>

          <select
            value={selectedStatus}
            onChange={(e) =>
              setSelectedStatus(e.target.value)
            }
          >
            <option value="">
              All Status
            </option>
            <option value="Active">
              Active
            </option>
            <option value="Inactive">
              Inactive
            </option>
          </select>
        </div>

        {hasFilters && (
          <button
            type="button"
            className="attendance-management-clear-button"
            onClick={clearFilters}
          >
            Clear
          </button>
        )}
      </div>

      {/* ==========================================
          STUDENT LIST
      ========================================== */}
      <div className="attendance-management-section">

        <div className="attendance-management-section-header">
          <div>
            <h2>Student List</h2>

            <p>
              {filteredStudents.length} student
              {filteredStudents.length !== 1
                ? "s"
                : ""}
            </p>
          </div>

          <div className="attendance-student-list-count">
            {filteredStudents.length}
          </div>
        </div>

        <div className="attendance-management-table-wrapper">

          <table className="attendance-management-table">

            <thead>
              <tr>
                <th>Student</th>
                <th>Class</th>
                <th>JLPT</th>
                <th>Gender</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {filteredStudents.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="attendance-management-empty"
                  >
                    <div className="attendance-empty-content">
                      <div className="attendance-empty-icon">
                        👤
                      </div>

                      <strong>
                        No students found
                      </strong>

                      <span>
                        Try changing your search or
                        filter.
                      </span>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredStudents.map(
                  (student) => (
                    <tr key={student.id}>

                      {/* STUDENT */}
                      <td>
                        <div className="attendance-student-cell">

                          <div className="attendance-student-avatar">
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
                              <span>
                                {getStudentInitial(
                                  student
                                )}
                              </span>
                            )}
                          </div>

                          <div className="attendance-student-info">
                            <strong>
                              {student.name ||
                                "-"}
                            </strong>

                            {student.furigana && (
                              <span className="attendance-student-furigana">
                                {
                                  student.furigana
                                }
                              </span>
                            )}

                            <span className="attendance-student-id">
                              ID:{" "}
                              {student.id ||
                                "-"}
                            </span>
                          </div>

                        </div>
                      </td>

                      {/* CLASS */}
                      <td>
                        {student.className ? (
                          <span className="attendance-class-badge">
                            {
                              student.className
                            }
                          </span>
                        ) : (
                          <span className="attendance-muted">
                            -
                          </span>
                        )}
                      </td>

                      {/* JLPT */}
                      <td>
                        {student.jlptLevel ? (
                          <span
                            className={`attendance-jlpt-badge attendance-jlpt-${String(
                              student.jlptLevel
                            ).toLowerCase()}`}
                          >
                            {
                              student.jlptLevel
                            }
                          </span>
                        ) : (
                          <span className="attendance-muted">
                            -
                          </span>
                        )}
                      </td>

                      {/* GENDER */}
                      <td>
                        <span className="attendance-gender-text">
                          {student.gender ||
                            "-"}
                        </span>
                      </td>

                      {/* STATUS */}
                      <td>
                        <span
                          className={`attendance-student-status ${
                            String(
                              student.status ||
                                "Active"
                            ).toLowerCase()
                          }`}
                        >
                          <span className="attendance-status-dot" />
                          {student.status ||
                            "Active"}
                        </span>
                      </td>

                      {/* ACTION */}
                      <td>
                        <div className="attendance-action-buttons">

                          <button
                            type="button"
                            className="attendance-view-button"
                            onClick={() =>
                              openStudentDetail(
                                student.id
                              )
                            }
                          >
                            View
                          </button>

                          <button
                            type="button"
                            className="attendance-edit-button"
                            onClick={() =>
                              openEditStudent(
                                student.id
                              )
                            }
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="attendance-delete-button"
                            onClick={() =>
                              deleteStudent(
                                student.id
                              )
                            }
                          >
                            Delete
                          </button>

                        </div>
                      </td>

                    </tr>
                  )
                )
              )}

            </tbody>

          </table>

        </div>
      </div>

    </div>
  );
}

export default AttendanceStudentManagement;