import { useState } from "react";
import { addDoc, collection } from "firebase/firestore";

import { db } from "../firebase/firebase";
import CropModal from "../components/CropModal";
import "./PublicAttendanceStudentRegistration.css";

const BACKEND_URL =
  "https://japan-job-system-backend-production.up.railway.app";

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

  guardianName: "",
  guardianPhone: "",
  emergencyContact: "",

  notes: "",
};

function PublicAttendanceStudentRegistration() {
  const [form, setForm] = useState(INITIAL_FORM);

  // Original image before cropping
  // This is kept temporarily in the browser.
  const [originalProfileImage, setOriginalProfileImage] =
    useState("");

  // Image currently being edited inside CropModal
  const [cropImage, setCropImage] = useState(null);

  const [saving, setSaving] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // =========================
  // HANDLE CHANGE
  // =========================
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =========================
  // IMAGE SELECT
  // =========================
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    // Backend currently allows up to 20MB
    if (file.size > 20 * 1024 * 1024) {
      alert("Image size must be less than 20MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const originalImage = reader.result;

      // Keep ORIGINAL image in browser
      setOriginalProfileImage(originalImage);

      // Open CropModal using ORIGINAL image
      setCropImage(originalImage);
    };

    reader.onerror = () => {
      alert("Failed to read the selected image.");
    };

    reader.readAsDataURL(file);

    // Allow selecting same file again
    e.target.value = "";
  };

  // =========================
  // EDIT EXISTING PHOTO
  // =========================
  const handleEditImage = () => {
    if (!originalProfileImage) return;

    // IMPORTANT:
    // Always open ORIGINAL image,
    // not the already cropped profile image.
    setCropImage(originalProfileImage);
  };

  // =========================
  // CROP CONFIRM
  // =========================
  const handleCropConfirm = (croppedImage) => {
    setForm((prev) => ({
      ...prev,
      profileImage: croppedImage,
    }));

    setCropImage(null);
  };

  // =========================
  // CROP CANCEL
  // =========================
  const handleCropCancel = () => {
    setCropImage(null);
  };

  // =========================
  // REMOVE PHOTO
  // =========================
  const handleRemoveImage = () => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this photo?"
    );

    if (!confirmed) return;

    setForm((prev) => ({
      ...prev,
      profileImage: "",
    }));

    setOriginalProfileImage("");
  };

  // =========================
  // DATA URL → BLOB
  // =========================
  const dataUrlToBlob = async (dataUrl) => {
    const response = await fetch(dataUrl);

    if (!response.ok) {
      throw new Error(
        "Failed to prepare image for upload."
      );
    }

    return await response.blob();
  };

  // =========================
  // UPLOAD IMAGE TO BACKEND
  // =========================
  const uploadImageToBackend = async (
    imageData,
    label
  ) => {
    if (!imageData) {
      return "";
    }

    const blob =
      await dataUrlToBlob(imageData);

    const formData = new FormData();

    formData.append(
      "image",
      blob,
      `${label}.jpg`
    );

    const response = await fetch(
      `${BACKEND_URL}/api/upload`,
      {
        method: "POST",
        body: formData,
      }
    );

    let data;

    try {
      data = await response.json();
    } catch {
      throw new Error(
        "Backend returned an invalid response."
      );
    }

    if (!response.ok || !data.success) {
      throw new Error(
        data?.message ||
          `Failed to upload ${label} image.`
      );
    }

    return data.url;
  };

  // =========================
  // SUBMIT
  // =========================
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.id.trim()) {
      alert("Please enter Student ID.");
      return;
    }

    if (!form.name.trim()) {
      alert("Please enter Student Name.");
      return;
    }

    if (!form.className.trim()) {
      alert("Please enter Class.");
      return;
    }

    try {
      setSaving(true);

      // ==========================================
      // UPLOAD ORIGINAL IMAGE
      // ==========================================

      let originalImageUrl = "";

      if (originalProfileImage) {
        originalImageUrl =
          await uploadImageToBackend(
            originalProfileImage,
            "original"
          );
      }

      // ==========================================
      // UPLOAD CROPPED PROFILE IMAGE
      // ==========================================

      let profileImageUrl = "";

      if (form.profileImage) {
        profileImageUrl =
          await uploadImageToBackend(
            form.profileImage,
            "profile"
          );
      }

      // ==========================================
      // FIRESTORE DATA
      // ==========================================
      //
      // IMPORTANT:
      // We are NOT storing Base64 images anymore.
      // Only backend URLs are stored.
      //

      const applicationData = {
        id: form.id.trim(),
        name: form.name.trim(),
        furigana: form.furigana.trim(),
        nickname: form.nickname.trim(),

        profileImage:
          profileImageUrl || "",

        originalProfileImage:
          originalImageUrl || "",

        dateOfBirth:
          form.dateOfBirth || "",

        gender:
          form.gender || "",

        nationality:
          form.nationality.trim(),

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

        guardianName:
          form.guardianName.trim(),

        guardianPhone:
          form.guardianPhone.trim(),

        emergencyContact:
          form.emergencyContact.trim(),

        notes:
          form.notes.trim(),

        applicationStatus:
          "Pending",

        submittedAt:
          new Date().toISOString(),
      };

      // ==========================================
      // SAVE APPLICATION TO FIRESTORE
      // ==========================================

      await addDoc(
        collection(
          db,
          "attendanceStudentApplications"
        ),
        applicationData
      );

      console.log(
        "Student registration submitted successfully."
      );

      setSubmitted(true);

    } catch (error) {
      console.error(
        "Failed to submit student registration:",
        error
      );

      alert(
        `Failed to submit registration.\n\n${
          error?.message ||
          "Unknown error"
        }`
      );

    } finally {
      setSaving(false);
    }
  };

  // =========================
  // SUCCESS PAGE
  // =========================
  if (submitted) {
    return (
      <div className="public-registration-page">

        <div
          className="attendance-add-form-card"
          style={{
            maxWidth: "700px",
            margin: "60px auto",
            textAlign: "center",
          }}
        >

          <div
            style={{
              fontSize: "48px",
              marginBottom: "10px",
            }}
          >
            ✓
          </div>

          <h1>
            Registration Submitted
          </h1>

          <p>
            Your student information has been
            submitted successfully.
          </p>

          <p>
            Please wait for the school to review
            and approve your registration.
          </p>

        </div>

      </div>
    );
  }

  return (
    <div className="public-registration-page">

      <div className="attendance-student-add-header">

        {/* LOGO */}
        <div className="public-registration-logo">

          <img
            src="/logo.png"
            alt="KIBO Language School"
          />

        </div>

        {/* TITLE */}
        <div className="attendance-student-add-header-content">

          <h1>
            Student Registration
          </h1>

          <p>
            Please fill in your information carefully.
          </p>

        </div>

      </div>

      <form
        className="attendance-student-add-form"
        onSubmit={handleSubmit}
      >

        {/* =========================
            PERSONAL INFORMATION
        ========================= */}
        <section className="attendance-add-form-card">

          <div className="attendance-add-section-header">

            <h2>
              Personal Information
            </h2>

            <p>
              Basic information about the student
            </p>

          </div>

          <div className="attendance-add-form-grid">

            <div className="attendance-add-form-group">

              <label>
                Student ID <span>*</span>
              </label>

              <input
                type="text"
                name="id"
                value={form.id}
                onChange={handleChange}
                placeholder="e.g. KB-0001"
              />

            </div>

            <div className="attendance-add-form-group">

              <label>
                Student Name <span>*</span>
              </label>

              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter student name"
              />

            </div>

            <div className="attendance-add-form-group">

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

            <div className="attendance-add-form-group">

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

            <div className="attendance-add-form-group">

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

            <div className="attendance-add-form-group">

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

            <div className="attendance-add-form-group">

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
            <div className="attendance-add-form-group attendance-profile-upload-group">

              <label>
                Profile Photo
              </label>

              <div className="attendance-profile-upload">

                {/* PREVIEW */}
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

                {/* PHOTO ACTIONS */}
                <div className="attendance-profile-upload-content">

                  {/* CHOOSE PHOTO */}
                  <label
                    htmlFor="publicProfileImageUpload"
                    className="attendance-profile-upload-button"
                  >
                    Choose Photo
                  </label>

                  <input
                    id="publicProfileImageUpload"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    hidden
                  />

                  <p>
                    JPG, PNG or WEBP · Max 20MB
                  </p>

                  {/* EDIT PHOTO */}
                  {form.profileImage &&
                    originalProfileImage && (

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

        {/* =========================
            CONTACT INFORMATION
        ========================= */}
        <section className="attendance-add-form-card">

          <div className="attendance-add-section-header">

            <h2>
              Contact Information
            </h2>

            <p>
              Student contact and address information
            </p>

          </div>

          <div className="attendance-add-form-grid">

            <div className="attendance-add-form-group">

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

            <div className="attendance-add-form-group">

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

            <div className="attendance-add-form-group attendance-add-form-full">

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

        {/* =========================
            CLASS INFORMATION
        ========================= */}
        <section className="attendance-add-form-card">

          <div className="attendance-add-section-header">

            <h2>
              Class Information
            </h2>

            <p>
              Attendance and Japanese learning
              information
            </p>

          </div>

          <div className="attendance-add-form-grid">

            <div className="attendance-add-form-group">

              <label>
                Class <span>*</span>
              </label>

              <input
                type="text"
                name="className"
                value={form.className}
                onChange={handleChange}
                placeholder="e.g. N3-(Teacher name)"
              />

            </div>

            <div className="attendance-add-form-group">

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

            <div className="attendance-add-form-group">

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

          </div>

        </section>

        {/* =========================
            GUARDIAN
        ========================= */}
        <section className="attendance-add-form-card">

          <div className="attendance-add-section-header">

            <h2>
              Guardian & Emergency Contact
            </h2>

            <p>
              Contact information for emergencies
            </p>

          </div>

          <div className="attendance-add-form-grid">

            <div className="attendance-add-form-group">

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

            <div className="attendance-add-form-group">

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

            <div className="attendance-add-form-group attendance-add-form-full">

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

        {/* =========================
            NOTES
        ========================= */}
        <section className="attendance-add-form-card">

          <div className="attendance-add-section-header">

            <h2>
              Additional Information
            </h2>

            <p>
              Other notes about the student
            </p>

          </div>

          <div className="attendance-add-form-grid">

            <div className="attendance-add-form-group attendance-add-form-full">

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

        {/* ACTION */}
        <div className="attendance-student-add-actions">

          <button
            type="submit"
            className="attendance-add-save-button"
            disabled={saving}
          >
            {saving
              ? "Submitting..."
              : "Submit Registration"}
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

export default PublicAttendanceStudentRegistration;
