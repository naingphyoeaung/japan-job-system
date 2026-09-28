import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  collection,
  getDocs,
  doc,
  writeBatch,
} from "firebase/firestore";

import { db } from "../firebase/firebase";
import CropModal from "../components/CropModal";

import "./AttendanceStudentAdd.css";

const INITIAL_FORM = {
  id: "",
  name: "",
  furigana: "",
  nickname: "",
  profileImage: "",
  dateOfBirth: "",
  gender: "",
  nationality: "",
  phone: "",
  email: "",
  address: "",
  className: "",
  jlptLevel: "",
  enrollmentDate: "",
  status: "Active",
  guardianName: "",
  guardianPhone: "",
  emergencyContact: "",
  notes: "",
};

function AttendanceStudentAdd() {
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL_FORM);
  const [cropImage, setCropImage] = useState(null);
  const [saving, setSaving] = useState(false);

  // =========================================================
  // INPUT CHANGE
  // =========================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =========================================================
  // IMAGE SELECT
  // =========================================================

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be less than 5MB.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCropImage(reader.result);
      }
    };

    reader.onerror = () => {
      alert("Failed to read the image.");
    };

    reader.readAsDataURL(file);

    // Allow selecting the same file again.
    e.target.value = "";
  };

  // =========================================================
  // EDIT EXISTING IMAGE
  // =========================================================

  const handleEditImage = () => {
    if (!form.profileImage) {
      return;
    }

    // Send the current Base64 image back to CropModal.
    setCropImage(form.profileImage);
  };

  // =========================================================
  // CROP CONFIRM
  // =========================================================

  const handleCropConfirm = (croppedImage) => {
    if (!croppedImage) {
      return;
    }

    setForm((prev) => ({
      ...prev,
      profileImage: croppedImage,
    }));

    setCropImage(null);
  };

  // =========================================================
  // CROP CANCEL
  // =========================================================

  const handleCropCancel = () => {
    setCropImage(null);
  };

  // =========================================================
  // REMOVE IMAGE
  // =========================================================

  const handleRemoveImage = () => {
    setForm((prev) => ({
      ...prev,
      profileImage: "",
    }));

    // Make sure CropModal is closed.
    setCropImage(null);
  };

  // =========================================================
  // SUBMIT
  // =========================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    // -------------------------------------------------------
    // STUDENT ID
    // KB-0001 format
    // -------------------------------------------------------

    const studentId = form.id.trim().toUpperCase();

    if (!/^KB-\d{4}$/.test(studentId)) {
      alert("Student ID must be in KB-0001 format.");
      return;
    }

    // -------------------------------------------------------
    // NAME
    // -------------------------------------------------------

    if (!form.name.trim()) {
      alert("Please enter Student Name.");
      return;
    }

    // -------------------------------------------------------
    // CLASS
    // -------------------------------------------------------

    if (!form.className.trim()) {
      alert("Please enter Class.");
      return;
    }

    try {
      setSaving(true);

      console.log("=================================");
      console.log("Adding attendance student...");
      console.log("Collection: attendanceStudents");
      console.log("Student ID:", studentId);

      // =====================================================
      // GET EXISTING STUDENTS
      // =====================================================

      const snapshot = await getDocs(
        collection(db, "attendanceStudents")
      );

      // =====================================================
      // DUPLICATE CHECK
      // =====================================================

      const duplicate = snapshot.docs.some(
        (item) =>
          String(item.id).trim().toUpperCase() === studentId
      );

      if (duplicate) {
        alert("This Student ID already exists.");
        return;
      }

      // =====================================================
      // NEW STUDENT DATA
      // =====================================================

      const newStudent = {
        ...form,

        id: studentId,

        name: form.name.trim(),
        furigana: form.furigana.trim(),
        nickname: form.nickname.trim(),

        profileImage: form.profileImage || "",

        dateOfBirth: form.dateOfBirth || "",
        gender: form.gender || "",

        nationality: form.nationality.trim(),

        phone: form.phone.trim(),
        email: form.email.trim(),
        address: form.address.trim(),

        className: form.className.trim(),

        jlptLevel: form.jlptLevel || "",
        enrollmentDate: form.enrollmentDate || "",

        status: form.status || "Active",

        guardianName: form.guardianName.trim(),
        guardianPhone: form.guardianPhone.trim(),

        emergencyContact: form.emergencyContact.trim(),

        notes: form.notes.trim(),

        createdAt: new Date().toISOString(),
      };

      // =====================================================
      // FIRESTORE BATCH
      // =====================================================

      const batch = writeBatch(db);

      // -----------------------------------------------------
      // PRIVATE STUDENT
      // -----------------------------------------------------

      const studentRef = doc(
        db,
        "attendanceStudents",
        newStudent.id
      );

      batch.set(studentRef, newStudent);

      // -----------------------------------------------------
      // PUBLIC STUDENT
      // -----------------------------------------------------

      const publicStudentRef = doc(
        db,
        "attendancePublicStudents",
        newStudent.id
      );

      batch.set(publicStudentRef, {
        id: newStudent.id,
        name: newStudent.name,
        className: newStudent.className,
        status: newStudent.status,
      });

      // =====================================================
      // SAVE BOTH
      // =====================================================

      await batch.commit();

      console.log(
        "Student saved to Firebase successfully."
      );

      alert("Student added successfully.");

      // =====================================================
      // GO BACK
      // =====================================================

      navigate("/attendance/students-management");
    } catch (error) {
      console.error(
        "Failed to add attendance student:"
      );

      console.error("Error code:", error?.code);
      console.error("Error message:", error?.message);
      console.error(error);

      alert(
        `Failed to add student.\n\n${
          error?.message || "Unknown Firebase error"
        }`
      );
    } finally {
      setSaving(false);
    }
  };

  // =========================================================
  // CANCEL
  // =========================================================

  const handleCancel = () => {
    navigate("/attendance/students-management");
  };

  // =========================================================
  // RENDER
  // =========================================================

  return (
    <div className="public-registration-page">
      <div className="registration-container">

        {/* ===================================================
            HEADER
        =================================================== */}

        <div className="registration-header">
          <div>
            <h1>Add Student</h1>

            <p>
              Add a new student to the attendance system.
            </p>
          </div>
        </div>

        {/* ===================================================
            FORM
        =================================================== */}

        <form
          className="registration-form"
          onSubmit={handleSubmit}
        >

          {/* =================================================
              PROFILE IMAGE
          ================================================= */}

          <div className="form-section">
            <h2>Profile Image</h2>

            <div className="profile-image-section">

              {/* IMAGE PREVIEW */}
              <div className="profile-image-preview">
                {form.profileImage ? (
                  <img
                    src={form.profileImage}
                    alt="Student"
                  />
                ) : (
                  <div className="profile-placeholder">
                    No Image
                  </div>
                )}
              </div>

              {/* IMAGE ACTIONS */}
              <div className="profile-image-actions">

                {/* UPLOAD */}
                <label className="upload-image-btn">
                  Upload Image

                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    hidden
                  />
                </label>

                {/* EDIT + REMOVE */}
                {form.profileImage && (
                  <>
                    <button
                      type="button"
                      className="edit-image-btn"
                      onClick={handleEditImage}
                    >
                      Edit Photo
                    </button>

                    <button
                      type="button"
                      className="remove-image-btn"
                      onClick={handleRemoveImage}
                    >
                      Remove
                    </button>
                  </>
                )}

                <small>
                  Maximum file size: 5MB
                </small>
              </div>
            </div>
          </div>

          {/* =================================================
              BASIC INFORMATION
          ================================================= */}

          <div className="form-section">
            <h2>Basic Information</h2>

            <div className="form-grid">

              {/* STUDENT ID */}
              <div className="form-group">
                <label>
                  Student ID <span>*</span>
                </label>

                <input
                  type="text"
                  name="id"
                  value={form.id}
                  onChange={handleChange}
                  placeholder="KB-0001"
                  maxLength={7}
                />

                <small>
                  Format: KB-0001
                </small>
              </div>

              {/* NAME */}
              <div className="form-group">
                <label>
                  Student Name <span>*</span>
                </label>

                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Student Name"
                />
              </div>

              {/* FURIGANA */}
              <div className="form-group">
                <label>Furigana</label>

                <input
                  type="text"
                  name="furigana"
                  value={form.furigana}
                  onChange={handleChange}
                  placeholder="フリガナ"
                />
              </div>

              {/* NICKNAME */}
              <div className="form-group">
                <label>Nickname</label>

                <input
                  type="text"
                  name="nickname"
                  value={form.nickname}
                  onChange={handleChange}
                  placeholder="Nickname"
                />
              </div>

              {/* DATE OF BIRTH */}
              <div className="form-group">
                <label>Date of Birth</label>

                <input
                  type="date"
                  name="dateOfBirth"
                  value={form.dateOfBirth}
                  onChange={handleChange}
                />
              </div>

              {/* GENDER */}
              <div className="form-group">
                <label>Gender</label>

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
              <div className="form-group">
                <label>Nationality</label>

                <input
                  type="text"
                  name="nationality"
                  value={form.nationality}
                  onChange={handleChange}
                  placeholder="Nationality"
                />
              </div>

              {/* JLPT */}
              <div className="form-group">
                <label>JLPT Level</label>

                <select
                  name="jlptLevel"
                  value={form.jlptLevel}
                  onChange={handleChange}
                >
                  <option value="">
                    Select JLPT Level
                  </option>

                  <option value="N5">N5</option>
                  <option value="N4">N4</option>
                  <option value="N3">N3</option>
                  <option value="N2">N2</option>
                  <option value="N1">N1</option>
                </select>
              </div>

              {/* CLASS */}
              <div className="form-group">
                <label>
                  Class <span>*</span>
                </label>

                <input
                  type="text"
                  name="className"
                  value={form.className}
                  onChange={handleChange}
                  placeholder="Class"
                />
              </div>

              {/* ENROLLMENT DATE */}
              <div className="form-group">
                <label>Enrollment Date</label>

                <input
                  type="date"
                  name="enrollmentDate"
                  value={form.enrollmentDate}
                  onChange={handleChange}
                />
              </div>

              {/* STATUS */}
              <div className="form-group">
                <label>Status</label>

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

                  <option value="Graduated">
                    Graduated
                  </option>
                </select>
              </div>

            </div>
          </div>

          {/* =================================================
              CONTACT INFORMATION
          ================================================= */}

          <div className="form-section">
            <h2>Contact Information</h2>

            <div className="form-grid">

              {/* PHONE */}
              <div className="form-group">
                <label>Phone</label>

                <input
                  type="text"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Phone number"
                />
              </div>

              {/* EMAIL */}
              <div className="form-group">
                <label>Email</label>

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Email address"
                />
              </div>

              {/* ADDRESS */}
              <div className="form-group full-width">
                <label>Address</label>

                <textarea
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Address"
                  rows="3"
                />
              </div>

            </div>
          </div>

          {/* =================================================
              GUARDIAN / EMERGENCY INFORMATION
          ================================================= */}

          <div className="form-section">
            <h2>
              Guardian / Emergency Information
            </h2>

            <div className="form-grid">

              {/* GUARDIAN NAME */}
              <div className="form-group">
                <label>Guardian Name</label>

                <input
                  type="text"
                  name="guardianName"
                  value={form.guardianName}
                  onChange={handleChange}
                  placeholder="Guardian Name"
                />
              </div>

              {/* GUARDIAN PHONE */}
              <div className="form-group">
                <label>Guardian Phone</label>

                <input
                  type="text"
                  name="guardianPhone"
                  value={form.guardianPhone}
                  onChange={handleChange}
                  placeholder="Guardian Phone"
                />
              </div>

              {/* EMERGENCY CONTACT */}
              <div className="form-group">
                <label>Emergency Contact</label>

                <input
                  type="text"
                  name="emergencyContact"
                  value={form.emergencyContact}
                  onChange={handleChange}
                  placeholder="Emergency Contact"
                />
              </div>

              {/* NOTES */}
              <div className="form-group full-width">
                <label>Notes</label>

                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  placeholder="Additional notes"
                  rows="4"
                />
              </div>

            </div>
          </div>

          {/* =================================================
              BUTTONS
          ================================================= */}

          <div className="form-actions">

            <button
              type="button"
              className="cancel-btn"
              onClick={handleCancel}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="save-btn"
              disabled={saving}
            >
              {saving ? "Saving..." : "Add Student"}
            </button>

          </div>

        </form>
      </div>

      {/* =====================================================
          CROP MODAL
      ===================================================== */}

      {cropImage && (
        <CropModal
          image={cropImage}
          onConfirm={handleCropConfirm}
          onCancel={handleCropCancel}
        />
      )}
    </div>
  );
}

export default AttendanceStudentAdd;