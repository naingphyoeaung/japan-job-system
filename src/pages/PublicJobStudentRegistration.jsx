import { useState } from "react";
import CropModal from "../components/CropModal";
import "./PublicJobStudentRegistration.css";
import {
  collection,
  addDoc,
} from "firebase/firestore";
import { db } from "../firebase/firebase";

/* =========================================================
   YEAR / MONTH OPTIONS
   ========================================================= */

const CURRENT_YEAR = new Date().getFullYear();

const YEARS = Array.from(
  { length: CURRENT_YEAR - 1950 + 1 },
  (_, index) => String(CURRENT_YEAR - index)
);

const MONTHS = Array.from(
  { length: 12 },
  (_, index) =>
    String(index + 1).padStart(2, "0")
);

/* =========================================================
   VISION POWER OPTIONS
   ========================================================= */

const VISION_POWERS = Array.from(
  { length: 161 },
  (_, index) =>
    Number((-20 + index * 0.25).toFixed(2))
);

/* =========================================================
   INITIAL FORM
   ========================================================= */

const INITIAL_FORM = {
  profileImage: "",
  originalProfileImage: "",

  name: "",
  furigana: "",
  nickname: "",
  nationality: "",
  ethnicity: "",
  birthPlace: "",

  gender: "",
  dateOfBirth: "",

  phone: "",
  email: "",
  address: "",
  passportNo: "",

  jlptLevel: "",
  skills: "",
  desiredJob: "",

  finalEducation: "",

  visionRight: "",
  visionLeft: "",

  height: "",
  weight: "",

  smoking: "",
  drinking: "",
  bloodType: "",
  religion: "",

  personality: "",
  maritalStatus: "",
  visitedJapan: "",
  applicationHistory: "",
  hobby: "",
  drivingLicense: "",
  motivation: "",

  education: [],
  workHistory: [],
  certificates: [],
  family: [],
};

/* =========================================================
   EMPTY ITEMS
   ========================================================= */

const EMPTY_EDUCATION = {
  country: "",
  schoolOwnership: "",
  city: "",
  educationLevel: "",
  startYear: "",
  startMonth: "",
  endYear: "",
  endMonth: "",
  status: "",
};

const EMPTY_WORK = {
  company: "",
  position: "",
  startYear: "",
  startMonth: "",
  endYear: "",
  endMonth: "",
  salaryMMK: "",
  salaryJPY: "",
  description: "",
};

const EMPTY_CERTIFICATE = {
  name: "",
  year: "",
  month: "",
};

const EMPTY_FAMILY = {
  relation: "",
  name: "",
  age: "",
  job: "",
};

/* =========================================================
   COMPONENT
   ========================================================= */

