import { useState } from "react";
import CropModal from "../components/CropModal";
import "./PublicJobStudentRegistration.css";
import { auth } from "../firebase/firebase";
import { getToken } from "firebase/app-check";
import { appCheck } from "../firebase/firebase";

/* =========================================================
   BACKEND
   ========================================================= */

const BACKEND_URL =
  "https://japan-job-system-backend-production.up.railway.app";
  async function getAppCheckHeaders() {
  const result = await getToken(appCheck, false);

  return {
    "Content-Type": "application/json",
    "X-Firebase-AppCheck": result.token,
  };
}


async function getOtpHeaders(mode) {
  if (mode === "admin") {
    const currentUser = auth.currentUser;

    if (!currentUser) {
      throw new Error("Please login again.");
    }

    const idToken = await currentUser.getIdToken();

    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${idToken}`,
    };
  }

  return await getAppCheckHeaders();
}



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

  // Education Level of School
  educationLevel: "",

  // Detail 教育レベル
  educationCategory: "",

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
    // EMAIL OTP VERIFICATION
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [verificationToken, setVerificationToken] = useState("");
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);

  /* =========================================================
     BASIC CHANGE
     ========================================================= */

  
const handleSendOtp = async () => {
  if (!form.email.trim()) {
    alert("Please enter your email address.");
    return;
  }

  try {
    setSendingOtp(true);

    const headers = await getOtpHeaders(mode);
    const endpoint =
      mode === "admin"
        ? "/api/admin/email-otp/send"
        : "/api/public/email-otp/send";

    const response = await fetch(`${BACKEND_URL}${endpoint}`, {
      method: "POST",
      headers,
      body: JSON.stringify({ email: form.email.trim() }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to send OTP.");
    }

    setOtpSent(true);
    setOtpCode("");
    setVerificationToken("");

    alert("OTP has been sent to your email.");
  } catch (error) {
    alert(error.message || "Failed to send OTP.");
  } finally {
    setSendingOtp(false);
  }
};

const handleVerifyOtp = async () => {
  if (!otpCode.trim()) {
    alert("Please enter the OTP code.");
    return;
  }

  try {
    setVerifyingOtp(true);

    const headers = await getOtpHeaders(mode);
    const endpoint =
      mode === "admin"
        ? "/api/admin/email-otp/verify"
        : "/api/public/email-otp/verify";

    const response = await fetch(`${BACKEND_URL}${endpoint}`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        email: form.email.trim(),
        otp: otpCode.trim(),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "OTP verification failed.");
    }

    setVerificationToken(data.verificationToken);
    alert("Email verified successfully.");
  } catch (error) {
    alert(error.message || "OTP verification failed.");
  } finally {
    setVerifyingOtp(false);
  }
};

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Reset OTP verification when email changes
    if (name === "email") {
      setOtpSent(false);
      setOtpCode("");
      setVerificationToken("");
    }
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

    if (file.size > 10 * 1024 * 1024) {
  alert("Image size must be 10MB or less.");
  return;
}

    const reader = new FileReader();

    reader.onload = () => {
      const originalImage = reader.result;

      setForm((prev) => ({
        ...prev,
        originalProfileImage: originalImage,
        profileImage: "",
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
     SUPABASE PHOTO UPLOAD
     ========================================================= */

 
const uploadImageToBackend = async (dataUrl) => {
  if (!dataUrl) {
    return {
      url: "",
      cleanupToken: "",
    };
  }

  const blob = await fetch(dataUrl).then((res) =>
    res.blob()
  );

  const extension =
    blob.type === "image/png" ? "png" : "jpg";

  const file = new File(
    [blob],
    `student-photo-${Date.now()}.${extension}`,
    {
      type: blob.type || "image/jpeg",
    }
  );

  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch(
    `${BACKEND_URL}/api/upload`,
    {
      method: "POST",
      body: formData,
    }
  );

  const contentType =
    response.headers.get("content-type") || "";

  if (
    !response.ok ||
    !contentType.includes("application/json")
  ) {
    throw new Error(
      "Backend returned an invalid response."
    );
  }

  const result = await response.json();

  if (!result?.url || !result?.cleanupToken) {
    throw new Error(
      "Image URL or cleanup token was not returned."
    );
  }

  return {
    url: result.url,
    cleanupToken: result.cleanupToken,
  };
};


  /* =========================================================
     DELETE UPLOADED IMAGES
     ========================================================= */

 
const deleteImagesFromBackend = async (tokens = []) => {
  const validTokens = tokens.filter(
    (token) =>
      typeof token === "string" &&
      token.length > 0
  );

  if (!validTokens.length) return;

  try {
    const response = await fetch(
      `${BACKEND_URL}/api/cleanup-upload`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          tokens: validTokens,
        }),
      }
    );

    if (!response.ok) {
      const result = await response.json().catch(
        () => null
      );

      console.error(
        "Failed to clean up uploaded images:",
        result?.message || response.status
      );
    }
  } catch (error) {
    console.error(
      "Failed to clean up uploaded images:",
      error
    );
  }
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

    if (!verificationToken) {
      alert("Please verify your email before submitting.");
      return;
    }


    /* =====================================================
       EDUCATION HISTORY VALIDATION
       ===================================================== */

    const invalidEducation = form.education.some(
      (education) =>
        !education.country?.trim() ||
        !education.schoolOwnership?.trim() ||
        !education.city?.trim() ||
        !education.educationLevel?.trim() ||
        !education.educationCategory?.trim()
    );

    if (invalidEducation) {
      alert(
        "Please complete all required School Name information:\n\n" +
        "• Country\n" +
        "• School Ownership\n" +
        "• City / School Place\n" +
        "• Education Level of School\n" +
        "• 教育レベル"
      );

      return;
    }

    setSaving(true);

    /*
      Keep track of newly uploaded Supabase images.

      If something fails after upload, these URLs
      will be deleted so unnecessary images do not
      remain in Supabase.
    */
  
const newlyUploadedImages = [];

try {

  /* UPLOAD ORIGINAL + CROPPED PHOTO */

  let uploadedOriginalImage = "";
  let uploadedCroppedImage = "";

  if (form.originalProfileImage) {
    const originalResult =
      await uploadImageToBackend(
        form.originalProfileImage
      );

    uploadedOriginalImage = originalResult.url;

    newlyUploadedImages.push(
      originalResult.cleanupToken
    );
  }

  if (form.profileImage) {
    const croppedResult =
      await uploadImageToBackend(
        form.profileImage
      );

    uploadedCroppedImage = croppedResult.url;

    newlyUploadedImages.push(
      croppedResult.cleanupToken
    );
  }


      /* =====================================================
         FINAL APPLICATION DATA

         Firebase receives Supabase URLs,
         NOT base64/data URLs.
         ===================================================== */

     const applicationData = {
  ...form,

  profileImage:
    uploadedCroppedImage,

  originalProfileImage:
    uploadedOriginalImage,
};

      /* =====================================================
         ADMIN MODE
         /students/add
         → jobStudentApplications
         → Pending
         ===================================================== */

      if (mode === "admin") {
        console.log(
          "Submitting admin application to Pending:",
          applicationData
        );

     const currentUser = auth.currentUser;

if (!currentUser) {
  throw new Error("Please login again.");
}

const idToken = await currentUser.getIdToken();

const saveResponse = await fetch(
  `${BACKEND_URL}/api/admin/job-student-applications`,
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
  applicationData,
  verificationToken,
}),
  }
);

const saveResult = await saveResponse.json();

if (!saveResponse.ok || !saveResult.success) {
  throw new Error(
    saveResult.message || "Unable to save application."
  );
}

const applicationId = saveResult.applicationId;
const studentId = saveResult.studentId;

console.log("Generated KB Student ID:", studentId);

// Send registration notification
try {
  const headers = await getAppCheckHeaders();

  const response = await fetch(
    `${BACKEND_URL}/api/public/job-student-registration-notification`,
    {
      method: "POST",
      headers,
      body: JSON.stringify({
       applicationId: applicationId,
      }),
    }
  );

  if (!response.ok) {
    console.error(
      "Registration notification failed:",
      await response.text()
    );
  }
} catch (notificationError) {
  console.error(
    "Registration notification error:",
    notificationError
  );
}

        console.log(
          "Admin application saved to Pending successfully"
        );

        /*
          Firebase save succeeded.
          Keep the Supabase images.
        */
        newlyUploadedImages.length = 0;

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

      console.log(
        "Submitting public application:",
        applicationData
      );

   const headers = await getAppCheckHeaders();

const saveResponse = await fetch(
  `${BACKEND_URL}/api/public/job-student-applications`,
  {
    method: "POST",
    headers,
    body: JSON.stringify({
  applicationData,
  verificationToken,
}),
  }
);

const saveResult = await saveResponse.json();

if (!saveResponse.ok || !saveResult.success) {
  throw new Error(
    saveResult.message || "Unable to submit application."
  );
}

const applicationId = saveResult.applicationId;
const studentId = saveResult.studentId;

console.log("Generated KB Student ID:", studentId);

// Send registration notification
try {
  const headers = await getAppCheckHeaders();

  const response = await fetch(
    `${BACKEND_URL}/api/public/job-student-registration-notification`,
    {
      method: "POST",
      headers,
      body: JSON.stringify({
        applicationId: applicationId,
      }),
    }
  );

  if (!response.ok) {
    console.error(
      "Registration notification failed:",
      await response.text()
    );
  }
} catch (notificationError) {
  console.error(
    "Registration notification error:",
    notificationError
  );
}

      console.log(
        "Application submitted successfully"
      );

      /*
        Firebase save succeeded.
        Keep the Supabase images.
      */
      newlyUploadedImages.length = 0;

      setSubmitted(true);

    } catch (error) {
      console.error(
        "FULL FIREBASE / PHOTO ERROR:",
        error
      );

      /*
        If Firebase save or photo upload failed,
        remove any Supabase images that were just
        uploaded during this submission.
      */
      if (newlyUploadedImages.length > 0) {
        await deleteImagesFromBackend(
          newlyUploadedImages
        );
      }

      alert(
        `${
          error?.message ||
          "Something went wrong while submitting the application."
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
     EMAIL VERIFICATION PAGE
     ========================================================= */

  if (!verificationToken) {
    return (
      <div className="public-job-registration-page">
        <div className="public-job-registration-container">

          <div className="public-job-registration-header">
            <div className="public-registration-logo">
              <img src="/logo.png" alt="KIBO Language School" />
            </div>

            <div className="public-registration-header-content">
              <h1>Verify Your Email</h1>
              <p>Please verify your email before registration.</p>
            </div>
          </div>

          <div className="public-job-section">
            <div className="public-job-section-title">
              Email Verification
            </div>

            <div className="public-job-field">
              <label>Email <span>*</span></label>

              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Enter your email address"
                required
              />

              <button
                type="button"
                onClick={handleSendOtp}
                disabled={sendingOtp || !form.email.trim()}
              >
                {sendingOtp ? "Sending..." : otpSent ? "Resend OTP" : "Send OTP"}
              </button>
            </div>

            {otpSent && (
              <div className="public-job-field">
                <label>Enter OTP Code</label>

                <input
                  type="text"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="Enter 6-digit OTP"
                  maxLength={6}
                />

                <button
                  type="button"
                  onClick={handleVerifyOtp}
                  disabled={verifyingOtp || otpCode.trim().length !== 6}
                >
                  {verifyingOtp ? "Verifying..." : "Verify OTP"}
                </button>
              </div>
            )}
          </div>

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
            <div className="public-job-section-guidance">
  <p>Enter your personal information accurately as shown on your official documents.</p>
  <p>ကိုယ်ရေးအချက်အလက်များကို တရားဝင်စာရွက်စာတမ်းများတွင် ပါရှိသည့်အတိုင်း မှန်ကန်စွာ ဖြည့်သွင်းပါ။</p>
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

                <div className="public-job-photo-instructions">
  <p>
    <strong>Photo Requirements</strong>
  </p>

  <ul>
    <li>JPG or PNG image format only.</li>
    <li>Maximum file size: 10MB.</li>
    <li>Choose a clear, front-facing profile photo.</li>
    <li>Use Edit Photo to crop and adjust your image.</li>
    <li>Check the preview before submitting your application.</li>
  </ul>
</div>

                <div className="public-job-photo-actions">

                  <label className="public-job-upload-button">

                    {form.profileImage
                      ? "Change Photo"
                      : "Choose Photo"}

                    <input
  type="file"
  accept="image/jpeg,image/png"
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

  <div className="public-job-section-guidance">
    <p>
      Please provide accurate personal information. Make sure your details
      match your passport or official documents where applicable.
    </p>
    <p>
      ကိုယ်ရေးအချက်အလက်များကို မှန်ကန်စွာ ဖြည့်သွင်းပါ။ လိုအပ်သည့်နေရာများတွင်
      နိုင်ငံကူးလက်မှတ် သို့မဟုတ် တရားဝင်စာရွက်စာတမ်းများနှင့် ကိုက်ညီအောင်
      ရေးသားပါ။
    </p>
  </div>

  <div className="public-job-form-grid">

    {/* NAME */}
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

      <div className="public-job-field-hint">
        <span>
          Enter your full name as shown on your passport or official documents.
        </span>
        <span className="hint-mm">
          နိုင်ငံကူးလက်မှတ် သို့မဟုတ် တရားဝင်စာရွက်စာတမ်းတွင် ပါရှိသည့်အတိုင်း
          အမည်အပြည့်အစုံ ရေးပါ။
        </span>
      </div>

    </div>

    {/* FURIGANA */}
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

      <div className="public-job-field-hint">
        <span>
          Write the pronunciation of your name in Japanese Hiragana or Katakana.
        </span>
        <span className="hint-mm">
          မိမိအမည်၏ အသံထွက်ကို ဂျပန် Hiragana သို့မဟုတ် Katakana ဖြင့် ရေးပါ။
        </span>
      </div>

    </div>

    {/* NICKNAME */}
    <div className="public-job-field">

      <label>
        Nickname
      </label>

      <input
        name="nickname"
        value={form.nickname}
        onChange={handleChange}
      />

      <div className="public-job-field-hint">
        <span>
          Enter the name or nickname you usually use. This field is optional.
        </span>
        <span className="hint-mm">
          ပုံမှန်ခေါ်ဝေါ်အသုံးပြုသော အမည်ပြောင်ကို ရေးပါ။ မဖြည့်လည်း ရပါသည်။
        </span>
      </div>

    </div>

    {/* NATIONALITY */}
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

      <div className="public-job-field-hint">
        <span>
          Select the country of your citizenship.
        </span>
        <span className="hint-mm">
          မိမိနိုင်ငံသားဖြစ်သော နိုင်ငံကို ရွေးချယ်ပါ။
        </span>
      </div>

    </div>

    {/* ETHNICITY */}
    <div className="public-job-field">

      <label>
        Ethnicity
      </label>

      <input
        name="ethnicity"
        value={form.ethnicity}
        onChange={handleChange}
      />

      <div className="public-job-field-hint">
        <span>
          Enter your ethnic group. 
        </span>
        <span className="hint-mm">
          မိမိ၏ လူမျိုးစုကို ရေးပါ။ 
        </span>
      </div>

    </div>

    {/* BIRTH PLACE */}
    <div className="public-job-field">

      <label>
        Birth Place
      </label>

      <input
        name="birthPlace"
        value={form.birthPlace}
        onChange={handleChange}
      />

      <div className="public-job-field-hint">
        <span>
          Enter the city or town where you were born.
        </span>
        <span className="hint-mm">
          မိမိမွေးဖွားခဲ့သော မြို့ သို့မဟုတ် ဒေသအမည်ကို ရေးပါ။
        </span>
      </div>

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

      <div className="public-job-field-hint">
        <span>
          Select your gender.
        </span>
        <span className="hint-mm">
          မိမိ၏ ကျား/မ အမျိုးအစားကို ရွေးချယ်ပါ။
        </span>
      </div>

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

      <div className="public-job-field-hint">
        <span>
          Select your exact date of birth. Check that the day, month, and year are correct.
        </span>
        <span className="hint-mm">
          မိမိ၏ မွေးသက္ကရာဇ်အမှန်ကို ရွေးပါ။ နေ့၊ လ၊ နှစ် မှန်ကန်မှုရှိမရှိ
          သေချာစစ်ဆေးပါ။
        </span>
      </div>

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

  <div className="public-job-section-guidance">
    <p>
      Provide accurate and up-to-date contact information so the school can
      contact you regarding your application and job opportunities.
    </p>
    <p>
      လျှောက်လွှာနှင့် အလုပ်အကိုင်အခွင့်အလမ်းများအကြောင်း ကျောင်းဘက်မှ
      ဆက်သွယ်နိုင်ရန် လက်ရှိအသုံးပြုနေသော ဆက်သွယ်ရန်အချက်အလက်များကို
      မှန်ကန်စွာ ဖြည့်သွင်းပါ။
    </p>
  </div>

  <div className="public-job-form-grid">

    {/* PHONE */}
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

      <div className="public-job-field-hint">
        <span>
          Enter your active phone number.
        </span>
        <span className="hint-mm">
          လက်ရှိအသုံးပြုနေသော ဖုန်းနံပါတ်ကို ရေးပါ။
        </span>
      </div>

    </div>

   
    {/* EMAIL OTP VERIFICATION */}
    <div className="public-job-field">

      <label>
        Email <span>*</span>
      </label>

      <input
        type="email"
        name="email"
        value={form.email}
        onChange={handleChange}
        required
        readOnly={Boolean(verificationToken)}
      />

      <div className="public-job-field-hint">
        <span>
          Enter your active email address. An OTP will be sent to this email.
        </span>
        <span className="hint-mm">
          မိမိအသုံးပြုနေသော Email ကို ရေးပါ။ အတည်ပြုကုဒ် ပို့ပေးပါမည်။
        </span>
      </div>

      {!verificationToken && (
        <button
          type="button"
          onClick={handleSendOtp}
          disabled={sendingOtp || !form.email.trim()}
        >
          {sendingOtp ? "Sending..." : otpSent ? "Resend OTP" : "Send OTP"}
        </button>
      )}

      {otpSent && !verificationToken && (
        <div className="public-job-field">

          <label>
            Enter OTP Code <span>*</span>
          </label>

          <input
            type="text"
            value={otpCode}
            onChange={(e) => setOtpCode(e.target.value)}
            placeholder="Enter 6-digit OTP"
            maxLength={6}
          />

          <button
            type="button"
            onClick={handleVerifyOtp}
            disabled={verifyingOtp || otpCode.trim().length !== 6}
          >
            {verifyingOtp ? "Verifying..." : "Verify OTP"}
          </button>

        </div>
      )}

      {verificationToken && (
        <div className="public-job-field-hint">
          <span>✓ Email verified successfully.</span>
          <span className="hint-mm">
            Email အတည်ပြုပြီးပါပြီ။
          </span>
        </div>
      )}

    </div>

   

    {/* ADDRESS */}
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

      <div className="public-job-field-hint">
        <span>
          Enter your current residential address, including township, city,
          and region or state.
        </span>
        <span className="hint-mm">
          လက်ရှိနေထိုင်ရာ လိပ်စာကို မြို့နယ်၊ မြို့နှင့် တိုင်းဒေသကြီး သို့မဟုတ်
          ပြည်နယ်အမည်တို့ပါအောင် ရေးပါ။
        </span>
      </div>

    </div>

    {/* PASSPORT NUMBER */}
    <div className="public-job-field">

      <label>
        Passport No.
      </label>

      <input
        name="passportNo"
        value={form.passportNo}
        onChange={handleChange}
      />

      <div className="public-job-field-hint">
        <span>
          Enter your passport number exactly as printed on your passport.
          Do not confuse the letter O with the number 0.
        </span>
        <span className="hint-mm">
          နိုင်ငံကူးလက်မှတ်ပေါ်တွင် ဖော်ပြထားသော Passport နံပါတ်အတိုင်း
          အတိအကျ ရေးပါ။ အက္ခရာ O နှင့် ဂဏန်း 0 ကို မမှားစေပါနှင့်။
        </span>
      </div>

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

  <div className="public-job-section-guidance">
    <p>
      Enter your Japanese language level, skills, desired job,
      and highest education level.
    </p>
    <p>
      ဂျပန်စာအရည်အချင်း၊ ကျွမ်းကျင်မှု၊ လုပ်ကိုင်လိုသောအလုပ်နှင့်
      အမြင့်ဆုံးပညာအရည်အချင်းတို့ကို ဖြည့်ပါ။
    </p>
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

        <option value="N5">N5</option>
        <option value="N4">N4</option>
        <option value="N3">N3</option>
        <option value="N2">N2</option>
        <option value="N1">N1</option>
        <option value="None">None</option>
      </select>

      <small className="public-job-field-hint">
        Select your current Japanese language proficiency level.
        <span className="hint-mm">
          မိမိလက်ရှိ ဂျပန်စာအရည်အချင်းအဆင့်ကို ရွေးချယ်ပါ။
          JLPT မဖြေဆိုရသေးပါက None ကို ရွေးပါ။
        </span>
      </small>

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

        <option value="Industrial Product Manufacturing">
          Industrial Product Manufacturing / 製造分野特定技能
        </option>

        <option value="Other">
          Other
        </option>
      </select>

      <small className="public-job-field-hint">
        Select the type of job you want to work in Japan.
        <span className="hint-mm">
          ဂျပန်နိုင်ငံတွင် မိမိလုပ်ကိုင်လိုသော အလုပ်အမျိုးအစားကို ရွေးချယ်ပါ။
          မိမိလိုချင်သောအလုပ် မပါဝင်ပါက Other ကို ရွေးပါ။
        </span>
      </small>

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

      <small className="public-job-field-hint">
        Select your highest completed education level.
        <span className="hint-mm">
          မိမိအောင်မြင်ပြီးဆုံးထားသော အမြင့်ဆုံးပညာအရည်အချင်းကို ရွေးပါ။
        </span>
      </small>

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
        placeholder="Enter your skills, qualifications, or work-related abilities..."
      />

      <small className="public-job-field-hint">
        Describe your skills, qualifications, work experience, or special abilities.
        <span className="hint-mm">
          မိမိတတ်ကျွမ်းသော အတတ်ပညာများ၊ လက်မှတ်များ၊
          လုပ်ငန်းအတွေ့အကြုံများနှင့် အခြားကျွမ်းကျင်မှုများကို ရေးပါ။
          မရှိပါက အလွတ်ထားနိုင်ပါသည်။
        </span>
      </small>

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

  <div className="public-job-section-guidance">
    <p>
      Answer each question honestly. These details help us understand your personal background.
    </p>
    <p>
      မေးခွန်းတစ်ခုချင်းစီကို အမှန်အတိုင်း ဖြေဆိုပါ။
      ဤအချက်အလက်များသည် သင်၏ကိုယ်ရေးနောက်ခံကို သိရှိရန် အထောက်အကူပြုပါသည်။
    </p>
  </div>

  <div className="public-job-form-grid">

    {/* HEIGHT */}

    <div className="public-job-field">

      <label>Height</label>

      <input
        name="height"
        value={form.height}
        onChange={handleChange}
        placeholder="cm"
      />

      <small className="public-job-field-hint">
        Enter your height in centimeters (cm).
        <span className="hint-mm">
          မိမိ၏အရပ်အမြင့်ကို စင်တီမီတာ (cm) ဖြင့် ဖြည့်ပါ။
          ဥပမာ - 165 cm
        </span>
      </small>

    </div>

    {/* WEIGHT */}

    <div className="public-job-field">

      <label>Weight</label>

      <input
        name="weight"
        value={form.weight}
        onChange={handleChange}
        placeholder="kg"
      />

      <small className="public-job-field-hint">
        Enter your current weight in kilograms (kg).
        <span className="hint-mm">
          မိမိ၏လက်ရှိကိုယ်အလေးချိန်ကို ကီလိုဂရမ် (kg) ဖြင့် ဖြည့်ပါ။
          ဥပမာ - 55 kg
        </span>
      </small>

    </div>

    {/* VISION RIGHT */}

    <div className="public-job-field">

      <label>Vision Right</label>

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
            {power > 0 ? `+${power}` : power}
          </option>
        ))}
      </select>

      <small className="public-job-field-hint">
        Select the vision power of your right eye.
        <span className="hint-mm">
          ညာဘက်မျက်လုံး၏ မျက်စိပါဝါကို ရွေးချယ်ပါ။
          မျက်မှန်ပါဝါရှိပါက မျက်မှန်ဆိုင်မှ စစ်ဆေးထားသော ပါဝါကို ရွေးပါ။
        </span>
      </small>

    </div>

    {/* VISION LEFT */}

    <div className="public-job-field">

      <label>Vision Left</label>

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
            {power > 0 ? `+${power}` : power}
          </option>
        ))}
      </select>

      <small className="public-job-field-hint">
        Select the vision power of your left eye.
        <span className="hint-mm">
          ဘယ်ဘက်မျက်လုံး၏ မျက်စိပါဝါကို ရွေးချယ်ပါ။
          မသိပါက အလွတ်ထားနိုင်ပါသည်။
        </span>
      </small>

    </div>

    {/* SMOKING */}

    <div className="public-job-field">

      <label>Smoking</label>

      <select
        name="smoking"
        value={form.smoking}
        onChange={handleChange}
      >
        <option value="">Select</option>
        <option value="No">No</option>
        <option value="Yes">Yes</option>
      </select>

      <small className="public-job-field-hint">
        Do you currently smoke?
        <span className="hint-mm">
          လက်ရှိ ဆေးလိပ်သောက်ပါသလား။ သောက်ပါက Yes၊ မသောက်ပါက No ကို ရွေးပါ။
        </span>
      </small>

    </div>

    {/* DRINKING */}

    <div className="public-job-field">

      <label>Drinking</label>

      <select
        name="drinking"
        value={form.drinking}
        onChange={handleChange}
      >
        <option value="">Select</option>
        <option value="No">No</option>
        <option value="Yes">Yes</option>
      </select>

      <small className="public-job-field-hint">
        Do you drink alcoholic beverages?
        <span className="hint-mm">
          အရက်သောက်ပါသလား။ သောက်ပါက Yes၊ မသောက်ပါက No ကို ရွေးပါ။
        </span>
      </small>

    </div>

    {/* BLOOD TYPE */}

    <div className="public-job-field">

      <label>Blood Type</label>

      <select
        name="bloodType"
        value={form.bloodType}
        onChange={handleChange}
      >
        <option value="">
          Select Blood Type
        </option>

        <option value="A">A</option>
        <option value="B">B</option>
        <option value="AB">AB</option>
        <option value="O">O</option>
      </select>

      <small className="public-job-field-hint">
        Select your blood type if known.
        <span className="hint-mm">
          မိမိ၏သွေးအမျိုးအစားကို သိရှိပါက ရွေးချယ်ပါ။
          မသိပါက အလွတ်ထားနိုင်ပါသည်။
        </span>
      </small>

    </div>

    {/* RELIGION */}

    <div className="public-job-field">

      <label>Religion</label>

      <select
        name="religion"
        value={form.religion}
        onChange={handleChange}
      >
        <option value="">
          Select Religion
        </option>

        <option value="Buddhist">Buddhist</option>
        <option value="Christian">Christian</option>
        <option value="Muslim">Muslim</option>
        <option value="Hindu">Hindu</option>
        <option value="Other">Other</option>
      </select>

      <small className="public-job-field-hint">
        Select your religion.
        <span className="hint-mm">
          မိမိကိုးကွယ်သည့် ဘာသာတရားကို ရွေးချယ်ပါ။
        </span>
      </small>

    </div>

    {/* MARITAL STATUS */}

    <div className="public-job-field">

      <label>Marital Status</label>

      <select
        name="maritalStatus"
        value={form.maritalStatus}
        onChange={handleChange}
      >
        <option value="">
          Select Marital Status
        </option>

        <option value="Single">Single</option>
        <option value="Married">Married</option>
        <option value="Divorced">Divorced</option>
        <option value="Widowed">Widowed</option>
      </select>

      <small className="public-job-field-hint">
        Select your current marital status.
        <span className="hint-mm">
          မိမိ၏လက်ရှိ အိမ်ထောင်ရေးအခြေအနေကို ရွေးချယ်ပါ။
          Single = လူပျို/အပျို၊ Married = အိမ်ထောင်ရှိ၊
          Divorced = ကွာရှင်းပြီး၊ Widowed = မုဆိုးဖို/မုဆိုးမ။
        </span>
      </small>

    </div>

    {/* VISITED JAPAN */}

    <div className="public-job-field">

      <label>Visited Japan</label>

      <select
        name="visitedJapan"
        value={form.visitedJapan}
        onChange={handleChange}
      >
        <option value="">Select</option>
        <option value="No">No</option>
        <option value="Yes">Yes</option>
      </select>

      <small className="public-job-field-hint">
        Have you ever visited or stayed in Japan?
        <span className="hint-mm">
          ယခင်က ဂျပန်နိုင်ငံသို့ သွားရောက်ဖူးပါသလား။
          သွားဖူးပါက Yes၊ မသွားဖူးပါက No ကို ရွေးပါ။
        </span>
      </small>

    </div>

    {/* APPLICATION HISTORY */}

    <div className="public-job-field">

      <label>Application History</label>

      <select
        name="applicationHistory"
        value={form.applicationHistory}
        onChange={handleChange}
      >
        <option value="">Select</option>
        <option value="Yes">Yes</option>
        <option value="No">No</option>
      </select>

      <small className="public-job-field-hint">
        Have you previously applied for a job in Japan?
        <span className="hint-mm">
          ယခင်က ဂျပန်နိုင်ငံရှိ အလုပ်တစ်ခုခုသို့ လျှောက်ထားဖူးပါသလား။
          လျှောက်ထားဖူးပါက Yes၊ မလျှောက်ထားဖူးပါက No ကို ရွေးပါ။
        </span>
      </small>

    </div>

    {/* HOBBY */}

    <div className="public-job-field">

      <label>Hobby</label>

      <input
        name="hobby"
        value={form.hobby}
        onChange={handleChange}
        placeholder="Enter your hobbies"
      />

      <small className="public-job-field-hint">
        Write about your hobbies and activities you enjoy.
        <span className="hint-mm">
          မိမိဝါသနာပါသော အရာများနှင့် အားလပ်ချိန်တွင် လုပ်လေ့ရှိသော
          လှုပ်ရှားမှုများကို ရေးပါ။ ဥပမာ - Reading, Cooking, Sports။
        </span>
      </small>

    </div>

    {/* DRIVING LICENSE */}

    <div className="public-job-field">

      <label>Driving License</label>

      <select
        name="drivingLicense"
        value={form.drivingLicense}
        onChange={handleChange}
      >
        <option value="">Select</option>
        <option value="あり">あり</option>
        <option value="なし">なし</option>
      </select>

      <small className="public-job-field-hint">
        Do you have a valid driving license?
        <span className="hint-mm">
          ယာဉ်မောင်းလိုင်စင် ရှိပါသလား။
          あり = ရှိသည်၊ なし = မရှိပါ။
        </span>
      </small>

    </div>

    {/* PERSONALITY */}

    <div className="public-job-field full">

      <label>Personality</label>

      <textarea
        name="personality"
        value={form.personality}
        onChange={handleChange}
        rows="3"
        placeholder="Describe your personality and personal strengths..."
      />

      <small className="public-job-field-hint">
        Describe your personality, strengths, and positive qualities.
        <span className="hint-mm">
          မိမိ၏ကိုယ်ရည်ကိုယ်သွေးနှင့် ကောင်းမွန်သောအရည်အချင်းများကို ရေးပါ။
          ဥပမာ - Friendly, Patient, Hardworking, Responsible,
          Cooperative။
        </span>
      </small>

    </div>

    {/* MOTIVATION */}

    <div className="public-job-field full">

      <label>Motivation</label>

      <textarea
        name="motivation"
        value={form.motivation}
        onChange={handleChange}
        rows="4"
        placeholder="Why do you want to work in Japan? What are your goals?"
      />

      <small className="public-job-field-hint">
        Explain why you want to work in Japan and what you hope to achieve.
        <span className="hint-mm">
          ဂျပန်နိုင်ငံတွင် ဘာကြောင့်အလုပ်လုပ်လိုသည်၊
          မည်သည့်အရာများ သင်ယူလိုသည်နှင့် အနာဂတ်တွင်
          မည်သည့်ရည်မှန်းချက်များ ရှိသည်ကို ရေးသားပါ။
        </span>
      </small>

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

  <div className="public-job-section-guidance">
    <p>
      List all schools you have attended, starting with your earliest
      education. Provide accurate school details, attendance dates,
      and education status.
    </p>
    <p>
      မူလတန်းမှစ၍ တက်ရောက်ခဲ့သော ကျောင်းများအားလုံးကို အစဉ်လိုက်
      ဖြည့်ပါ။ ကျောင်းအမည်၊ နေရာ၊ တက်ရောက်ခဲ့သည့်ကာလနှင့်
      ပညာရေးအခြေအနေတို့ကို မှန်ကန်စွာ ဖြည့်ပါ။
    </p>
  </div>

  {form.education.map((education, index) => (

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
          onClick={() => removeEducation(index)}
        >
          Remove
        </button>

      </div>

      {/* SCHOOL INFORMATION */}

      <div className="public-job-education-row">

        {/* SCHOOL NAME */}

        <div className="public-job-field education-school-name">

          <label>
            School Name
          </label>

          <small className="public-job-field-hint">
            Enter the official name of your school.
            <span className="hint-mm">
              မိမိတက်ရောက်ခဲ့သော ကျောင်း၏အမည်ကို တရားဝင်အမည်အတိုင်း ဖြည့်ပါ။
            </span>
          </small>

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
              updateEducation(index, "country", e.target.value)
            }
          >

            <option value="">Select Country</option>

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

          <small className="public-job-field-hint">
            Select the country where your school is located.
            <span className="hint-mm">
              မိမိတက်ရောက်ခဲ့သော ကျောင်းတည်ရှိရာ နိုင်ငံကို ရွေးပါ။
            </span>
          </small>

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
              updateEducation(index, "schoolOwnership", e.target.value)
            }
          >

            <option value="">Select</option>

            <option value="Public / 公立">
              Public / 公立
            </option>

            <option value="Private / 私立">
              Private / 私立
            </option>

          </select>

          <small className="public-job-field-hint">
            Select whether the school is public or private.
            <span className="hint-mm">
              အစိုးရကျောင်းလား၊ ပုဂ္ဂလိကကျောင်းလား ရွေးချယ်ပါ။
              Public = အစိုးရ၊ Private = ပုဂ္ဂလိက။
            </span>
          </small>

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
              updateEducation(index, "city", e.target.value)
            }
            placeholder="City / Village / School Place"
          />

          <small className="public-job-field-hint">
            Enter the city, township, or village where the school is located.
            <span className="hint-mm">
              ကျောင်းတည်ရှိရာ မြို့၊ မြို့နယ် သို့မဟုတ် ကျေးရွာအမည်ကို ဖြည့်ပါ။
            </span>
          </small>

        </div>

        {/* EDUCATION LEVEL OF SCHOOL */}

        <div className="public-job-field">

          <label>
            Education Level of School <span>*</span>
          </label>

          <select
            required
            value={education.educationLevel || ""}
            onChange={(e) =>
              updateEducation(index, "educationLevel", e.target.value)
            }
          >

            <option value="">Select School Level</option>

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

          <small className="public-job-field-hint">
            Select the education level of the school you attended.
            <span className="hint-mm">
              မိမိတက်ရောက်ခဲ့သော ကျောင်း၏ ပညာရေးအဆင့်ကို ရွေးပါ။
              ဥပမာ - မူလတန်း၊ အလယ်တန်း၊ အထက်တန်း၊ တက္ကသိုလ်။
            </span>
          </small>

        </div>

      </div>

      {/* EDUCATION PERIOD + STATUS + CATEGORY */}

      <div className="public-job-form-grid">

        {/* START YEAR */}

        <div className="public-job-field">

          <label>Start Year</label>

          <select
            value={education.startYear}
            onChange={(e) =>
              updateEducation(index, "startYear", e.target.value)
            }
          >

            <option value="">Select Year</option>

            {YEARS.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}

          </select>

          <small className="public-job-field-hint">
            Select the year you started attending this school.
            <span className="hint-mm">
              ထိုကျောင်းကို စတင်တက်ရောက်ခဲ့သည့် ခုနှစ်ကို ရွေးပါ။
            </span>
          </small>

        </div>

        {/* START MONTH */}

        <div className="public-job-field">

          <label>Start Month</label>

          <select
            value={education.startMonth}
            onChange={(e) =>
              updateEducation(index, "startMonth", e.target.value)
            }
          >

            <option value="">Select Month</option>

            {MONTHS.map((month) => (
              <option key={month} value={month}>
                {month}
              </option>
            ))}

          </select>

          <small className="public-job-field-hint">
            Select the month you started attending.
            <span className="hint-mm">
              စတင်တက်ရောက်ခဲ့သည့် လကို ရွေးပါ။
            </span>
          </small>

        </div>

        {/* END YEAR */}

        <div className="public-job-field">

          <label>End Year</label>

          <select
            value={education.endYear}
            onChange={(e) =>
              updateEducation(index, "endYear", e.target.value)
            }
          >

            <option value="">Select Year</option>

            {YEARS.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}

          </select>

          <small className="public-job-field-hint">
            Select the year you finished or left the school.
            <span className="hint-mm">
              ကျောင်းပြီးဆုံးခဲ့သည့် သို့မဟုတ် ကျောင်းထွက်ခဲ့သည့် ခုနှစ်ကို ရွေးပါ။
            </span>
          </small>

        </div>

        {/* END MONTH */}

        <div className="public-job-field">

          <label>End Month</label>

          <select
            value={education.endMonth}
            onChange={(e) =>
              updateEducation(index, "endMonth", e.target.value)
            }
          >

            <option value="">Select Month</option>

            {MONTHS.map((month) => (
              <option key={month} value={month}>
                {month}
              </option>
            ))}

          </select>

          <small className="public-job-field-hint">
            Select the month you finished or left the school.
            <span className="hint-mm">
              ကျောင်းပြီးဆုံးခဲ့သည့် သို့မဟုတ် ကျောင်းထွက်ခဲ့သည့် လကို ရွေးပါ။
            </span>
          </small>

        </div>

        {/* EDUCATION STATUS */}

        <div className="public-job-field">

          <label>Education Status</label>

          <select
            value={education.status}
            onChange={(e) =>
              updateEducation(index, "status", e.target.value)
            }
          >

            <option value="">Select Status</option>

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

          <small className="public-job-field-hint">
            Select your current or final status at this school.
            <span className="hint-mm">
              ထိုကျောင်းတွင် မိမိ၏ပညာရေးအခြေအနေကို ရွေးပါ။
              Graduated = ဘွဲ့/အတန်းပြီးဆုံး၊ Withdraw = ကျောင်းထွက်၊
              Currently Studying = လက်ရှိတက်ရောက်နေဆဲ။
            </span>
          </small>

        </div>

        {/* EDUCATION CATEGORY */}

        <div className="public-job-field">

          <label>
            教育レベル <span>*</span>
          </label>

          <select
            required
            value={education.educationCategory || ""}
            onChange={(e) =>
              updateEducation(index, "educationCategory", e.target.value)
            }
          >

            <option value="">Select Education Level</option>

            <option value="初等教育">
              初等教育
            </option>

            <option value="中等教育">
              中等教育
            </option>

            <option value="高等学校教育">
              高等学校教育
            </option>

            <option value="高等教育">
              高等教育
            </option>

          </select>

          <small className="public-job-field-hint">
            Select the education category that applies to this school.
            <span className="hint-mm">
              ဤကျောင်း၏ ပညာရေးအမျိုးအစားကို ရွေးချယ်ပါ။
              初等教育 = မူလတန်းပညာရေး၊ 中等教育 = အလယ်တန်းပညာရေး၊
              高等学校教育 = အထက်တန်းပညာရေး၊ 高等教育 = အဆင့်မြင့်ပညာရေး။
            </span>
          </small>

        </div>

      </div>

    </div>

  ))}

  <button
    type="button"
    className="public-job-add-button"
    onClick={addEducation}
  >
    + Add Education
  </button>

  <small className="public-job-field-hint">
    Click to add another school if you have attended multiple schools.
    <span className="hint-mm">
      ကျောင်းတစ်ကျောင်းထက်ပို၍ တက်ရောက်ခဲ့ပါက
      Add Education ကိုနှိပ်ပြီး ကျောင်းအချက်အလက် ထပ်ထည့်နိုင်ပါသည်။
      မလိုအပ်သော ကျောင်းအချက်အလက်ကို Remove ဖြင့် ဖယ်ရှားနိုင်ပါသည်။
    </span>
  </small>

