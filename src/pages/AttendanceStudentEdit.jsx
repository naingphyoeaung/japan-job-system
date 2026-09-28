import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  writeBatch,
} from "firebase/firestore";

import { db } from "../firebase/firebase";

import CropModal from "../components/CropModal";
import "./AttendanceStudentEdit.css";

function AttendanceStudentEdit() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  // Crop Modal
  const [cropImage, setCropImage] = useState(null);

  // ==========================================
  // LOAD STUDENT FROM FIREBASE
  // ==========================================
  useEffect(() => {
    const loadStudent = async () => {
      try {
        console.log("=================================");
        console.log("Loading attendance student for edit...");
        console.log("Collection: attendanceStudents");
        console.log("Student ID:", id);

        const studentRef = doc(
          db,
          "attendanceStudents",
          String(id)
        );

        const studentSnap = await getDoc(studentRef);

        if (!studentSnap.exists()) {
          console.error("Student not found in Firebase.");

          alert("Student not found.");

          navigate("/attendance/students-management");

          return;
        }

        const student = {
          id: studentSnap.id,
          ...studentSnap.data(),
        };

        console.log(
          "Attendance student loaded:",
          student
        );

        setForm({
          id: student.id || "",
          name: student.name || "",
          furigana: student.furigana || "",
          nickname: student.nickname || "",

          profileImage: student.profileImage || "",

          // Keep original image separately.
          // For old students that do not have
          // originalProfileImage, use profileImage
          // as fallback.
          originalProfileImage:
            student.originalProfileImage ||
            student.profileImage ||
            "",

          dateOfBirth: student.dateOfBirth || "",
          gender: student.gender || "",
          nationality: student.nationality || "",

          phone: student.phone || "",
          email: student.email || "",
          address: student.address || "",

          className: student.className || "",
          jlptLevel: student.jlptLevel || "",

          enrollmentDate:
            student.enrollmentDate || "",

          status: student.status || "Active",

          guardianName:
            student.guardianName || "",

          guardianPhone:
            student.guardianPhone || "",

          emergencyContact:
            student.emergencyContact || "",

          notes: student.notes || "",
        });
      } catch (error) {
        console.error(
          "❌ Failed to load student:"
        );

        console.error(
          "Error code:",
          error?.code
        );

        console.error(
          "Error message:",
          error?.message
        );

        console.error(error);

        alert(
          `Failed to load student.\n\n${
            error?.message ||
            "Unknown Firebase error"
          }`
        );

        navigate(
          "/attendance/students-management"
        );
      }
    };

    loadStudent();
  }, [id, navigate]);

  // ==========================================
  // HANDLE FORM CHANGE
  // ==========================================
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ==========================================
  // IMAGE SELECT
  // ==========================================
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be less than 5MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const originalImage = reader.result;

      // Save the newly selected original image
      setForm((prev) => ({
        ...prev,
        originalProfileImage: originalImage,
      }));

      // Open crop modal with original image
      setCropImage(originalImage);
    };

    reader.readAsDataURL(file);

    // Allow selecting the same image again
    e.target.value = "";
  };

  // ==========================================
  // EDIT PHOTO
  // ==========================================
  const handleEditImage = () => {
    if (!form.originalProfileImage) return;

    // Always edit from the ORIGINAL image
    // instead of the already cropped image.
    setCropImage(form.originalProfileImage);
  };

  // ==========================================
  // CROP CONFIRM
  // ==========================================
  const handleCropConfirm = (croppedImage) => {
    setForm((prev) => ({
      ...prev,
      profileImage: croppedImage,
    }));

    setCropImage(null);
  };

  // ==========================================
  // CROP CANCEL
  // ==========================================
  const handleCropCancel = () => {
    setCropImage(null);
  };

  // ==========================================
  // REMOVE PHOTO
  // ==========================================
  const handleRemoveImage = () => {
    setForm((prev) => ({
      ...prev,
      profileImage: "",
    }));
  };

  // ==========================================
  // RUN BATCH OPERATIONS
  // Firestore batch limit = 500
  // We use 450 for safety.
  // ==========================================
  const runBatchOperations = async (operations) => {
    const BATCH_LIMIT = 450;

    for (
      let start = 0;
      start < operations.length;
      start += BATCH_LIMIT
    ) {
      const chunk = operations.slice(
        start,
        start + BATCH_LIMIT
      );

      const batch = writeBatch(db);

      chunk.forEach((operation) => {
        if (operation.type === "set") {
          batch.set(
            operation.ref,
            operation.data
          );
        }

        if (operation.type === "update") {
          batch.update(
            operation.ref,
            operation.data
          );
        }

        if (operation.type === "delete") {
          batch.delete(operation.ref);
        }
      });

      await batch.commit();

      console.log(
        `✅ Firebase batch completed: ${
          start + 1
        } - ${
          start + chunk.length
        } / ${operations.length}`
      );
    }
  };

  // ==========================================
  // UPDATE STUDENT IN FIREBASE
  // ==========================================
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      alert("Please enter Student Name.");
      return;
    }

    if (!form.className.trim()) {
      alert("Please enter Class.");
      return;
    }

    const oldId = String(id).trim();
    const newId = String(form.id || "").trim();

    // ==========================================
    // VALIDATE STUDENT ID
    // ==========================================
    if (!newId) {
      alert("Please enter Student ID.");
      return;
    }

    if (newId.includes("/")) {
      alert(
        "Student ID cannot contain '/'."
      );
      return;
    }

    try {
      setSaving(true);

      console.log("=================================");
      console.log("Updating attendance student...");
      console.log("Old Student ID:", oldId);
      console.log("New Student ID:", newId);

      // ==========================================
      // CHECK DUPLICATE ID
      // ==========================================
      if (oldId !== newId) {
        const newStudentRef = doc(
          db,
          "attendanceStudents",
          newId
        );

        const newStudentSnap =
          await getDoc(newStudentRef);

        if (newStudentSnap.exists()) {
          alert(
            `Student ID "${newId}" already exists.\n\nPlease use another Student ID.`
          );

          setSaving(false);
          return;
        }
      }

      // ==========================================
      // STUDENT DATA
      // ==========================================
      const updatedStudent = {
        id: newId,

        name: form.name.trim(),
        furigana: form.furigana.trim(),
        nickname: form.nickname.trim(),

        profileImage:
          form.profileImage || "",

        // Keep the ORIGINAL image separately
        // so Edit Photo can always start
        // from the original image.
        originalProfileImage:
          form.originalProfileImage || "",

        dateOfBirth:
          form.dateOfBirth || "",

        gender:
          form.gender || "",

        nationality:
          form.nationality || "",

        phone:
          form.phone.trim(),

        email:
          form.email.trim(),

        address:
          form.address.trim(),

        className:
          form.className.trim(),

        jlptLevel:
          form.jlptLevel || "",

        enrollmentDate:
          form.enrollmentDate || "",

        status:
          form.status || "Active",

        guardianName:
          form.guardianName.trim(),

        guardianPhone:
          form.guardianPhone.trim(),

        emergencyContact:
          form.emergencyContact.trim(),

        notes:
          form.notes.trim(),

        updatedAt:
          new Date().toISOString(),
      };

      console.log(
        "Updated student data:",
        updatedStudent
      );

      // ==========================================
      // CASE 1:
      // ID DID NOT CHANGE
      // ==========================================
      if (oldId === newId) {
        const studentRef = doc(
          db,
          "attendanceStudents",
          oldId
        );

        const publicStudentRef = doc(
          db,
          "attendancePublicStudents",
          oldId
        );

        const batch = writeBatch(db);

        // Update full student information
        batch.update(
          studentRef,
          updatedStudent
        );

        // Update public-safe student information
        batch.set(publicStudentRef, {
          id: newId,
          name: updatedStudent.name,
          className:
            updatedStudent.className,
          status:
            updatedStudent.status,
        });

        await batch.commit();

        console.log(
          "✅ Student information updated successfully."
        );

        // Update local cache
        try {
          const savedStudents =
            JSON.parse(
              localStorage.getItem(
                "attendanceStudents"
              ) || "[]"
            );

          const updatedStudents =
            savedStudents.map(
              (student) =>
                String(student.id) === oldId
                  ? updatedStudent
                  : student
            );

          localStorage.setItem(
            "attendanceStudents",
            JSON.stringify(updatedStudents)
          );
        } catch (localError) {
          console.warn(
            "Local student cache update failed:",
            localError
          );
        }

        alert(
          "Student updated successfully."
        );

        navigate(
          "/attendance/students-management"
        );

        return;
      }

      // ==========================================
      // CASE 2:
      // ID CHANGED
      // ==========================================

      console.log(
        "🔄 Student ID changed."
      );

      console.log(
        `Migrating ${oldId} → ${newId}`
      );

      // ==========================================
      // OLD / NEW STUDENT REFERENCES
      // ==========================================
      const oldStudentRef = doc(
        db,
        "attendanceStudents",
        oldId
      );

      const newStudentRef = doc(
        db,
        "attendanceStudents",
        newId
      );

      // ==========================================
      // PUBLIC STUDENT REFERENCES
      // ==========================================
      const oldPublicStudentRef = doc(
        db,
        "attendancePublicStudents",
        oldId
      );

      const newPublicStudentRef = doc(
        db,
        "attendancePublicStudents",
        newId
      );

      // ==========================================
      // LOAD ATTENDANCE RECORDS
      // ==========================================
      console.log(
        "Loading attendance records..."
      );

      const attendanceQuery = query(
        collection(db, "attendance"),
        where(
          "studentId",
          "==",
          oldId
        )
      );

      const attendanceSnapshot =
        await getDocs(attendanceQuery);

      console.log(
        `Attendance records found: ${attendanceSnapshot.size}`
      );

      // ==========================================
      // LOAD TEACHER REVIEWS
      // ==========================================
      console.log(
        "Loading teacher reviews..."
      );

      const reviewsQuery = query(
        collection(db, "teacherReviews"),
        where(
          "studentId",
          "==",
          oldId
        )
      );

      const reviewsSnapshot =
        await getDocs(reviewsQuery);

      console.log(
        `Teacher reviews found: ${reviewsSnapshot.size}`
      );

      // ==========================================
      // CREATE OPERATIONS
      // ==========================================
      const operations = [];

      // ==========================================
      // 1. CREATE NEW STUDENT DOCUMENT
      // ==========================================
      operations.push({
        type: "set",
        ref: newStudentRef,
        data: updatedStudent,
      });

      // ==========================================
      // 2. CREATE / UPDATE PUBLIC STUDENT
      // ==========================================
      operations.push({
        type: "set",
        ref: newPublicStudentRef,
        data: {
          id: newId,
          name: updatedStudent.name,
          className:
            updatedStudent.className,
          status:
            updatedStudent.status,
        },
      });

      // ==========================================
      // 3. UPDATE ATTENDANCE studentId
      // ==========================================
      attendanceSnapshot.docs.forEach(
        (attendanceDoc) => {
          operations.push({
            type: "update",
            ref: attendanceDoc.ref,
            data: {
              studentId: newId,
            },
          });
        }
      );

      // ==========================================
      // 4. UPDATE TEACHER REVIEW studentId
      // ==========================================
      reviewsSnapshot.docs.forEach(
        (reviewDoc) => {
          operations.push({
            type: "update",
            ref: reviewDoc.ref,
            data: {
              studentId: newId,
            },
          });
        }
      );

      // ==========================================
      // 5. DELETE OLD PUBLIC STUDENT DOCUMENT
      // ==========================================
      operations.push({
        type: "delete",
        ref: oldPublicStudentRef,
      });

      // ==========================================
      // 6. DELETE OLD STUDENT DOCUMENT
      // ==========================================
      operations.push({
        type: "delete",
        ref: oldStudentRef,
      });

      console.log(
        `Total Firebase operations: ${operations.length}`
      );

      // ==========================================
      // RUN BATCHES
      // ==========================================
      await runBatchOperations(
        operations
      );

      console.log(
        "✅ Student ID migration completed."
      );

      // ==========================================
      // UPDATE LOCAL STUDENT CACHE
      // ==========================================
      try {
        const savedStudents =
          JSON.parse(
            localStorage.getItem(
              "attendanceStudents"
            ) || "[]"
          );

        const updatedStudents =
          savedStudents.map(
            (student) =>
              String(student.id) === oldId
                ? updatedStudent
                : student
          );

        localStorage.setItem(
          "attendanceStudents",
          JSON.stringify(updatedStudents)
        );
      } catch (localError) {
        console.warn(
          "Local student cache update failed:",
          localError
        );
      }

      // ==========================================
      // UPDATE LOCAL ATTENDANCE CACHE
      // ==========================================
      try {
        const savedAttendance =
          JSON.parse(
            localStorage.getItem(
              "attendance"
            ) || "[]"
          );

        const updatedAttendance =
          savedAttendance.map(
            (record) =>
              String(record.studentId) ===
              oldId
                ? {
                    ...record,
                    studentId: newId,
                  }
                : record
          );

        localStorage.setItem(
          "attendance",
          JSON.stringify(
            updatedAttendance
          )
        );
      } catch (localError) {
        console.warn(
          "Local attendance cache update failed:",
          localError
        );
      }

      // ==========================================
      // UPDATE LOCAL REVIEW CACHE
      // ==========================================
      try {
        const savedReviews =
          JSON.parse(
            localStorage.getItem(
              "teacherReviews"
            ) || "[]"
          );

        const updatedReviews =
          savedReviews.map(
            (review) =>
              String(review.studentId) ===
              oldId
                ? {
                    ...review,
                    studentId: newId,
                  }
                : review
          );

        localStorage.setItem(
          "teacherReviews",
          JSON.stringify(
            updatedReviews
          )
        );
      } catch (localError) {
        console.warn(
          "Local review cache update failed:",
          localError
        );
      }

      // ==========================================
      // SUCCESS
      // ==========================================
      alert(
        `Student ID updated successfully.\n\n${oldId} → ${newId}`
      );

      navigate(
        "/attendance/students-management"
      );
    } catch (error) {
      console.error(
        "❌ Failed to update attendance student:"
      );

      console.error(
        "Error code:",
        error?.code
      );

      console.error(
        "Error message:",
        error?.message
      );

      console.error(error);

      alert(
        `Failed to update student.\n\n${
          error?.message ||
          "Unknown Firebase error"
        }`
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // CANCEL
  // ==========================================
  const handleCancel = () => {
    navigate(
      "/attendance/students-management"
    );
  };

  // ==========================================
  // LOADING
  // ==========================================
  if (!form) {
    return (
      <div className="attendance-student-edit-page">
        <div className="attendance-edit-loading">
          Loading student...
        </div>
      </div>
    );
  }

  // ==========================================
  // UI
  // ==========================================
  return (
    <div className="attendance-student-edit-page">

      {/* HEADER */}

      <div className="attendance-student-edit-header">

        <div>

          <button
            type="button"
            className="attendance-edit-back-button"
            onClick={handleCancel}
          >
            ← Back to Student List
          </button>

          <h1>Edit Student</h1>

          <p>
            Update student information and attendance details.
          </p>

        </div>

      </div>

      <form
        className="attendance-student-edit-form"
        onSubmit={handleSubmit}
      >

        {/* PERSONAL INFORMATION */}

        <section className="attendance-edit-form-card">

          <div className="attendance-edit-section-header">

            <h2>Personal Information</h2>

            <p>
              Basic information about the student
            </p>

          </div>

          <div className="attendance-edit-form-grid">

            {/* STUDENT ID */}

            <div className="attendance-edit-form-group">

              <label>
                Student ID
              </label>

              <input
                type="text"
                name="id"
                value={form.id}
                onChange={handleChange}
                placeholder="e.g. KB-0049"
              />

            </div>

            {/* STUDENT NAME */}

            <div className="attendance-edit-form-group">

              <label>
                Student Name{" "}
                <span>*</span>
              </label>

              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter student name"
              />

            </div>

            {/* FURIGANA */}

            <div className="attendance-edit-form-group">

              <label>
                Furigana
              </label>

              <input
                type="text"
                name="furigana"
                value={form.furigana}
                onChange={handleChange}
                placeholder="ふりがな"
              />

            </div>

            {/* NICKNAME */}

            <div className="attendance-edit-form-group">

              <label>
                Nickname
              </label>

              <input
                type="text"
                name="nickname"
                value={form.nickname}
                onChange={handleChange}
                placeholder="Nickname"
              />

            </div>

            {/* DATE OF BIRTH */}

            <div className="attendance-edit-form-group">

              <label>
                Date of Birth
              </label>

              <input
                type="date"
                name="dateOfBirth"
                value={form.dateOfBirth}
                onChange={handleChange}
              />

            </div>

            {/* GENDER */}

            <div className="attendance-edit-form-group">

              <label>
                Gender
              </label>

              <select
                name="gender"
                value={form.gender}
                onChange={handleChange}
              >

                <option value="">
                  Select Gender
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

            {/* NATIONALITY */}

            <div className="attendance-edit-form-group">

              <label>
                Nationality
              </label>

              <input
                type="text"
                name="nationality"
                value={form.nationality}
                onChange={handleChange}
                placeholder="e.g. Myanmar"
              />

            </div>

            {/* PROFILE PHOTO */}

            <div className="attendance-edit-form-group attendance-profile-upload-group">

              <label>
                Profile Photo
              </label>

              <div className="attendance-profile-upload">

                <div className="attendance-profile-preview">

                  {form.profileImage ? (
                    <img
                      src={form.profileImage}
                      alt="Profile Preview"
                    />
                  ) : (
                    <span>
                      Photo
                    </span>
                  )}

                </div>

                <div className="attendance-profile-upload-content">

                  <label
                    htmlFor="editProfileImageUpload"
                    className="attendance-profile-upload-button"
                  >
                    Choose Photo
                  </label>

                  <input
                    id="editProfileImageUpload"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    hidden
                  />

                  <p>
                    JPG, PNG or WEBP · Max 5MB
                  </p>

                  {/* EDIT PHOTO */}

                  {form.profileImage &&
                    form.originalProfileImage && (
                      <button
                        type="button"
                        className="attendance-profile-edit-button"
                        onClick={handleEditImage}
                      >
                        Edit Photo
                      </button>
                    )}

                  {/* REMOVE PHOTO */}

                  {form.profileImage && (
                    <button
                      type="button"
                      className="attendance-profile-remove-button"
                      onClick={handleRemoveImage}
                    >
                      Remove Photo
                    </button>
                  )}

                </div>

              </div>

            </div>

          </div>

        </section>

        {/* CONTACT INFORMATION */}

        <section className="attendance-edit-form-card">

          <div className="attendance-edit-section-header">

            <h2>
              Contact Information
            </h2>

            <p>
              Student contact and address information
            </p>

          </div>

          <div className="attendance-edit-form-grid">

            <div className="attendance-edit-form-group">

              <label>
                Phone
              </label>

              <input
                type="text"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="Phone number"
              />

            </div>

            <div className="attendance-edit-form-group">

              <label>
                Email
              </label>

              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Email address"
              />

            </div>

            <div className="attendance-edit-form-group attendance-edit-form-full">

              <label>
                Address
              </label>

              <textarea
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="Student address"
                rows="3"
              />

            </div>

          </div>

        </section>

        {/* CLASS INFORMATION */}

        <section className="attendance-edit-form-card">

          <div className="attendance-edit-section-header">

            <h2>
              Class Information
            </h2>

            <p>
              Attendance and Japanese learning information
            </p>

          </div>

          <div className="attendance-edit-form-grid">

            <div className="attendance-edit-form-group">

              <label>
                Class <span>*</span>
              </label>

              <input
                type="text"
                name="className"
                value={form.className}
                onChange={handleChange}
                placeholder="e.g. N3-A"
              />

            </div>

            <div className="attendance-edit-form-group">

              <label>
                JLPT Level
              </label>

              <select
                name="jlptLevel"
                value={form.jlptLevel}
                onChange={handleChange}
              >

                <option value="">
                  Select JLPT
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

            <div className="attendance-edit-form-group">

              <label>
                Enrollment Date
              </label>

              <input
                type="date"
                name="enrollmentDate"
                value={form.enrollmentDate}
                onChange={handleChange}
              />

            </div>

            <div className="attendance-edit-form-group">

              <label>
                Status
              </label>

              <select
                name="status"
                value={form.status}
                onChange={handleChange}
              >

                <option value="Active">
                  Active
                </option>

                <option value="Inactive">
                  Inactive
                </option>

              </select>

            </div>

          </div>

        </section>

        {/* GUARDIAN */}

        <section className="attendance-edit-form-card">

          <div className="attendance-edit-section-header">

            <h2>
              Guardian & Emergency Contact
            </h2>

            <p>
              Contact information for emergencies
            </p>

          </div>

          <div className="attendance-edit-form-grid">

            <div className="attendance-edit-form-group">

              <label>
                Guardian Name
              </label>

              <input
                type="text"
                name="guardianName"
                value={form.guardianName}
                onChange={handleChange}
                placeholder="Guardian name"
              />

            </div>

            <div className="attendance-edit-form-group">

              <label>
                Guardian Phone
              </label>

              <input
                type="text"
                name="guardianPhone"
                value={form.guardianPhone}
                onChange={handleChange}
                placeholder="Guardian phone"
              />

            </div>

            <div className="attendance-edit-form-group attendance-edit-form-full">

              <label>
                Emergency Contact
              </label>

              <input
                type="text"
                name="emergencyContact"
                value={form.emergencyContact}
                onChange={handleChange}
                placeholder="Emergency contact"
              />

            </div>

          </div>

        </section>

        {/* NOTES */}

        <section className="attendance-edit-form-card">

          <div className="attendance-edit-section-header">

            <h2>
              Additional Information
            </h2>

            <p>
              Other notes about the student
            </p>

          </div>

          <div className="attendance-edit-form-grid">

            <div className="attendance-edit-form-group attendance-edit-form-full">

              <label>
                Notes
              </label>

              <textarea
                name="notes"
                value={form.notes}
                onChange={handleChange}
                placeholder="Additional notes..."
                rows="5"
              />

            </div>

          </div>

        </section>

        {/* ACTIONS */}

        <div className="attendance-student-edit-actions">

          <button
            type="button"
            className="attendance-edit-cancel-button"
            onClick={handleCancel}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="attendance-edit-save-button"
            disabled={saving}
          >
            {saving
              ? "Updating..."
              : "Update Student"}
          </button>

        </div>

      </form>

      {/* CROP MODAL */}

      {cropImage && (
        <CropModal
          image={cropImage}
          onCancel={handleCropCancel}
          onConfirm={handleCropConfirm}
        />
      )}

    </div>
  );
}

export default AttendanceStudentEdit;