function PublicJobStudentRegistration({ mode = "public" }) {
  const [form, setForm] = useState(INITIAL_FORM);

  const [cropImage, setCropImage] = useState(null);

  const [saving, setSaving] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  /* =========================================================
     BASIC CHANGE
     ========================================================= */

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  /* =========================================================
     PHOTO
     ========================================================= */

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

      setForm((prev) => ({
        ...prev,
        originalProfileImage: originalImage,
      }));

      setCropImage(originalImage);
    };

    reader.readAsDataURL(file);

    e.target.value = "";
  };

  const handleEditImage = () => {
    if (!form.originalProfileImage) return;

    setCropImage(form.originalProfileImage);
  };

  const handleCropConfirm = (croppedImage) => {
    setForm((prev) => ({
      ...prev,
      profileImage: croppedImage,
    }));

    setCropImage(null);
  };

  const handleCropCancel = () => {
    setCropImage(null);
  };

  const handleRemoveImage = () => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this photo?"
    );

    if (!confirmed) return;

    setForm((prev) => ({
      ...prev,
      profileImage: "",
      originalProfileImage: "",
    }));
  };

  /* =========================================================
     EDUCATION
     ========================================================= */

  const addEducation = () => {
    setForm((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        { ...EMPTY_EDUCATION },
      ],
    }));
  };

  const updateEducation = (index, field, value) => {
    setForm((prev) => {
      const updated = [...prev.education];

      updated[index] = {
        ...updated[index],
        [field]: value,
      };

      return {
        ...prev,
        education: updated,
      };
    });
  };

  const removeEducation = (index) => {
    setForm((prev) => ({
      ...prev,
      education: prev.education.filter(
        (_, i) => i !== index
      ),
    }));
  };

  /* =========================================================
     WORK HISTORY
     ========================================================= */

  const addWork = () => {
    setForm((prev) => ({
      ...prev,
      workHistory: [
        ...prev.workHistory,
        { ...EMPTY_WORK },
      ],
    }));
  };

  const updateWork = (index, field, value) => {
    setForm((prev) => {
      const updated = [...prev.workHistory];

      updated[index] = {
        ...updated[index],
        [field]: value,
      };

      return {
        ...prev,
        workHistory: updated,
      };
    });
  };

  const removeWork = (index) => {
    setForm((prev) => ({
      ...prev,
      workHistory: prev.workHistory.filter(
        (_, i) => i !== index
      ),
    }));
  };

  /* =========================================================
     CERTIFICATES
     ========================================================= */

  const addCertificate = () => {
    setForm((prev) => ({
      ...prev,
      certificates: [
        ...prev.certificates,
        { ...EMPTY_CERTIFICATE },
      ],
    }));
  };

  const updateCertificate = (index, field, value) => {
    setForm((prev) => {
      const updated = [...prev.certificates];

      updated[index] = {
        ...updated[index],
        [field]: value,
      };

      return {
        ...prev,
        certificates: updated,
      };
    });
  };

  const removeCertificate = (index) => {
    setForm((prev) => ({
      ...prev,
      certificates: prev.certificates.filter(
        (_, i) => i !== index
      ),
    }));
  };

  /* =========================================================
     FAMILY
     ========================================================= */

  const addFamily = () => {
    setForm((prev) => ({
      ...prev,
      family: [
        ...prev.family,
        { ...EMPTY_FAMILY },
      ],
    }));
  };

  const updateFamily = (index, field, value) => {
    setForm((prev) => {
      const updated = [...prev.family];

      updated[index] = {
        ...updated[index],
        [field]: value,
      };

      return {
        ...prev,
        family: updated,
      };
    });
  };

  const removeFamily = (index) => {
    setForm((prev) => ({
      ...prev,
      family: prev.family.filter(
        (_, i) => i !== index
      ),
    }));
  };

  /* =========================================================
     SUBMIT
     ========================================================= */

 const handleSubmit = async (e) => {
  e.preventDefault();

  // =====================================================
  // EDUCATION HISTORY VALIDATION
  // =====================================================

  const invalidEducation = form.education.some(
    (education) =>
      !education.country?.trim() ||
      !education.schoolOwnership?.trim() ||
      !education.city?.trim() ||
      !education.educationLevel?.trim()
  );

  if (invalidEducation) {
    alert(
      "Please complete all required School Name information:\n\n" +
      "• Country\n" +
      "• School Ownership\n" +
      "• City / School Place\n" +
      "• Education Level of School"
    );

    return;
  }

  setSaving(true);

  try {
    const studentId = String(Date.now());

    /* =====================================================
       ADMIN MODE
       /students/add
       → jobStudentApplications
       → Pending
    ===================================================== */

    if (mode === "admin") {
      const applicationData = {
        id: studentId,
        ...form,
        applicationStatus: "Pending",
        submittedAt: new Date().toISOString(),
      };

      console.log(
        "Submitting admin application to Pending:",
        applicationData
      );

      await addDoc(
        collection(
          db,
          "jobStudentApplications"
        ),
        applicationData
      );

      console.log(
        "Admin application saved to Pending successfully"
      );

      alert(
        `${form.name || "Student"} has been added to Pending Applications.`
      );

      return;
    }

    /* =====================================================
       PUBLIC MODE
       /job-student-registration
       → jobStudentApplications
       → Pending
    ===================================================== */

    const applicationData = {
      id: studentId,
      ...form,
      applicationStatus: "Pending",
      submittedAt: new Date().toISOString(),
    };

    console.log(
      "Submitting public application:",
      applicationData
    );

    await addDoc(
      collection(
        db,
        "jobStudentApplications"
      ),
      applicationData
    );

    console.log(
      "Application submitted successfully"
    );

    setSubmitted(true);

  } catch (error) {
    console.error(
      "FULL FIREBASE ERROR:",
      error
    );

    alert(
      `Firebase Error:\n\n${
        error?.message ||
        JSON.stringify(error)
      }`
    );

  } finally {
    setSaving(false);
  }
};

  /* =========================================================
     SUCCESS
     ========================================================= */

  if (submitted) {
    return (
      <div className="public-job-registration-page">
        <div className="public-job-success">

          <div className="public-job-success-icon">
            ✓
          </div>

          <h1>
            Application Submitted
          </h1>

          <p>
            Your application has been submitted
            successfully.
          </p>

          <p>
            Please wait for the school to review
            your application.
          </p>

        </div>
      </div>
    );
  }

  /* =========================================================
     PAGE
     ========================================================= */

  return (
    <div className="public-job-registration-page">

      <div className="public-job-registration-container">

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="public-job-registration-header">

          {/* LOGO */}

          <div className="public-registration-logo">
            <img
              src="/logo.png"
              alt="KIBO Language School"
            />
          </div>

          {/* TITLE */}

          <div className="public-registration-header-content">

            <h1>
              Job Student Registration
            </h1>

            <p>
              Please fill in your information carefully.
            </p>

          </div>

        </div>

        <form onSubmit={handleSubmit}>

          {/* =================================================
              PROFILE PHOTO
          ================================================= */}

          <section className="public-job-section">

            <div className="public-job-section-title">
              Profile Photo
            </div>

            <div className="public-job-photo-upload">

              <div className="public-job-photo-preview">

                {form.profileImage ? (
                  <img
                    src={form.profileImage}
                    alt="Profile Preview"
                  />
                ) : (
                  <span>
                    No Photo
                  </span>
                )}

              </div>

              <div className="public-job-photo-content">

                <div className="public-job-photo-title">
                  Upload Profile Photo
                </div>

                <p>
                  JPG or PNG. Maximum file size 5MB.
                </p>

                <div className="public-job-photo-actions">

                  <label className="public-job-upload-button">

                    {form.profileImage
                      ? "Change Photo"
                      : "Choose Photo"}

                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      hidden
                    />

                  </label>

                  {form.profileImage &&
                    form.originalProfileImage && (
                      <button
                        type="button"
                        className="public-job-edit-photo-button"
                        onClick={handleEditImage}
                      >
                        Edit Photo
                      </button>
                    )}

                  {form.profileImage && (
                    <button
                      type="button"
                      className="public-job-remove-photo-button"
                      onClick={handleRemoveImage}
                    >
                      Remove Photo
                    </button>
                  )}

                </div>

              </div>

            </div>

          </section>

          {/* =================================================
              BASIC INFORMATION
          ================================================= */}

          <section className="public-job-section">

            <div className="public-job-section-title">
              Basic Information
            </div>

            <div className="public-job-form-grid">

              <div className="public-job-field">
                <label>
                  Name <span>*</span>
                </label>

                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="public-job-field">
                <label>
                  Furigana <span>*</span>
                </label>

                <input
                  name="furigana"
                  value={form.furigana}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="public-job-field">
                <label>
                  Nickname
                </label>

                <input
                  name="nickname"
                  value={form.nickname}
                  onChange={handleChange}
                />
              </div>

              <div className="public-job-field">

                <label>
                  Nationality <span>*</span>
                </label>

                <select
                  name="nationality"
                  value={form.nationality}
                  onChange={handleChange}
                  required
                >
                  <option value="">
                    Select Nationality
                  </option>

                  <option value="Myanmar">
                    Myanmar
                  </option>

                  <option value="Japan">
                    Japan
                  </option>

                  <option value="Thailand">
                    Thailand
                  </option>

                  <option value="China">
                    China
                  </option>

                  <option value="South Korea">
                    South Korea
                  </option>

                  <option value="Vietnam">
                    Vietnam
                  </option>

                  <option value="Philippines">
                    Philippines
                  </option>

                  <option value="Indonesia">
                    Indonesia
                  </option>

                  <option value="Nepal">
                    Nepal
                  </option>

                  <option value="India">
                    India
                  </option>

                  <option value="Bangladesh">
                    Bangladesh
                  </option>

                  <option value="Other">
                    Other
                  </option>

                </select>

              </div>

              <div className="public-job-field">

                <label>
                  Ethnicity
                </label>

                <input
                  name="ethnicity"
                  value={form.ethnicity}
                  onChange={handleChange}
                />

              </div>

              <div className="public-job-field">

                <label>
                  Birth Place
                </label>

                <input
                  name="birthPlace"
                  value={form.birthPlace}
                  onChange={handleChange}
                />

              </div>

              {/* GENDER */}

              <div className="public-job-field">

                <label>
                  Gender <span>*</span>
                </label>

                <select
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                  required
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

              {/* DATE OF BIRTH */}

              <div className="public-job-field">

                <label>
                  Date of Birth <span>*</span>
                </label>

                <input
                  type="date"
                  name="dateOfBirth"
                  value={form.dateOfBirth}
                  onChange={handleChange}
                  required
                />

              </div>

            </div>

          </section>

          {/* =================================================
              CONTACT INFORMATION
          ================================================= */}

          <section className="public-job-section">

            <div className="public-job-section-title">
              Contact Information
            </div>

            <div className="public-job-form-grid">

              <div className="public-job-field">

                <label>
                  Phone <span>*</span>
                </label>

                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  required
                />

              </div>

              <div className="public-job-field">

                <label>
                  Email
                </label>

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                />

              </div>

              <div className="public-job-field full">

                <label>
                  Address
                </label>

                <textarea
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  rows="3"
                />

              </div>

              <div className="public-job-field">

                <label>
                  Passport No.
                </label>

                <input
                  name="passportNo"
                  value={form.passportNo}
                  onChange={handleChange}
                />

              </div>

            </div>

          </section>

          {/* =================================================
              EDUCATION & JOB
          ================================================= */}

          <section className="public-job-section">

            <div className="public-job-section-title">
              Education & Job Information
            </div>

            <div className="public-job-form-grid">

              {/* JLPT */}

              <div className="public-job-field">

                <label>
                  JLPT Level <span>*</span>
                </label>

                <select
                  name="jlptLevel"
                  value={form.jlptLevel}
                  onChange={handleChange}
                  required
                >

                  <option value="">
                    Select JLPT Level
                  </option>

                  <option value="N5">
                    N5
                  </option>

                  <option value="N4">
                    N4
                  </option>

                  <option value="N3">
                    N3
                  </option>

                  <option value="N2">
                    N2
                  </option>

                  <option value="N1">
                    N1
                  </option>

                  <option value="None">
                    None
                  </option>

                </select>

              </div>

              {/* DESIRED JOB */}

              <div className="public-job-field">

                <label>
                  Desired Job <span>*</span>
                </label>

                <select
                  name="desiredJob"
                  value={form.desiredJob}
                  onChange={handleChange}
                  required
                >

                  <option value="">
                    Select Desired Job
                  </option>

                  <option value="Caregiver">
                    Caregiver / 介護
                  </option>

                  <option value="Restaurant">
                    Restaurant / 飲食
                  </option>

                  <option value="Factory">
                    manufacturing / 飲食料品製造
                  </option>

                  <option value="Hotel">
                    Hotel / ホテル
                  </option>

                  <option value="Construction">
                    Construction / 建設
                  </option>

                  <option value="Agriculture">
                    Agriculture / 農業
                  </option>

                  <option value="Cleaning">
                    Cleaning / 清掃
                  </option>

                  <option value="Other">
                    Other
                  </option>

                </select>

              </div>

              {/* FINAL EDUCATION */}

              <div className="public-job-field">

                <label>
                  Final Education <span>*</span>
                </label>

                <select
                  name="finalEducation"
                  value={form.finalEducation}
                  onChange={handleChange}
                  required
                >

                  <option value="">
                    Select Final Education
                  </option>

                  <option value="Middle School">
                    Middle School
                  </option>

                  <option value="High School">
                    High School
                  </option>

                  <option value="Vocational School">
                    Vocational School
                  </option>

                  <option value="College">
                    College
                  </option>

                  <option value="University">
                    University
                  </option>

                  <option value="Graduate School">
                    Graduate School
                  </option>

                </select>

              </div>

              {/* SKILLS */}

              <div className="public-job-field full">

                <label>
                  Skills
                </label>

                <textarea
                  name="skills"
                  value={form.skills}
                  onChange={handleChange}
                  rows="3"
                />

              </div>

            </div>

          </section>

          {/* =================================================
              PERSONAL INFORMATION
          ================================================= */}

          <section className="public-job-section">

            <div className="public-job-section-title">
              Personal Information
            </div>

            <div className="public-job-form-grid">

              {/* HEIGHT */}

              <div className="public-job-field">

                <label>
                  Height
                </label>

                <input
                  name="height"
                  value={form.height}
                  onChange={handleChange}
                  placeholder="cm"
                />

              </div>

              {/* WEIGHT */}

              <div className="public-job-field">

                <label>
                  Weight
                </label>

                <input
                  name="weight"
                  value={form.weight}
                  onChange={handleChange}
                  placeholder="kg"
                />

              </div>

              {/* VISION RIGHT */}

              <div className="public-job-field">

                <label>
                  Vision Right
                </label>

                <select
                  name="visionRight"
                  value={form.visionRight}
                  onChange={handleChange}
                >

                  <option value="">
                    Select Power
                  </option>

                  {VISION_POWERS.map((power) => (
                    <option
                      key={`right-${power}`}
                      value={power}
                    >
                      {power > 0
                        ? `+${power}`
                        : power}
                    </option>
                  ))}

                </select>

              </div>

              {/* VISION LEFT */}

              <div className="public-job-field">

                <label>
                  Vision Left
                </label>

                <select
                  name="visionLeft"
                  value={form.visionLeft}
                  onChange={handleChange}
                >

                  <option value="">
                    Select Power
                  </option>

                  {VISION_POWERS.map((power) => (
                    <option
                      key={`left-${power}`}
                      value={power}
                    >
                      {power > 0
                        ? `+${power}`
                        : power}
                    </option>
                  ))}

                </select>

              </div>

              {/* SMOKING */}

              <div className="public-job-field">

                <label>
                  Smoking
                </label>

                <select
                  name="smoking"
                  value={form.smoking}
                  onChange={handleChange}
                >

                  <option value="">
                    Select
                  </option>

                  <option value="No">
                    No
                  </option>

                  <option value="Yes">
                    Yes
                  </option>

                </select>

              </div>

              {/* DRINKING */}

              <div className="public-job-field">

                <label>
                  Drinking
                </label>

                <select
                  name="drinking"
                  value={form.drinking}
                  onChange={handleChange}
                >

                  <option value="">
                    Select
                  </option>

                  <option value="No">
                    No
                  </option>

                  <option value="Yes">
                    Yes
                  </option>

                </select>

              </div>

              {/* BLOOD TYPE */}

              <div className="public-job-field">

                <label>
                  Blood Type
                </label>

                <select
                  name="bloodType"
                  value={form.bloodType}
                  onChange={handleChange}
                >

                  <option value="">
                    Select Blood Type
                  </option>

                  <option value="A">
                    A
                  </option>

                  <option value="B">
                    B
                  </option>

                  <option value="AB">
                    AB
                  </option>

                  <option value="O">
                    O
                  </option>

                </select>

              </div>

              {/* RELIGION */}

              <div className="public-job-field">

                <label>
                  Religion
                </label>

                <select
                  name="religion"
                  value={form.religion}
                  onChange={handleChange}
                >

                  <option value="">
                    Select Religion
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

              {/* MARITAL STATUS */}

              <div className="public-job-field">

                <label>
                  Marital Status
                </label>

                <select
                  name="maritalStatus"
                  value={form.maritalStatus}
                  onChange={handleChange}
                >

                  <option value="">
                    Select Marital Status
                  </option>

                  <option value="Single">
                    Single
                  </option>

                  <option value="Married">
                    Married
                  </option>

                  <option value="Divorced">
                    Divorced
                  </option>

                  <option value="Widowed">
                    Widowed
                  </option>

                </select>

              </div>

              {/* VISITED JAPAN */}

              <div className="public-job-field">

                <label>
                  Visited Japan
                </label>

                <select
                  name="visitedJapan"
                  value={form.visitedJapan}
                  onChange={handleChange}
                >

                  <option value="">
                    Select
                  </option>

                  <option value="No">
                    No
                  </option>

                  <option value="Yes">
                    Yes
                  </option>

                </select>

              </div>

              {/* APPLICATION HISTORY */}

              <div className="public-job-field">

                <label>
                  Application History
                </label>

                <select
                  name="applicationHistory"
                  value={form.applicationHistory}
                  onChange={handleChange}
                >

                  <option value="">
                    Select
                  </option>

                  <option value="Yes">
                    Yes
                  </option>

                  <option value="No">
                    No
                  </option>

                </select>

              </div>

              {/* HOBBY */}

              <div className="public-job-field">

                <label>
                  Hobby
                </label>

                <input
                  name="hobby"
                  value={form.hobby}
                  onChange={handleChange}
                />

              </div>

              {/* DRIVING LICENSE */}

              <div className="public-job-field">

                <label>
                  Driving License
                </label>

                <select
                  name="drivingLicense"
                  value={form.drivingLicense}
                  onChange={handleChange}
                >

                  <option value="">
                    Select
                  </option>

                  <option value="あり">
                    あり
                  </option>

                  <option value="なし">
                    なし
                  </option>

                </select>

              </div>

              {/* PERSONALITY */}

              <div className="public-job-field full">

                <label>
                  Personality
                </label>

                <textarea
                  name="personality"
                  value={form.personality}
                  onChange={handleChange}
                  rows="3"
                />

              </div>

              {/* MOTIVATION */}

              <div className="public-job-field full">

                <label>
                  Motivation
                </label>

                <textarea
                  name="motivation"
                  value={form.motivation}
                  onChange={handleChange}
                  rows="4"
                />

              </div>

            </div>

          </section>

         
{/* =================================================
    EDUCATION HISTORY
================================================= */}

<section className="public-job-section">

  <div className="public-job-section-title">
    Education History
  </div>

  {form.education.map(
    (education, index) => (

      <div
        className="public-job-repeat-card"
        key={index}
      >

        <div className="public-job-repeat-header">

          <strong>
            Education {index + 1}
          </strong>

          <button
            type="button"
            className="public-job-remove-button"
            onClick={() =>
              removeEducation(index)
            }
          >
            Remove
          </button>

        </div>

        {/* =========================================
            SCHOOL INFORMATION
        ========================================= */}

        <div className="public-job-education-row">

          {/* SCHOOL NAME LABEL */}

          <div className="public-job-field education-school-name">

            <label>
              School Name
            </label>

          </div>

          {/* COUNTRY */}

          <div className="public-job-field">

            <label>
              国 / Country <span>*</span>
            </label>

            <select
              required
              value={education.country || ""}
              onChange={(e) =>
                updateEducation(
                  index,
                  "country",
                  e.target.value
                )
              }
            >

              <option value="">
                Select Country
              </option>

              <option value="Myanmar / ミャンマー">
                Myanmar / ミャンマー
              </option>

              <option value="Japan / 日本">
                Japan / 日本
              </option>

              <option value="Thailand / タイ">
                Thailand / タイ
              </option>

              <option value="China / 中国">
                China / 中国
              </option>

              <option value="South Korea / 韓国">
                South Korea / 韓国
              </option>

              <option value="Vietnam / ベトナム">
                Vietnam / ベトナム
              </option>

              <option value="Philippines / フィリピン">
                Philippines / フィリピン
              </option>

              <option value="Indonesia / インドネシア">
                Indonesia / インドネシア
              </option>

              <option value="Nepal / ネパール">
                Nepal / ネパール
              </option>

              <option value="India / インド">
                India / インド
              </option>

              <option value="Bangladesh / バングラデシュ">
                Bangladesh / バングラデシュ
              </option>

              <option value="Other">
                Other
              </option>

            </select>

          </div>

          {/* SCHOOL OWNERSHIP */}

          <div className="public-job-field">

            <label>
              学校区分 / School Ownership <span>*</span>
            </label>

            <select
              required
              value={education.schoolOwnership || ""}
              onChange={(e) =>
                updateEducation(
                  index,
                  "schoolOwnership",
                  e.target.value
                )
              }
            >

              <option value="">
                Select
              </option>

              <option value="Public / 公立">
                Public / 公立
              </option>

              <option value="Private / 私立">
                Private / 私立
              </option>

            </select>

          </div>

          {/* CITY / SCHOOL PLACE */}

          <div className="public-job-field">

            <label>
              City / School Place <span>*</span>
            </label>

            <input
              type="text"
              required
              value={education.city || ""}
              onChange={(e) =>
                updateEducation(
                  index,
                  "city",
                  e.target.value
                )
              }
              placeholder="City / Village / School Place"
            />

          </div>

          {/* EDUCATION LEVEL */}

          <div className="public-job-field">

            <label>
              Education Level of School <span>*</span>
            </label>

            <select
              required
              value={education.educationLevel || ""}
              onChange={(e) =>
                updateEducation(
                  index,
                  "educationLevel",
                  e.target.value
                )
              }
            >

              <option value="">
                Select School Level
              </option>

              <option value="小学校">
                Primary School / 小学校
              </option>

              <option value="中学校">
                Junior High School / 中学校
              </option>

              <option value="高等学校">
                High School / 高等学校
              </option>
              <option value="大学">
               University / 大学
               </option>

            </select>

          </div>

        </div>

        {/* =========================================
            EDUCATION PERIOD + STATUS
        ========================================= */}

        <div className="public-job-form-grid">

          {/* START YEAR */}

          <div className="public-job-field">

            <label>
              Start Year
            </label>

            <select
              value={education.startYear}
              onChange={(e) =>
                updateEducation(
                  index,
                  "startYear",
                  e.target.value
                )
              }
            >

              <option value="">
                Select Year
              </option>

              {YEARS.map((year) => (
                <option
                  key={year}
                  value={year}
                >
                  {year}
                </option>
              ))}

            </select>

          </div>

          {/* START MONTH */}

          <div className="public-job-field">

            <label>
              Start Month
            </label>

            <select
              value={education.startMonth}
              onChange={(e) =>
                updateEducation(
                  index,
                  "startMonth",
                  e.target.value
                )
              }
            >

              <option value="">
                Select Month
              </option>

              {MONTHS.map((month) => (
                <option
                  key={month}
                  value={month}
                >
                  {month}
                </option>
              ))}

            </select>

          </div>

          {/* END YEAR */}

          <div className="public-job-field">

            <label>
              End Year
            </label>

            <select
              value={education.endYear}
              onChange={(e) =>
                updateEducation(
                  index,
                  "endYear",
                  e.target.value
                )
              }
            >

              <option value="">
                Select Year
              </option>

              {YEARS.map((year) => (
                <option
                  key={year}
                  value={year}
                >
                  {year}
                </option>
              ))}

            </select>

          </div>

          {/* END MONTH */}

          <div className="public-job-field">

            <label>
              End Month
            </label>

            <select
              value={education.endMonth}
              onChange={(e) =>
                updateEducation(
                  index,
                  "endMonth",
                  e.target.value
                )
              }
            >

              <option value="">
                Select Month
              </option>

              {MONTHS.map((month) => (
                <option
                  key={month}
                  value={month}
                >
                  {month}
                </option>
              ))}

            </select>

          </div>

          {/* EDUCATION STATUS */}

          <div className="public-job-field">

            <label>
              Education Status
            </label>

            <select
              value={education.status}
              onChange={(e) =>
                updateEducation(
                  index,
                  "status",
                  e.target.value
                )
              }
            >

              <option value="">
                Select Status
              </option>

              <option value="Graduated / Completed">
                Graduated / 卒業
              </option>

              <option value="Dropped Out / Withdrawn">
                Withdraw / 中退
              </option>

              <option value="Currently Studying">
                Currently Studying / 在学中
              </option>

            </select>

          </div>

        </div>

      </div>

    )
  )}

  <button
    type="button"
    className="public-job-add-button"
    onClick={addEducation}
  >
    + Add Education
  </button>

</section>

          {/* =================================================
              WORK HISTORY
          ================================================= */}

          <section className="public-job-section">

            <div className="public-job-section-title">
              Work History
            </div>

            {form.workHistory.map(
              (work, index) => (

                <div
                  className="public-job-repeat-card"
                  key={index}
                >

                  <div className="public-job-repeat-header">

                    <strong>
                      Work Experience {index + 1}
                    </strong>

                    <button
                      type="button"
                      className="public-job-remove-button"
                      onClick={() =>
                        removeWork(index)
                      }
                    >
                      Remove
                    </button>

                  </div>

                  <div className="public-job-form-grid">

                    {/* COMPANY */}

                    <div className="public-job-field">

                      <label>
                        Company
                      </label>

                      <input
                        value={work.company}
                        onChange={(e) =>
                          updateWork(
                            index,
                            "company",
                            e.target.value
                          )
                        }
                      />

                    </div>

                    {/* POSITION */}

                    <div className="public-job-field">

                      <label>
                        Position
                      </label>

                      <input
                        value={work.position}
                        onChange={(e) =>
                          updateWork(
                            index,
                            "position",
                            e.target.value
                          )
                        }
                      />

                    </div>

                    {/* START YEAR */}

                    <div className="public-job-field">

                      <label>
                        Start Year
                      </label>

                      <select
                        value={work.startYear}
                        onChange={(e) =>
                          updateWork(
                            index,
                            "startYear",
                            e.target.value
                          )
                        }
                      >

                        <option value="">
                          Select Year
                        </option>

                        {YEARS.map((year) => (
                          <option
                            key={year}
                            value={year}
                          >
                            {year}
                          </option>
                        ))}

                      </select>

                    </div>

                    {/* START MONTH */}

                    <div className="public-job-field">

                      <label>
                        Start Month
                      </label>

                      <select
                        value={work.startMonth}
                        onChange={(e) =>
                          updateWork(
                            index,
                            "startMonth",
                            e.target.value
                          )
                        }
                      >

                        <option value="">
                          Select Month
                        </option>

                        {MONTHS.map((month) => (
                          <option
                            key={month}
                            value={month}
                          >
                            {month}
                          </option>
                        ))}

                      </select>

                    </div>

                    {/* END YEAR */}

                    <div className="public-job-field">

                      <label>
                        End Year
                      </label>

                      <select
                        value={work.endYear}
                        onChange={(e) =>
                          updateWork(
                            index,
                            "endYear",
                            e.target.value
                          )
                        }
                      >

                        <option value="">
                          Select Year
                        </option>

                        {YEARS.map((year) => (
                          <option
                            key={year}
                            value={year}
                          >
                            {year}
                          </option>
                        ))}

                      </select>

                    </div>

                    {/* END MONTH */}

                    <div className="public-job-field">

                      <label>
                        End Month
                      </label>

                      <select
                        value={work.endMonth}
                        onChange={(e) =>
                          updateWork(
                            index,
                            "endMonth",
                            e.target.value
                          )
                        }
                      >

                        <option value="">
                          Select Month
                        </option>

                        {MONTHS.map((month) => (
                          <option
                            key={month}
                            value={month}
                          >
                            {month}
                          </option>
                        ))}

                      </select>

                    </div>

                    {/* SALARY MMK */}

                    <div className="public-job-field">

                      <label>
                        Salary (MMK)
                      </label>

                      <input
                        type="number"
                        value={work.salaryMMK}
                        onChange={(e) =>
                          updateWork(
                            index,
                            "salaryMMK",
                            e.target.value
                          )
                        }
                      />

                    </div>

                    {/* SALARY JPY */}

                    <div className="public-job-field">

                      <label>
                        Salary (JPY)
                      </label>

                      <input
                        type="number"
                        value={work.salaryJPY}
                        onChange={(e) =>
                          updateWork(
                            index,
                            "salaryJPY",
                            e.target.value
                          )
                        }
                      />

                    </div>

                    {/* DESCRIPTION */}

                    <div className="public-job-field full">

                      <label>
                        Job Description
                      </label>

                      <textarea
                        value={work.description}
                        onChange={(e) =>
                          updateWork(
                            index,
                            "description",
                            e.target.value
                          )
                        }
                        rows="4"
                      />

                    </div>

                  </div>

                </div>

              )
            )}

            <button
              type="button"
              className="public-job-add-button"
              onClick={addWork}
            >
              + Add Work Experience
            </button>

          </section>

          {/* =================================================
              CERTIFICATES
          ================================================= */}

          <section className="public-job-section">

            <div className="public-job-section-title">
              Certificates / Qualifications
            </div>

            {form.certificates.map(
              (certificate, index) => (

                <div
                  className="public-job-repeat-card"
                  key={index}
                >

                  <div className="public-job-repeat-header">

                    <strong>
                      Certificate {index + 1}
                    </strong>

                    <button
                      type="button"
                      className="public-job-remove-button"
                      onClick={() =>
                        removeCertificate(index)
                      }
                    >
                      Remove
                    </button>

                  </div>

                  <div className="public-job-form-grid">

                    {/* CERTIFICATE NAME */}

                    <div className="public-job-field">

                      <label>
                        Certificate Name
                      </label>

                      <select
                        value={certificate.name}
                        onChange={(e) =>
                          updateCertificate(
                            index,
                            "name",
                            e.target.value
                          )
                        }
                      >

                        <option value="">
                          Select Certificate
                        </option>

                        <option value="日本語能力試験（JLPT）">
                          日本語能力試験（JLPT） / Japanese-Language Proficiency Test
                        </option>

                        <option value="国際交流基金日本語基礎テスト（JFT-Basic）">
                          国際交流基金日本語基礎テスト（JFT-Basic） / Japan Foundation Test for Basic Japanese
                        </option>

                        <option value="介護技能評価試験">
                          介護技能評価試験 / Long-Term Care Specified Skilled Worker Evaluation Test
                        </option>

                        <option value="介護日本語評価試験">
                          介護日本語評価試験 / Nursing Care Japanese Language Evaluation Test
                        </option>

                        <option value="農業技能測定試験">
                          農業技能測定試験 / Agriculture Skill Assessment Test
                        </option>

                        <option value="外食業特定技能1号技能測定試験">
                          外食業特定技能1号技能測定試験 / Food Service Industry Specified Skilled Worker (i) Test
                        </option>

                        <option value="飲食料品製造業特定技能1号技能測定試験">
                          飲食料品製造業特定技能1号技能測定試験 / Food and Beverage Manufacturing Industry Specified Skilled Worker (i) Test
                        </option>

                        <option value="建設分野特定技能1号評価試験">
                          建設分野特定技能1号評価試験 / Construction Field Specified Skilled Worker (i) Evaluation Test
                        </option>

                        <option value="宿泊分野特定技能1号評価試験">
                          宿泊分野特定技能1号評価試験 / Accommodation Field Specified Skilled Worker (i) Evaluation Test
                        </option>

                        <option value="自動車整備分野特定技能1号評価試験">
                          自動車整備分野特定技能1号評価試験 / Automobile Repair and Maintenance Field Specified Skilled Worker (i) Evaluation Test
                        </option>

                        <option value="Other">
                          Other
                        </option>

                      </select>

                    </div>

                    {/* YEAR */}

                    <div className="public-job-field">

                      <label>
                        Year
                      </label>

                      <select
                        value={certificate.year}
                        onChange={(e) =>
                          updateCertificate(
                            index,
                            "year",
                            e.target.value
                          )
                        }
                      >

                        <option value="">
                          Select Year
                        </option>

                        {YEARS.map((year) => (
                          <option
                            key={year}
                            value={year}
                          >
                            {year}
                          </option>
                        ))}

                      </select>

                    </div>

                    {/* MONTH */}

                    <div className="public-job-field">

                      <label>
                        Month
                      </label>

                      <select
                        value={certificate.month}
                        onChange={(e) =>
                          updateCertificate(
                            index,
                            "month",
                            e.target.value
                          )
                        }
                      >

                        <option value="">
                          Select Month
                        </option>

                        {MONTHS.map((month) => (
                          <option
                            key={month}
                            value={month}
                          >
                            {month}
                          </option>
                        ))}

                      </select>

                    </div>

                  </div>

                </div>

              )
            )}

            <button
              type="button"
              className="public-job-add-button"
              onClick={addCertificate}
            >
              + Add Certificate
            </button>

          </section>

          {/* =================================================
              FAMILY
          ================================================= */}

          <section className="public-job-section">

            <div className="public-job-section-title">
              Family Information
            </div>

            {form.family.map(
              (member, index) => (

                <div
                  className="public-job-repeat-card"
                  key={index}
                >

                  <div className="public-job-repeat-header">

                    <strong>
                      Family Member {index + 1}
                    </strong>

                    <button
                      type="button"
                      className="public-job-remove-button"
                      onClick={() =>
                        removeFamily(index)
                      }
                    >
                      Remove
                    </button>

                  </div>

                  <div className="public-job-form-grid">

                    {/* RELATION */}

                    <div className="public-job-field">

                      <label>
                        Relation
                      </label>

                      <select
                        value={member.relation}
                        onChange={(e) =>
                          updateFamily(
                            index,
                            "relation",
                            e.target.value
                          )
                        }
                      >

                        <option value="">
                          Select Relation
                        </option>

                        <option value="Father">
                          Father
                        </option>

                        <option value="Mother">
                          Mother
                        </option>

                        <option value="Brother">
                          Brother
                        </option>

                        <option value="Sister">
                          Sister
                        </option>

                        <option value="Grandfather">
                          Grandfather
                        </option>

                        <option value="Grandmother">
                          Grandmother
                        </option>

                        <option value="Husband">
                          Husband
                        </option>

                        <option value="Wife">
                          Wife
                        </option>

                        <option value="Son">
                          Son
                        </option>

                        <option value="Daughter">
                          Daughter
                        </option>

                        <option value="Other">
                          Other
                        </option>

                      </select>

                    </div>

                    {/* NAME */}

                    <div className="public-job-field">

                      <label>
                        Name
                      </label>

                      <input
                        value={member.name}
                        onChange={(e) =>
                          updateFamily(
                            index,
                            "name",
                            e.target.value
                          )
                        }
                      />

                    </div>

                    {/* AGE */}

                    <div className="public-job-field">

                      <label>
                        Age
                      </label>

                      <input
                        type="number"
                        value={member.age}
                        onChange={(e) =>
                          updateFamily(
                            index,
                            "age",
                            e.target.value
                          )
                        }
                      />

                    </div>

                    {/* JOB */}

                    <div className="public-job-field">

                      <label>
                        Job
                      </label>

                      <input
                        value={member.job}
                        onChange={(e) =>
                          updateFamily(
                            index,
                            "job",
                            e.target.value
                          )
                        }
                      />

                    </div>

                  </div>

                </div>

              )
            )}

            <button
              type="button"
              className="public-job-add-button"
              onClick={addFamily}
            >
              + Add Family Member
            </button>

          </section>

          {/* =================================================
              SUBMIT
          ================================================= */}

          <div className="public-job-submit-area">

            <button
              type="submit"
              className="public-job-submit-button"
              disabled={saving}
            >

              {saving
                ? "Saving..."
                : mode === "admin"
                  ? "Add Student"
                  : "Submit Application"}

            </button>

          </div>

        </form>

      </div>

      {/* =================================================
          CROP MODAL
      ================================================= */}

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

export default PublicJobStudentRegistration;