import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ReactCrop from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import "./Students.css";
import { FaEye, FaPen, FaTrash, FaUserPlus } from "react-icons/fa";


function Students() {
  const navigate = useNavigate();
  const location = useLocation();

  // =========================================================
  // YEAR / MONTH
  // =========================================================

  const currentYear = new Date().getFullYear();

  const years = Array.from(
    { length: currentYear - 1950 + 1 },
    (_, i) => currentYear - i
  );

  const months = Array.from(
    { length: 12 },
    (_, i) => String(i + 1).padStart(2, "0")
  );

  const visionPowers = Array.from(
    { length: 161 },
    (_, i) => (i * 0.25 - 20).toFixed(2)
  );

  // =========================================================
  // STUDENTS
  // =========================================================

  const [search, setSearch] = useState("");
  const [filterLevel, setFilterLevel] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [filterReligion, setFilterReligion] = useState("All");
  const [filterApplicationHistory, setFilterApplicationHistory] = useState("All");

  const [students, setStudents] = useState(() => {
    const savedStudents = localStorage.getItem("students");

    return savedStudents
      ? JSON.parse(savedStudents)
      : [
          {
            id: "001",
            profileImage: "",

            name: "Aung Aung",
            furigana: "",
            nickname: "",

            birthday: "2005-01-01",
            dateOfBirth: "2005-01-01",

            gender: "Male",
            nationality: "Myanmar",
            ethnicity: "",
            birthPlace: "",

            address: "",
            phone: "",
            email: "",
            passportNo: "",

            jlptLevel: "N3",
            skills: "",
            desiredJob: "Restaurant",

            finalEducation: "",
            highestEducation: "",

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

            education: [
              {
                schoolName: "",
                department: "",
                startYear: "",
                startMonth: "",
                endYear: "",
                endMonth: "",
              },
            ],

            workHistory: [
              {
                startYear: "",
                startMonth: "",
                endYear: "",
                endMonth: "",
                company: "",
                position: "",
                salaryMMK: "",
                salaryJPY: "",
                description: "",
              },
            ],

            certificates: [
              {
                name: "",
                year: "",
              },
            ],

            family: [],

            motivation: "",

            status: "Active",

            createdDate: new Date().toISOString(),
          },
        ];
  });

  // =========================================================
  // BASIC FORM STATES
  // =========================================================

  const [editId, setEditId] = useState(null);

  const [profileImage, setProfileImage] = useState("");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [level, setLevel] = useState("");

  const [gender, setGender] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");

  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [passportNo, setPassportNo] = useState("");

  const [skills, setSkills] = useState("");
  const [desiredJob, setDesiredJob] = useState("");

  const [furigana, setFurigana] = useState("");
  const [nationality, setNationality] = useState("");

  const [motivation, setMotivation] = useState("");
  const [finalEducation, setFinalEducation] = useState("");

  const [nickname, setNickname] = useState("");
  const [ethnicity, setEthnicity] = useState("");
  const [birthPlace, setBirthPlace] = useState("");

  const [visionRight, setVisionRight] = useState("");
  const [visionLeft, setVisionLeft] = useState("");

  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");

  const [highestEducation, setHighestEducation] = useState("");

  const [smoking, setSmoking] = useState("");
  const [drinking, setDrinking] = useState("");

  const [bloodType, setBloodType] = useState("");
  const [religion, setReligion] = useState("");

  const [personality, setPersonality] = useState("");
  const [maritalStatus, setMaritalStatus] = useState("");

  const [visitedJapan, setVisitedJapan] = useState("");
  const [applicationHistory, setApplicationHistory] = useState("");

  const [hobby, setHobby] = useState("");

  // =========================================================
  // PHOTO CROP
  // =========================================================

  const [cropImage, setCropImage] = useState(null);

  const [crop, setCrop] = useState({
    unit: "%",
    width: 80,
    aspect: 3 / 4,
  });

  const [completedCrop, setCompletedCrop] = useState(null);
  const [cropImageElement, setCropImageElement] = useState(null);
  const [rotation, setRotation] = useState(0);

  // =========================================================
  // EDUCATION
  // =========================================================

  const [educationList, setEducationList] = useState([
    {
      schoolName: "",
      department: "",
      startYear: "",
      startMonth: "",
      endYear: "",
      endMonth: "",
    },
  ]);

  // =========================================================
  // WORK
  // =========================================================

  const [workList, setWorkList] = useState([
    {
      company: "",
      position: "",
      startYear: "",
      startMonth: "",
      endYear: "",
      endMonth: "",
      salaryMMK: "",
      salaryJPY: "",
      description: "",
    },
  ]);

  // =========================================================
  // CERTIFICATE
  // =========================================================

     const [certificateList, setCertificateList] = useState([
  {
    name: "",
    year: "",
    month: "",
  },
]);

  // =========================================================
  // FAMILY
  // =========================================================

  const [relation, setRelation] = useState("");
  const [familyName, setFamilyName] = useState("");
  const [familyAge, setFamilyAge] = useState("");
  const [familyJob, setFamilyJob] = useState("");

  const [familyList, setFamilyList] = useState([]);

  // =========================================================
  // LOCAL STORAGE
  // =========================================================

  useEffect(() => {
    localStorage.setItem(
      "students",
      JSON.stringify(students)
    );
  }, [students]);

  // =========================================================
  // PHOTO SELECT
  // =========================================================

  const handlePhotoSelect = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      setCropImage(reader.result);

      setCrop({
        unit: "%",
        width: 80,
        aspect: 3 / 4,
      });

      setCompletedCrop(null);
      setCropImageElement(null);
      setRotation(0);
    };

    reader.readAsDataURL(file);

    e.target.value = "";
  };

  // =========================================================
  // CREATE CROPPED IMAGE
  // =========================================================

  const getCroppedImg = async () => {
    if (!cropImageElement || !completedCrop) {
      alert("Please adjust the crop area first.");
      return;
    }

    const image = cropImageElement;

    const scaleX =
      image.naturalWidth / image.width;

    const scaleY =
      image.naturalHeight / image.height;

    const cropWidth =
      completedCrop.width * scaleX;

    const cropHeight =
      completedCrop.height * scaleY;

    if (
      cropWidth <= 0 ||
      cropHeight <= 0
    ) {
      alert("Invalid crop area.");
      return;
    }

    const canvas =
      document.createElement("canvas");

    canvas.width = cropWidth;
    canvas.height = cropHeight;

    const ctx = canvas.getContext("2d");

    if (!ctx) {
      alert("Unable to crop image.");
      return;
    }

    ctx.save();

    ctx.translate(
      canvas.width / 2,
      canvas.height / 2
    );

    ctx.rotate(
      (rotation * Math.PI) / 180
    );

    ctx.translate(
      -canvas.width / 2,
      -canvas.height / 2
    );

    ctx.drawImage(
      image,
      completedCrop.x * scaleX,
      completedCrop.y * scaleY,
      cropWidth,
      cropHeight,
      0,
      0,
      cropWidth,
      cropHeight
    );

    ctx.restore();

    const croppedImage =
      canvas.toDataURL(
        "image/jpeg",
        0.9
      );

    setProfileImage(croppedImage);

    setCropImage(null);
    setCropImageElement(null);
    setCompletedCrop(null);
    setRotation(0);
  };

  // =========================================================
  // CANCEL CROP
  // =========================================================

  const cancelCrop = () => {
    setCropImage(null);
    setCropImageElement(null);
    setCompletedCrop(null);
    setRotation(0);

    setCrop({
      unit: "%",
      width: 80,
      aspect: 3 / 4,
    });
  };

  // =========================================================
  // EDIT STUDENT
  // =========================================================

  const editStudent = (student) => {
    setEditId(student.id);

    setProfileImage(
      student.profileImage || ""
    );

    setName(student.name || "");
    setPhone(student.phone || "");
    setLevel(
      student.jlptLevel ||
      student.level ||
      ""
    );

    setGender(student.gender || "");

    setDateOfBirth(
      student.dateOfBirth ||
      student.birthday ||
      ""
    );

    setEmail(student.email || "");
    setAddress(student.address || "");
    setPassportNo(student.passportNo || "");

    setSkills(student.skills || "");
    setDesiredJob(student.desiredJob || "");

    setFurigana(student.furigana || "");
    setNationality(student.nationality || "");

    setFinalEducation(
      student.finalEducation || ""
    );

    setHighestEducation(
      student.highestEducation || ""
    );

    setMotivation(
      student.motivation || ""
    );

    setNickname(student.nickname || "");
    setEthnicity(student.ethnicity || "");
    setBirthPlace(student.birthPlace || "");

    setVisionRight(
      student.visionRight || ""
    );

    setVisionLeft(
      student.visionLeft || ""
    );

    setHeight(student.height || "");
    setWeight(student.weight || "");

    setSmoking(student.smoking || "");
    setDrinking(student.drinking || "");

    setBloodType(student.bloodType || "");
    setReligion(student.religion || "");

    setPersonality(
      student.personality || ""
    );

    setMaritalStatus(
      student.maritalStatus || ""
    );

    setVisitedJapan(
      student.visitedJapan || ""
    );

    setApplicationHistory(
      student.applicationHistory || ""
    );

    setHobby(student.hobby || "");

    // EDUCATION
    setEducationList(
      student.education?.length
        ? student.education.map((edu) => ({
            schoolName:
              edu.schoolName || "",
            department:
              edu.department || "",
            startYear:
              edu.startYear || "",
            startMonth:
              edu.startMonth || "",
            endYear:
              edu.endYear || "",
            endMonth:
              edu.endMonth || "",
          }))
        : [
            {
              schoolName: "",
              department: "",
              startYear: "",
              startMonth: "",
              endYear: "",
              endMonth: "",
            },
          ]
    );

    // WORK
    setWorkList(
      student.workHistory?.length
        ? student.workHistory.map(
            (work) => ({
              company:
                work.company || "",
              position:
                work.position || "",
              startYear:
                work.startYear || "",
              startMonth:
                work.startMonth || "",
              endYear:
                work.endYear || "",
              endMonth:
                work.endMonth || "",
              salaryMMK:
                work.salaryMMK || "",
              salaryJPY:
                work.salaryJPY || "",
              description:
                work.description || "",
            })
          )
        : [
            {
              company: "",
              position: "",
              startYear: "",
              startMonth: "",
              endYear: "",
              endMonth: "",
              salaryMMK: "",
              salaryJPY: "",
              description: "",
            },
          ]
    );

    // CERTIFICATE
  setCertificateList(
  student.certificates?.length
    ? student.certificates
    : [
        {
          name: "",
          year: "",
          month: "",
        },
      ]
);

    // FAMILY
    setFamilyList(
      student.family?.length
        ? student.family
        : []
    );

    setRelation("");
    setFamilyName("");
    setFamilyAge("");
    setFamilyJob("");

    setShowForm(true);
  };

  // =========================================================
  // EDIT FROM DETAIL PAGE
  // =========================================================

  useEffect(() => {
    if (!location.state?.editStudentId) {
      return;
    }

    const studentToEdit =
      students.find(
        (student) =>
          String(student.id) ===
          String(
            location.state.editStudentId
          )
      );

    if (studentToEdit) {
      editStudent(studentToEdit);
    }

    window.history.replaceState(
      {},
      document.title,
      window.location.pathname
    );
  }, [location.state]);

  // =========================================================
  // DELETE STUDENT
  // =========================================================

  const deleteStudent = (id) => {
    const confirmDelete =
      window.confirm(
        "Are you sure you want to delete this student?"
      );

    if (!confirmDelete) return;

    setStudents(
      students.filter(
        (student) =>
          student.id !== id
      )
    );
  };

  // =========================================================
  // CERTIFICATE
  // =========================================================

  const addCertificate = () => {
setCertificateList([
  {
    name: "",
    year: "",
    month: "",
  },
]);
};

  const deleteCertificate = (index) => {
    setCertificateList(
      certificateList.filter(
        (_, i) => i !== index
      )
    );
  };

  // =========================================================
  // EDUCATION
  // =========================================================

  const addEducation = () => {
    setEducationList([
      ...educationList,
      {
        schoolName: "",
        department: "",
        startYear: "",
        startMonth: "",
        endYear: "",
        endMonth: "",
      },
    ]);
  };

  const deleteEducation = (index) => {
    setEducationList(
      educationList.filter(
        (_, i) => i !== index
      )
    );
  };

  // =========================================================
  // WORK
  // =========================================================

  const addWork = () => {
    setWorkList([
      ...workList,
      {
        company: "",
        position: "",
        startYear: "",
        startMonth: "",
        endYear: "",
        endMonth: "",
        salaryMMK: "",
        salaryJPY: "",
        description: "",
      },
    ]);
  };

  const deleteWork = (index) => {
    setWorkList(
      workList.filter(
        (_, i) => i !== index
      )
    );
  };

  // =========================================================
  // FAMILY
  // =========================================================

  const addFamilyMember = () => {
    if (
      relation.trim() === "" ||
      familyName.trim() === ""
    ) {
      alert(
        "Please enter Relation and Name."
      );
      return;
    }

    const newFamily = {
      relation,
      name: familyName,
      age: familyAge,
      job: familyJob,
    };

    setFamilyList([
      ...familyList,
      newFamily,
    ]);

    setRelation("");
    setFamilyName("");
    setFamilyAge("");
    setFamilyJob("");
  };

  const deleteFamilyMember = (index) => {
    setFamilyList(
      familyList.filter(
        (_, i) => i !== index
      )
    );
  };

  // =========================================================
  // RESET FORM
  // =========================================================

  const resetForm = () => {
    setEditId(null);

    setProfileImage("");

    setName("");
    setPhone("");
    setLevel("");

    setGender("");
    setDateOfBirth("");

    setEmail("");
    setAddress("");
    setPassportNo("");

    setSkills("");
    setDesiredJob("");

    setFurigana("");
    setNationality("");

    setFinalEducation("");
    setHighestEducation("");

    setMotivation("");

    setNickname("");
    setEthnicity("");
    setBirthPlace("");

    setVisionRight("");
    setVisionLeft("");

    setHeight("");
    setWeight("");

    setSmoking("");
    setDrinking("");

    setBloodType("");
    setReligion("");

    setPersonality("");
    setMaritalStatus("");

    setVisitedJapan("");
    setApplicationHistory("");

    setHobby("");

    setEducationList([
      {
        schoolName: "",
        department: "",
        startYear: "",
        startMonth: "",
        endYear: "",
        endMonth: "",
      },
    ]);

    setWorkList([
      {
        company: "",
        position: "",
        startYear: "",
        startMonth: "",
        endYear: "",
        endMonth: "",
        salaryMMK: "",
        salaryJPY: "",
        description: "",
      },
    ]);

    setCertificateList([
      {
        name: "",
        year: "",
      },
    ]);

    setFamilyList([]);

    setRelation("");
    setFamilyName("");
    setFamilyAge("");
    setFamilyJob("");

    setCropImage(null);
    setCropImageElement(null);
    setCompletedCrop(null);
    setRotation(0);

    setCrop({
      unit: "%",
      width: 80,
      aspect: 3 / 4,
    });
  };

  // =========================================================
  // ADD / UPDATE STUDENT
  // =========================================================

  const addStudent = () => {
    if (!name.trim()) {
      alert(
        "Please enter student name."
      );
      return;
    }

    // =====================================================
    // UPDATE
    // =====================================================

    if (editId !== null) {
      const currentEditId = editId;

      const updatedStudents =
        students.map((student) =>
          student.id === currentEditId
            ? {
                ...student,

                profileImage,

                name,
                furigana,
                nickname,

                nationality,
                ethnicity,
                birthPlace,

                gender,
                dateOfBirth,

                phone,
                email,
                address,
                passportNo,

                jlptLevel: level,
                skills,
                desiredJob,

                finalEducation,
                highestEducation,

                visionRight,
                visionLeft,

                height,
                weight,

                smoking,
                drinking,

                bloodType,
                religion,

                personality,
                maritalStatus,

                visitedJapan,
                applicationHistory,

                hobby,

                motivation,

                education:
                  educationList,

                workHistory:
                  workList,

                certificates:
                  certificateList,

                family:
                  familyList,
              }
            : student
        );

      setStudents(updatedStudents);

      resetForm();
      setShowForm(false);

      navigate(
        `/student/${currentEditId}`
      );

      return;
    }

    // =====================================================
    // NEW STUDENT
    // =====================================================

    const newStudent = {
      id: String(Date.now()),

      profileImage,

      name,
      furigana,
      nickname,

      nationality,
      ethnicity,
      birthPlace,

      gender,
      dateOfBirth,

      phone,
      email,
      address,
      passportNo,

      jlptLevel: level,
      skills,
      desiredJob,

      finalEducation,
      highestEducation,

      visionRight,
      visionLeft,

      height,
      weight,

      smoking,
      drinking,

      bloodType,
      religion,

      personality,
      maritalStatus,

      visitedJapan,
      applicationHistory,

      hobby,

      motivation,

      education:
        educationList,

      workHistory:
        workList,

      certificates:
        certificateList,

      family:
        familyList,

      status: "Active",

      createdDate:
        new Date().toISOString(),
    };

    setStudents([
      ...students,
      newStudent,
    ]);

    resetForm();
    setShowForm(false);
  };

  // =========================================================
  // OPEN ADD FORM
  // =========================================================

  const openAddForm = () => {
    resetForm();
    setShowForm(true);
  };

  // =========================================================
  // FILTER
  // =========================================================

  const filteredStudents = students
  .filter((student) =>
    student.name
      ?.toLowerCase()
      .startsWith(search.toLowerCase())
  )

  // JLPT FILTER
  .filter((student) =>
    filterLevel === "All"
      ? true
      : student.jlptLevel === filterLevel
  )

  // RELIGION FILTER
  .filter((student) =>
    filterReligion === "All"
      ? true
      : student.religion === filterReligion
  )

  // APPLICATION HISTORY FILTER
  .filter((student) =>
    filterApplicationHistory === "All"
      ? true
      : student.applicationHistory === filterApplicationHistory
  );

  // =========================================================
  // UI
  // =========================================================

  return (
    <div className="page students-page">

      {/* =====================================================
          STUDENT LIST
      ===================================================== */}

      {!showForm && (
        <>
          <div className="page-header">

            <h1>Students</h1>

            <button
  className="add-btn"
  onClick={openAddForm}
  title="Add Student"
>
  <FaUserPlus />
</button>

          </div>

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
        onClick={() => setSearch("")}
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
        setFilterLevel(e.target.value)
      }
    >

      <option value="All">
        All Level
      </option>

      <option value="N1">N1</option>
      <option value="N2">N2</option>
      <option value="N3">N3</option>
      <option value="N4">N4</option>
      <option value="N5">N5</option>

    </select>

  </div>


  {/* RELIGION */}

  <div className="filter-wrapper">

    <span className="filter-icon">
      ◉
    </span>

    <select
      value={filterReligion}
      onChange={(e) =>
        setFilterReligion(e.target.value)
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


  {/* APPLICATION HISTORY */}

  <div className="filter-wrapper">

    <span className="filter-icon">
      📄
    </span>

    <select
      value={filterApplicationHistory}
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

</div>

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
                      textAlign:
                        "center",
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
                      key={
                        student.id
                      }
                    >

                      <td>
                        {student.id}
                      </td>

                      <td>

                        <div className="student-name-cell">

                          <div className="student-avatar">

                            {student.profileImage ? (
                              <img
                                src={
                                  student.profileImage
                                }
                                alt={
                                  student.name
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
                                student.name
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

                      <td>
                        {
                          student.phone ||
                          "-"
                        }
                      </td>

                      <td>
                        <span className="level-badge">
                          {
                            student.jlptLevel ||
                            student.level ||
                            "-"
                          }
                        </span>
                      </td>

                      <td>
                        {
                          student.desiredJob ||
                          "-"
                        }
                      </td>

                      <td>
                        <span
                          className={`status-badge ${
                            student.status?.toLowerCase() ||
                            "active"
                          }`}
                        >
                          {
                            student.status ||
                            "Active"
                          }
                        </span>
                      </td>

                      <td className="action-cell">

                        <button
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

                        <button
                          className="action-edit"
                          onClick={() =>
                            editStudent(
                              student
                            )
                          }
                          title="Edit"
                        >
                          <FaPen />
                        </button>

                        <button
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
        </>
      )}

      {/* =====================================================
          FORM
      ===================================================== */}

      {showForm && (

        <div className="student-form">

          <div className="form-header">

            <button
              type="button"
              className="back-btn"
              onClick={() => {
                resetForm();
                setShowForm(false);
              }}
            >
              ← Back to Students
            </button>

            <div className="form-title">

              <h2>
                {editId !== null
                  ? "Edit Student"
                  : "Add New Student"}
              </h2>

              <p>
                {editId !== null
                  ? "Update student information"
                  : "Enter student information"}
              </p>

            </div>

          </div>

          {/* =================================================
              PHOTO
          ================================================= */}

          <div className="profile-photo-section">

            <div className="profile-photo-preview">

              {profileImage ? (
                <img
                  src={profileImage}
                  alt="Profile"
                />
              ) : (
                <div className="profile-photo-placeholder">
                  <span>写真</span>
                </div>
              )}

            </div>

            <div className="profile-photo-actions">

              <label
                htmlFor="profile-photo-input"
                className="photo-upload-btn"
              >
                {profileImage
                  ? "Change Photo"
                  : "Upload Photo"}
              </label>

              <input
                id="profile-photo-input"
                type="file"
                accept="image/*"
                onChange={
                  handlePhotoSelect
                }
                style={{
                  display: "none",
                }}
              />

              {profileImage && (
                <button
                  type="button"
                  className="photo-remove-btn"
                  onClick={() =>
                    setProfileImage("")
                  }
                >
                  Remove
                </button>
              )}

              <p className="photo-help">
                JPG / PNG • Passport-style photo
              </p>

            </div>

          </div>

          {/* =================================================
              NAME
          ================================================= */}

          <div className="form-row">

            <div className="form-field">

              <label>Name</label>

              <input
                placeholder="Name"
                value={name}
                onChange={(e) =>
                  setName(
                    e.target.value
                  )
                }
              />

            </div>

            <div className="form-field">

              <label>
                Furigana
              </label>

              <input
                placeholder="Furigana"
                value={furigana}
                onChange={(e) =>
                  setFurigana(
                    e.target.value
                  )
                }
              />

            </div>

          </div>

          {/* NICKNAME / BIRTHPLACE */}

          <div className="form-row">

            <div className="form-field">

              <label>
                Nickname / 呼び名
              </label>

              <input
                placeholder="呼び名"
                value={nickname}
                onChange={(e) =>
                  setNickname(
                    e.target.value
                  )
                }
              />

            </div>

            <div className="form-field">

              <label>
                Birthplace / 出身地
              </label>

              <input
                placeholder="出身地"
                value={birthPlace}
                onChange={(e) =>
                  setBirthPlace(
                    e.target.value
                  )
                }
              />

            </div>

          </div>

          {/* =================================================
              BASIC INFORMATION
          ================================================= */}

          <div className="basic-info-grid">

            {/* NATIONALITY */}

            <div className="form-field">

              <label>
                Nationality / 国籍
              </label>

              <select
                value={nationality}
                onChange={(e) =>
                  setNationality(
                    e.target.value
                  )
                }
              >

                <option value="">
                  Select Nationality
                </option>

                <option value="Myanmar">
                  Myanmar
                </option>

                <option value="Japanese">
                  Japanese
                </option>

                <option value="Chinese">
                  Chinese
                </option>

                <option value="Korean">
                  Korean
                </option>

                <option value="Thai">
                  Thai
                </option>

                <option value="Vietnamese">
                  Vietnamese
                </option>

                <option value="Nepali">
                  Nepali
                </option>

                <option value="Other">
                  Other
                </option>

              </select>

            </div>

            {/* ETHNICITY */}

            <div className="form-field">

              <label>
                Ethnicity / 民族
              </label>

              <input
                placeholder="民族"
                value={ethnicity}
                onChange={(e) =>
                  setEthnicity(
                    e.target.value
                  )
                }
              />

            </div>

            {/* HEIGHT */}

            <div className="form-field">

              <label>
                Height / 身長
              </label>

              <input
                type="number"
                placeholder="cm"
                value={height}
                onChange={(e) =>
                  setHeight(
                    e.target.value
                  )
                }
              />

            </div>

            {/* WEIGHT */}

            <div className="form-field">

              <label>
                Weight / 体重
              </label>

              <input
                type="number"
                placeholder="kg"
                value={weight}
                onChange={(e) =>
                  setWeight(
                    e.target.value
                  )
                }
              />

            </div>

            {/* VISION RIGHT */}

            <div className="form-field">

              <label>
                Vision Right / 視力（右）
              </label>

              <select
                value={visionRight}
                onChange={(e) =>
                  setVisionRight(
                    e.target.value
                  )
                }
              >

                <option value="">
                  Select Power
                </option>

                {visionPowers.map(
                  (power) => (
                    <option
                      key={`right-${power}`}
                      value={power}
                    >
                      {Number(power) > 0
                        ? `+${power}`
                        : power}
                    </option>
                  )
                )}

              </select>

            </div>

            {/* VISION LEFT */}

            <div className="form-field">

              <label>
                Vision Left / 視力（左）
              </label>

              <select
                value={visionLeft}
                onChange={(e) =>
                  setVisionLeft(
                    e.target.value
                  )
                }
              >

                <option value="">
                  Select Power
                </option>

                {visionPowers.map(
                  (power) => (
                    <option
                      key={`left-${power}`}
                      value={power}
                    >
                      {Number(power) > 0
                        ? `+${power}`
                        : power}
                    </option>
                  )
                )}

              </select>

            </div>

            {/* SMOKING */}

            <div className="form-field">

              <label>
                Smoking / 喫煙
              </label>

              <select
                value={smoking}
                onChange={(e) =>
                  setSmoking(
                    e.target.value
                  )
                }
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

            {/* DRINKING */}

            <div className="form-field">

              <label>
                Drinking / 飲酒
              </label>

              <select
                value={drinking}
                onChange={(e) =>
                  setDrinking(
                    e.target.value
                  )
                }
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

            {/* BLOOD */}

            <div className="form-field">

              <label>
                Blood Type / 血液型
              </label>

              <select
                value={bloodType}
                onChange={(e) =>
                  setBloodType(
                    e.target.value
                  )
                }
              >

                <option value="">
                  Select
                </option>

                <option value="A">A</option>
                <option value="B">B</option>
                <option value="AB">
                  AB
                </option>
                <option value="O">O</option>

              </select>

            </div>

            {/* Religion / 宗教 */}

<div className="form-field">

  <label>
    Religion / 宗教
  </label>

  <select
    value={religion}
    onChange={(e) =>
      setReligion(e.target.value)
    }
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



            {/* GENDER */}

            <div className="form-field">

              <label>
                Gender
              </label>

              <select
                value={gender}
                onChange={(e) =>
                  setGender(
                    e.target.value
                  )
                }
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

              </select>

            </div>

            {/* DOB */}

            <div className="form-field">

              <label>
                Date of Birth
              </label>

              <input
                type="date"
                value={dateOfBirth}
                onChange={(e) =>
                  setDateOfBirth(
                    e.target.value
                  )
                }
              />

            </div>

            {/* PHONE */}

            <div className="form-field">

              <label>
                Phone
              </label>

              <input
                placeholder="Phone"
                value={phone}
                onChange={(e) =>
                  setPhone(
                    e.target.value
                  )
                }
              />

            </div>

            {/* EMAIL */}

            <div className="form-field">

              <label>
                Email
              </label>

              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) =>
                  setEmail(
                    e.target.value
                  )
                }
              />

            </div>

            {/* PASSPORT */}

            <div className="form-field">

              <label>
                Passport No
              </label>

              <input
                placeholder="Passport No"
                value={passportNo}
                onChange={(e) =>
                  setPassportNo(
                    e.target.value
                  )
                }
              />

            </div>

            {/* JLPT */}

            <div className="form-field">

              <label>
                JLPT Level
              </label>

              <select
                value={level}
                onChange={(e) =>
                  setLevel(
                    e.target.value
                  )
                }
              >

                <option value="">
                  Select Level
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

            {/* FINAL EDUCATION */}

            <div className="form-field">

              <label>
                Final Education
              </label>

              <select
                value={finalEducation}
                onChange={(e) =>
                  setFinalEducation(
                    e.target.value
                  )
                }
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

            {/* HIGHEST EDUCATION */}

            <div className="form-field">

              <label>
                Highest Education / 最高学歴
              </label>

              <select
                value={highestEducation}
                onChange={(e) =>
                  setHighestEducation(
                    e.target.value
                  )
                }
              >

                <option value="">
                  Select Highest Education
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

            {/* MARITAL STATUS - ADDED */}

            <div className="form-field">

              <label>
                Marital Status / 既婚状況
              </label>

              <select
                value={maritalStatus}
                onChange={(e) =>
                  setMaritalStatus(
                    e.target.value
                  )
                }
              >

                <option value="">
                  Select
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

            {/* VISITED JAPAN - ADDED */}

            <div className="form-field">

              <label>
                Visited Japan / 訪日経験
              </label>

              <select
                value={visitedJapan}
                onChange={(e) =>
                  setVisitedJapan(
                    e.target.value
                  )
                }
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

            {/* DESIRED JOB */}

            <div className="form-field">

              <label>
                Desired Job
              </label>

              <input
                placeholder="Desired Job"
                value={desiredJob}
                onChange={(e) =>
                  setDesiredJob(
                    e.target.value
                  )
                }
              />

            </div>

            {/* Application History / 申請歴 */}

<div className="form-field">

  <label>
    Application History / 申請歴
  </label>

  <select
    value={applicationHistory}
    onChange={(e) =>
      setApplicationHistory(e.target.value)
    }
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

            {/* ADDRESS */}

            <div className="form-field full-width">

              <label>
                Address
              </label>

              <input
                placeholder="Address"
                value={address}
                onChange={(e) =>
                  setAddress(
                    e.target.value
                  )
                }
              />

            </div>

            {/* SKILLS */}

            <div className="form-field full-width">

              <label>
                Skills
              </label>

              <input
                placeholder="Skills"
                value={skills}
                onChange={(e) =>
                  setSkills(
                    e.target.value
                  )
                }
              />

            </div>

            {/* PERSONALITY - ADDED */}

            <div className="form-field full-width">

              <label>
                Personality / 性格
              </label>

              <input
                placeholder="性格"
                value={personality}
                onChange={(e) =>
                  setPersonality(
                    e.target.value
                  )
                }
              />

            </div>

           

          </div>

          {/* HOBBY */}

          <div className="form-field full-width">

            <label>
              Hobby / 趣味
            </label>

            <input
              placeholder="趣味"
              value={hobby}
              onChange={(e) =>
                setHobby(
                  e.target.value
                )
              }
            />

          </div>

         
          {/* =================================================
              EDUCATION
          ================================================= */}

          <h3>学歴</h3>

          {educationList.map(
            (education, index) => (

              <div
                className="education-card"
                key={index}
              >

                <h4>
                  Education {index + 1}
                </h4>

                <div className="education-fields">

                  <div className="form-field">

                    <label>
                      School Name
                    </label>

                    <input
                      value={
                        education.schoolName ||
                        ""
                      }
                      onChange={(e) => {

                        const updated = [
                          ...educationList,
                        ];

                        updated[index] = {
                          ...updated[index],
                          schoolName:
                            e.target.value,
                        };

                        setEducationList(
                          updated
                        );
                      }}
                    />

                  </div>

                  <div className="form-field">

                    <label>
                      Department / Major
                    </label>

                    <input
                      placeholder="学科・専攻"
                      value={
                        education.department ||
                        ""
                      }
                      onChange={(e) => {

                        const updated = [
                          ...educationList,
                        ];

                        updated[index] = {
                          ...updated[index],
                          department:
                            e.target.value,
                        };

                        setEducationList(
                          updated
                        );
                      }}
                    />

                  </div>

                  <div className="form-field">

                    <label>
                      Start Year
                    </label>

                    <select
                      value={
                        education.startYear ||
                        ""
                      }
                      onChange={(e) => {

                        const updated = [
                          ...educationList,
                        ];

                        updated[index] = {
                          ...updated[index],
                          startYear:
                            e.target.value,
                        };

                        setEducationList(
                          updated
                        );
                      }}
                    >

                      <option value="">
                        Year
                      </option>

                      {years.map(
                        (year) => (
                          <option
                            key={year}
                            value={year}
                          >
                            {year}
                          </option>
                        )
                      )}

                    </select>

                  </div>

                  <div className="form-field">

                    <label>
                      Start Month
                    </label>

                    <select
                      value={
                        education.startMonth ||
                        ""
                      }
                      onChange={(e) => {

                        const updated = [
                          ...educationList,
                        ];

                        updated[index] = {
                          ...updated[index],
                          startMonth:
                            e.target.value,
                        };

                        setEducationList(
                          updated
                        );
                      }}
                    >

                      <option value="">
                        Month
                      </option>

                      {months.map(
                        (month) => (
                          <option
                            key={month}
                            value={month}
                          >
                            {month}
                          </option>
                        )
                      )}

                    </select>

                  </div>

                  <div className="form-field">

                    <label>
                      End Year
                    </label>

                    <select
                      value={
                        education.endYear ||
                        ""
                      }
                      onChange={(e) => {

                        const updated = [
                          ...educationList,
                        ];

                        updated[index] = {
                          ...updated[index],
                          endYear:
                            e.target.value,
                        };

                        setEducationList(
                          updated
                        );
                      }}
                    >

                      <option value="">
                        Year
                      </option>

                      {years.map(
                        (year) => (
                          <option
                            key={year}
                            value={year}
                          >
                            {year}
                          </option>
                        )
                      )}

                    </select>

                  </div>

                  <div className="form-field">

                    <label>
                      End Month
                    </label>

                    <select
                      value={
                        education.endMonth ||
                        ""
                      }
                      onChange={(e) => {

                        const updated = [
                          ...educationList,
                        ];

                        updated[index] = {
                          ...updated[index],
                          endMonth:
                            e.target.value,
                        };

                        setEducationList(
                          updated
                        );
                      }}
                    >

                      <option value="">
                        Month
                      </option>

                      {months.map(
                        (month) => (
                          <option
                            key={month}
                            value={month}
                          >
                            {month}
                          </option>
                        )
                      )}

                    </select>

                  </div>

                </div>

                {index !== 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      deleteEducation(
                        index
                      )
                    }
                  >
                    Delete
                  </button>
                )}

              </div>
            )
          )}

          <button
            type="button"
            onClick={
              addEducation
            }
          >
            + Add Education
          </button>

          {/* =================================================
              WORK
          ================================================= */}

          <h3>職歴</h3>

          {workList.map(
            (work, index) => (

              <div
                className="work-card"
                key={index}
              >

                <h4>
                  Work {index + 1}
                </h4>

                <div className="work-fields">

                  <div className="form-field">

                    <label>
                      Company
                    </label>

                    <input
                      value={
                        work.company ||
                        ""
                      }
                      onChange={(e) => {

                        const updated = [
                          ...workList,
                        ];

                        updated[index] = {
                          ...updated[index],
                          company:
                            e.target.value,
                        };

                        setWorkList(
                          updated
                        );
                      }}
                    />

                  </div>

                  <div className="form-field">

                    <label>
                      Position
                    </label>

                    <input
                      value={
                        work.position ||
                        ""
                      }
                      onChange={(e) => {

                        const updated = [
                          ...workList,
                        ];

                        updated[index] = {
                          ...updated[index],
                          position:
                            e.target.value,
                        };

                        setWorkList(
                          updated
                        );
                      }}
                    />

                  </div>

                  <div className="form-field">

                    <label>
                      Salary (MMK)
                    </label>

                    <input
                      type="number"
                      placeholder="MMK"
                      value={
                        work.salaryMMK ||
                        ""
                      }
                      onChange={(e) => {

                        const updated = [
                          ...workList,
                        ];

                        updated[index] = {
                          ...updated[index],
                          salaryMMK:
                            e.target.value,
                        };

                        setWorkList(
                          updated
                        );
                      }}
                    />

                  </div>

                  <div className="form-field">

                    <label>
                      Salary (JPY)
                    </label>

                    <input
                      type="number"
                      placeholder="JPY"
                      value={
                        work.salaryJPY ||
                        ""
                      }
                      onChange={(e) => {

                        const updated = [
                          ...workList,
                        ];

                        updated[index] = {
                          ...updated[index],
                          salaryJPY:
                            e.target.value,
                        };

                        setWorkList(
                          updated
                        );
                      }}
                    />

                  </div>

                  <div className="form-field">

                    <label>
                      Start Year
                    </label>

                    <select
                      value={
                        work.startYear ||
                        ""
                      }
                      onChange={(e) => {

                        const updated = [
                          ...workList,
                        ];

                        updated[index] = {
                          ...updated[index],
                          startYear:
                            e.target.value,
                        };

                        setWorkList(
                          updated
                        );
                      }}
                    >

                      <option value="">
                        Year
                      </option>

                      {years.map(
                        (year) => (
                          <option
                            key={year}
                            value={year}
                          >
                            {year}
                          </option>
                        )
                      )}

                    </select>

                  </div>

                  <div className="form-field">

                    <label>
                      Start Month
                    </label>

                    <select
                      value={
                        work.startMonth ||
                        ""
                      }
                      onChange={(e) => {

                        const updated = [
                          ...workList,
                        ];

                        updated[index] = {
                          ...updated[index],
                          startMonth:
                            e.target.value,
                        };

                        setWorkList(
                          updated
                        );
                      }}
                    >

                      <option value="">
                        Month
                      </option>

                      {months.map(
                        (month) => (
                          <option
                            key={month}
                            value={month}
                          >
                            {month}
                          </option>
                        )
                      )}

                    </select>

                  </div>

                  <div className="form-field">

                    <label>
                      End Year
                    </label>

                    <select
                      value={
                        work.endYear ||
                        ""
                      }
                      onChange={(e) => {

                        const updated = [
                          ...workList,
                        ];

                        updated[index] = {
                          ...updated[index],
                          endYear:
                            e.target.value,
                        };

                        setWorkList(
                          updated
                        );
                      }}
                    >

                      <option value="">
                        Year
                      </option>

                      {years.map(
                        (year) => (
                          <option
                            key={year}
                            value={year}
                          >
                            {year}
                          </option>
                        )
                      )}

                    </select>

                  </div>

                  <div className="form-field">

                    <label>
                      End Month
                    </label>

                    <select
                      value={
                        work.endMonth ||
                        ""
                      }
                      onChange={(e) => {

                        const updated = [
                          ...workList,
                        ];

                        updated[index] = {
                          ...updated[index],
                          endMonth:
                            e.target.value,
                        };

                        setWorkList(
                          updated
                        );
                      }}
                    >

                      <option value="">
                        Month
                      </option>

                      {months.map(
                        (month) => (
                          <option
                            key={month}
                            value={month}
                          >
                            {month}
                          </option>
                        )
                      )}

                    </select>

                  </div>

                </div>

                <div className="work-description">

                  <div className="form-field">

                    <label>
                      Description
                    </label>

                    <textarea
                      value={
                        work.description ||
                        ""
                      }
                      onChange={(e) => {

                        const updated = [
                          ...workList,
                        ];

                        updated[index] = {
                          ...updated[index],
                          description:
                            e.target.value,
                        };

                        setWorkList(
                          updated
                        );
                      }}
                    />

                  </div>

                </div>

                {index !== 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      deleteWork(
                        index
                      )
                    }
                  >
                    Delete
                  </button>
                )}

              </div>
            )
          )}

          <button
            type="button"
            onClick={addWork}
          >
            + Add Work History
          </button>

          {/* =================================================
              CERTIFICATE
          ================================================= */}

          <h3>資格・免許</h3>

          {certificateList.map(
            (certificate, index) => (

              <div
                className="certificate-card"
                key={index}
              >

                <h4>
                  Certificate{" "}
                  {index + 1}
                </h4>

            <div className="form-field">

  <label>
    Date
  </label>

  <div
    style={{
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: "10px",
    }}
  >

    {/* YEAR */}

    <select
      value={certificate.year || ""}
      onChange={(e) => {

        const updated = [
          ...certificateList,
        ];

        updated[index] = {
          ...updated[index],
          year: e.target.value,
        };

        setCertificateList(updated);
      }}
    >

      <option value="">
        Year
      </option>

      {years.map((year) => (
        <option
          key={year}
          value={year}
        >
          {year}
        </option>
      ))}

    </select>


    {/* MONTH */}

    <select
      value={certificate.month || ""}
      onChange={(e) => {

        const updated = [
          ...certificateList,
        ];

        updated[index] = {
          ...updated[index],
          month: e.target.value,
        };

        setCertificateList(updated);
      }}
    >

      <option value="">
        Month
      </option>

      {months.map((month) => (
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

                {index !== 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      deleteCertificate(
                        index
                      )
                    }
                  >
                    Delete
                  </button>
                )}

              </div>
            )
          )}

          <button
            type="button"
            onClick={
              addCertificate
            }
          >
            + Add Certificate
          </button>

          {/* =================================================
              FAMILY
          ================================================= */}

          <h3>家族構成</h3>

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "1.2fr 2fr 1fr 1.5fr",
              gap: "14px",
              width: "100%",
            }}
          >

            <div className="form-field">

              <label>
                Relation
              </label>

              <select
                value={relation}
                onChange={(e) =>
                  setRelation(
                    e.target.value
                  )
                }
              >

                <option value="">
                  Relation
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

              </select>

            </div>

            <div className="form-field">

              <label>
                Name
              </label>

              <input
                value={familyName}
                onChange={(e) =>
                  setFamilyName(
                    e.target.value
                  )
                }
              />

            </div>

            <div className="form-field">

              <label>
                Age
              </label>

              <input
                value={familyAge}
                onChange={(e) =>
                  setFamilyAge(
                    e.target.value
                  )
                }
              />

            </div>

            <div className="form-field">

              <label>
                Job
              </label>

              <input
                value={familyJob}
                onChange={(e) =>
                  setFamilyJob(
                    e.target.value
                  )
                }
              />

            </div>

          </div>

          <button
            type="button"
            onClick={
              addFamilyMember
            }
          >
            + Add Family Member
          </button>

          {familyList.map(
            (family, index) => (

              <div
                className="family-card"
                key={index}
              >

                <p>
                  <strong>
                    {
                      family.relation
                    }
                  </strong>
                </p>

                <p>
                  Name :{" "}
                  {family.name}
                </p>

                <p>
                  Age :{" "}
                  {family.age}
                </p>

                <p>
                  Job :{" "}
                  {family.job}
                </p>

                <button
                  type="button"
                  onClick={() =>
                    deleteFamilyMember(
                      index
                    )
                  }
                >
                  Delete
                </button>

              </div>
            )
          )}

          {/* =================================================
              MOTIVATION
          ================================================= */}

          <h3>志望動機</h3>

          <div className="form-field">

            <textarea
              value={motivation}
              onChange={(e) =>
                setMotivation(
                  e.target.value
                )
              }
            />

          </div>

          {/* SAVE */}

          <button
            type="button"
            onClick={addStudent}
          >
            {editId !== null
              ? "Update Student"
              : "Save Student"}
          </button>

        </div>
      )}

      {/* =====================================================
          CROP MODAL
      ===================================================== */}

      {cropImage && (

        <div className="crop-modal">

          <div className="crop-modal-content">

            <h3>
              Adjust Photo
            </h3>

            <div className="crop-container">

              <ReactCrop
                crop={crop}
                onChange={(newCrop) =>
                  setCrop(newCrop)
                }
                onComplete={(c) =>
                  setCompletedCrop(c)
                }
                aspect={3 / 4}
              >

                <img
                  src={cropImage}
                  alt="Crop"
                  onLoad={(e) =>
                    setCropImageElement(
                      e.currentTarget
                    )
                  }
                  style={{
                    maxWidth: "100%",
                    maxHeight: "420px",
                    transform: `rotate(${rotation}deg)`,
                  }}
                />

              </ReactCrop>

            </div>

            <div className="crop-controls">

              <label>
                Rotate
              </label>

              <input
                type="range"
                min="-15"
                max="15"
                step="0.5"
                value={rotation}
                onChange={(e) =>
                  setRotation(
                    Number(
                      e.target.value
                    )
                  )
                }
              />

              <div className="rotation-value">
                {rotation}°
              </div>

            </div>

            <div className="crop-buttons">

              <button
                type="button"
                className="crop-cancel-btn"
                onClick={cancelCrop}
              >
                Cancel
              </button>

              <button
                type="button"
                className="crop-save-btn"
                onClick={getCroppedImg}
              >
                Crop & Use Photo
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}

export default Students;