</section>


         
{/* =================================================
    WORK HISTORY
================================================= */}

<section className="public-job-section">

  <div className="public-job-section-title">
    Work History
  </div>

  <div className="public-job-section-guidance">
    <p>
      List your previous jobs, positions, employment periods,
      salaries, and main responsibilities.
    </p>
    <p>
      ယခင်လုပ်ကိုင်ခဲ့သော အလုပ်များ၊ ရာထူး၊ အလုပ်လုပ်ခဲ့သည့်ကာလ၊
      လစာနှင့် အဓိကတာဝန်များကို ဖော်ပြပါ။
      အလုပ်အတွေ့အကြုံမရှိပါက ဤအပိုင်းကို အလွတ်ထားနိုင်ပါသည်။
    </p>
  </div>

  {form.workHistory.map((work, index) => (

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
          onClick={() => removeWork(index)}
        >
          Remove
        </button>

      </div>

      <div className="public-job-form-grid">

        {/* COMPANY */}

        <div className="public-job-field">

          <label>Company</label>

          <input
            value={work.company}
            onChange={(e) =>
              updateWork(index, "company", e.target.value)
            }
            placeholder="Enter company or workplace name"
          />

          <small className="public-job-field-hint">
            Enter the name of the company or workplace where you worked.
            <span className="hint-mm">
              မိမိအလုပ်လုပ်ခဲ့သော ကုမ္ပဏီ၊ ဆိုင်၊ စက်ရုံ သို့မဟုတ်
              လုပ်ငန်းအမည်ကို ဖြည့်ပါ။
            </span>
          </small>

        </div>

        {/* POSITION */}

        <div className="public-job-field">

          <label>Position</label>

          <input
            value={work.position}
            onChange={(e) =>
              updateWork(index, "position", e.target.value)
            }
            placeholder="Enter your job title"
          />

          <small className="public-job-field-hint">
            Enter your job title or position.
            <span className="hint-mm">
              မိမိလုပ်ကိုင်ခဲ့သော ရာထူး သို့မဟုတ် အလုပ်အမည်ကို ဖြည့်ပါ။
              ဥပမာ - Supervisor, Sales Staff, Factory Worker။
            </span>
          </small>

        </div>

        {/* START YEAR */}

        <div className="public-job-field">

          <label>Start Year</label>

          <select
            value={work.startYear}
            onChange={(e) =>
              updateWork(index, "startYear", e.target.value)
            }
          >

            <option value="">Select Year</option>

            {YEARS.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}

          </select>

          <small className="public-job-field-hint">
            Select the year you started working.
            <span className="hint-mm">
              အလုပ်စတင်ဝင်ရောက်ခဲ့သည့် ခုနှစ်ကို ရွေးပါ။
            </span>
          </small>

        </div>

        {/* START MONTH */}

        <div className="public-job-field">

          <label>Start Month</label>

          <select
            value={work.startMonth}
            onChange={(e) =>
              updateWork(index, "startMonth", e.target.value)
            }
          >

            <option value="">Select Month</option>

            {MONTHS.map((month) => (
              <option key={month} value={month}>
                {month}
              </option>
            ))}

          </select>

          <small className="public-job-field-hint">
            Select the month you started working.
            <span className="hint-mm">
              အလုပ်စတင်ခဲ့သည့် လကို ရွေးပါ။
            </span>
          </small>

        </div>

        {/* END YEAR */}

        <div className="public-job-field">

          <label>End Year</label>

          <select
            value={work.endYear}
            onChange={(e) =>
              updateWork(index, "endYear", e.target.value)
            }
          >

            <option value="">Select Year</option>

            {YEARS.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}

          </select>

          <small className="public-job-field-hint">
            Select the year you stopped working.
            <span className="hint-mm">
              အလုပ်မှထွက်ခဲ့သည့် သို့မဟုတ် အလုပ်ပြီးဆုံးခဲ့သည့် ခုနှစ်ကို ရွေးပါ။
              လက်ရှိလုပ်ကိုင်နေဆဲဖြစ်ပါက အလွတ်ထားနိုင်ပါသည်။
            </span>
          </small>

        </div>

        {/* END MONTH */}

        <div className="public-job-field">

          <label>End Month</label>

          <select
            value={work.endMonth}
            onChange={(e) =>
              updateWork(index, "endMonth", e.target.value)
            }
          >

            <option value="">Select Month</option>

            {MONTHS.map((month) => (
              <option key={month} value={month}>
                {month}
              </option>
            ))}

          </select>

          <small className="public-job-field-hint">
            Select the month you stopped working.
            <span className="hint-mm">
              အလုပ်မှထွက်ခဲ့သည့် သို့မဟုတ် အလုပ်ပြီးဆုံးခဲ့သည့် လကို ရွေးပါ။
              လက်ရှိလုပ်ကိုင်နေဆဲဖြစ်ပါက အလွတ်ထားနိုင်ပါသည်။
            </span>
          </small>

        </div>

        {/* SALARY MMK */}

        <div className="public-job-field">

          <label>Salary (MMK)</label>

          <input
            type="number"
            value={work.salaryMMK}
            onChange={(e) =>
              updateWork(index, "salaryMMK", e.target.value)
            }
            placeholder="Enter salary in MMK"
          />

          <small className="public-job-field-hint">
            Enter your monthly salary in Myanmar Kyat (MMK).
            <span className="hint-mm">
              မြန်မာကျပ်ငွေဖြင့် လစဉ်ရရှိသော လစာကို ဖြည့်ပါ။
              ဥပမာ - 300000။
            </span>
          </small>

        </div>

        {/* SALARY JPY */}

        <div className="public-job-field">

          <label>Salary (JPY)</label>

          <input
            type="number"
            value={work.salaryJPY}
            onChange={(e) =>
              updateWork(index, "salaryJPY", e.target.value)
            }
            placeholder="Enter salary in JPY"
          />

          <small className="public-job-field-hint">
            If applicable, enter your monthly salary in Japanese Yen (JPY).
            <span className="hint-mm">
              ဂျပန်ယန်းဖြင့် လစဉ်ရရှိသော လစာရှိပါက ဖြည့်ပါ။
              ဥပမာ - 180000။
            </span>
          </small>

        </div>

        {/* DESCRIPTION */}

        <div className="public-job-field full">

          <label>Job Description</label>

          <textarea
            value={work.description}
            onChange={(e) =>
              updateWork(index, "description", e.target.value)
            }
            rows="4"
            placeholder="Describe your main duties and responsibilities..."
          />

          <small className="public-job-field-hint">
            Describe your daily duties, responsibilities,
            and tasks you performed at work.
            <span className="hint-mm">
              မိမိလုပ်ကိုင်ခဲ့သော နေ့စဉ်လုပ်ငန်းတာဝန်များ၊
              အဓိကတာဝန်ယူရသည့်အလုပ်များနှင့် လုပ်ငန်းဆောင်ရွက်ပုံများကို ရေးပါ။
              ဥပမာ - Customer service, Product sales, Machine operation,
              Team supervision။
            </span>
          </small>

        </div>

      </div>

    </div>

  ))}

  <button
    type="button"
    className="public-job-add-button"
    onClick={addWork}
  >
    + Add Work Experience
  </button>

  <small className="public-job-field-hint">
    Click to add another previous job or work experience.
    <span className="hint-mm">
      ယခင်လုပ်ကိုင်ခဲ့သော အလုပ်တစ်ခုထက်ပိုပါက
      Add Work Experience ကိုနှိပ်ပြီး ထပ်မံဖြည့်နိုင်ပါသည်။
      မလိုအပ်သော အလုပ်အတွေ့အကြုံကို Remove ဖြင့် ဖယ်ရှားနိုင်ပါသည်။
    </span>
  </small>

</section>


         
{/* =================================================
    CERTIFICATES
================================================= */}

<section className="public-job-section">

  <div className="public-job-section-title">
    Certificates / Qualifications
  </div>

  <div className="public-job-section-guidance">
    <p>Include certificates and qualifications you have actually obtained.</p>
    <p>အမှန်တကယ် ရရှိထားသော လက်မှတ်များနှင့် အရည်အချင်းဆိုင်ရာ အထောက်အထားများကိုသာ ဖော်ပြပါ။</p>
  </div>

  {form.certificates.map((certificate, index) => (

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
          onClick={() => removeCertificate(index)}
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

          <span className="public-job-field-hint">
            Select the name of the certificate or examination you have passed.
            <span className="hint-mm">
              အောင်မြင်ထားသော စာမေးပွဲ သို့မဟုတ် လက်မှတ်အမည်ကို ရွေးချယ်ပါ။
            </span>
          </span>

          <select
            value={certificate.name}
            onChange={(e) =>
              updateCertificate(index, "name", e.target.value)
            }
          >

            <option value="">
              Select Certificate
            </option>

            <option value="日本語能力試験（JLPT）">
              日本語能力試験（JLPT） / Japanese-Language Proficiency Test
            </option>

            <option value="日本語能力試験（NAT-TEST）">
              日本語NAT-TEST / The Japanese Language NAT-TEST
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
              宿泊分野特定技能1号評価試験 / Accommodation Field Specified Skilled Worker (i) Test
            </option>

            <option value="自動車整備分野特定技能1号技能測定試験">
              自動車整備分野特定技能1号技能測定試験 / Automobile Repair and Maintenance Field Specified Skilled Worker (i) Test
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

          <span className="public-job-field-hint">
            Select the year you obtained the certificate.
            <span className="hint-mm">
              လက်မှတ်ရရှိခဲ့သော ခုနှစ်ကို ရွေးချယ်ပါ။
            </span>
          </span>

          <select
            value={certificate.year}
            onChange={(e) =>
              updateCertificate(index, "year", e.target.value)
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

          <span className="public-job-field-hint">
            Select the month you obtained the certificate.
            <span className="hint-mm">
              လက်မှတ်ရရှိခဲ့သော လကို ရွေးချယ်ပါ။
            </span>
          </span>

          <select
            value={certificate.month}
            onChange={(e) =>
              updateCertificate(index, "month", e.target.value)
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

  ))}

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

  <div className="public-job-section-guidance">
    <p>Provide the requested information about your family members accurately.</p>
    <p>မိသားစုဝင်များနှင့် ပတ်သက်၍ မေးမြန်းထားသော အချက်အလက်များကို မှန်ကန်စွာ ဖြည့်ပါ။</p>
  </div>

  {form.family.map((member, index) => (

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
          onClick={() => removeFamily(index)}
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

          <span className="public-job-field-hint">
            Select your relationship with this family member.
            <span className="hint-mm">
              မိသားစုဝင်နှင့် သင့်တော်သော ဆွေမျိုးတော်စပ်ပုံကို ရွေးချယ်ပါ။
            </span>
          </span>

          <select
            value={member.relation}
            onChange={(e) =>
              updateFamily(index, "relation", e.target.value)
            }
          >

            <option value="">
              続柄を選択 / Select Relation
            </option>

            <option value="Father">
              父 / Father
            </option>

            <option value="Mother">
              母 / Mother
            </option>

            <option value="Older Brother">
              兄 / Older Brother
            </option>

            <option value="Younger Brother">
              弟 / Younger Brother
            </option>

            <option value="Older Sister">
              姉 / Older Sister
            </option>

            <option value="Younger Sister">
              妹 / Younger Sister
            </option>

            <option value="Grandfather">
              祖父 / Grandfather
            </option>

            <option value="Grandmother">
              祖母 / Grandmother
            </option>

            <option value="Husband">
              夫 / Husband
            </option>

            <option value="Wife">
              妻 / Wife
            </option>

            <option value="Son">
              息子 / Son
            </option>

            <option value="Daughter">
              娘 / Daughter
            </option>

            <option value="Other">
              その他 / Other
            </option>

          </select>

        </div>

        {/* NAME */}

        <div className="public-job-field">

          <label>
            Name
          </label>

          <span className="public-job-field-hint">
            Enter the full name of your family member.
            <span className="hint-mm">
              မိသားစုဝင်၏ အမည်အပြည့်အစုံကို ရေးပါ။
            </span>
          </span>

          <input
            value={member.name}
            onChange={(e) =>
              updateFamily(index, "name", e.target.value)
            }
          />

        </div>

        {/* AGE */}

        <div className="public-job-field">

          <label>
            Age
          </label>

          <span className="public-job-field-hint">
            Enter the current age of your family member.
            <span className="hint-mm">
              မိသားစုဝင်၏ လက်ရှိအသက်ကို ရေးပါ။
            </span>
          </span>

          <input
            type="number"
            value={member.age}
            onChange={(e) =>
              updateFamily(index, "age", e.target.value)
            }
          />

        </div>

        {/* JOB */}

        <div className="public-job-field">

          <label>
            Job
          </label>

          <span className="public-job-field-hint">
            Enter your family member's current occupation or job.
            <span className="hint-mm">
              မိသားစုဝင်၏ လက်ရှိအလုပ်အကိုင်ကို ရေးပါ။
            </span>
          </span>

          <input
            value={member.job}
            onChange={(e) =>
              updateFamily(index, "job", e.target.value)
            }
          />

        </div>

      </div>

    </div>

  ))}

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

