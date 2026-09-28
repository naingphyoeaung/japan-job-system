import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import "./StudentDetail.css";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase/firebase";

/* Format date as Japanese Year + Month */
const formatJapaneseMonth = (date) => {
  if (!date) return "-";

  const d = new Date(date);

  if (isNaN(d.getTime())) return date;

  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");

  return `${year}年${month}月`;
};

function StudentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [student, setStudent] = useState(undefined);
  const [loading, setLoading] = useState(true);

  /* =========================================================
     LOAD STUDENT FROM FIREBASE
  ========================================================= */

  useEffect(() => {
    const loadStudent = async () => {
      try {
        setLoading(true);

        const studentRef = doc(
          db,
          "jobStudents",
          String(id)
        );

        const studentSnap = await getDoc(studentRef);

        if (!studentSnap.exists()) {
          console.log("Student not found in Firebase.");

          setStudent(null);
          return;
        }

        setStudent({
          id: studentSnap.id,
          ...studentSnap.data(),
        });

        console.log(
          "Student loaded from Firebase successfully."
        );
      } catch (error) {
        console.error(
          "Failed to load student from Firebase:",
          error
        );

        setStudent(null);
      } finally {
        setLoading(false);
      }
    };

    loadStudent();
  }, [id]);

  /* =========================================================
     LOADING
  ========================================================= */

  if (loading) {
    return (
      <div className="student-loading">
        Loading student information...
      </div>
    );
  }

  /* =========================================================
     STUDENT NOT FOUND
  ========================================================= */

  if (student === null) {
    return (
      <div className="student-not-found">
        <div className="not-found-card">
          <h2>Student Not Found</h2>

          <p>
            The student information could not be found.
          </p>

          <button
            type="button"
            onClick={() => navigate("/students")}
          >
            ← Back to Students
          </button>
        </div>
      </div>
    );
  }

  const education = student.education || [];
  const workHistory = student.workHistory || [];
  const certificates = student.certificates || [];
  const family = student.family || [];
  const latestEducation =
  education.length > 0
    ? education[education.length - 1]
    : null;

const educationStatusMap = {
  "Graduated / Completed": "卒業",
  "Dropped Out / Withdrawn": "中退",
  "Currently Studying": "在学中",
};

const educationStatus =
  latestEducation?.status
    ? educationStatusMap[latestEducation.status] ||
      latestEducation.status
    : "";
  /* =========================================================
     ACTIONS
  ========================================================= */

  const handleBack = () => {
    navigate("/students");
  };

  const handleEdit = () => {
  navigate(`/students/edit/${student.id}`);
};

  const handlePrint = () => {
    window.print();
  };

  /* =========================================================
     DATE FORMAT
  ========================================================= */

  const formatDate = (date) => {
    if (!date) return "-";

    const parts = String(date).split("-");

    if (parts.length === 3) {
      return `${parts[0]}年${parts[1]}月${parts[2]}日`;
    }

    return date;
  };

  /* =========================================================
     AGE
  ========================================================= */

  const calculateAge = (date) => {
    if (!date) return "-";

    const birthDate = new Date(date);

    if (isNaN(birthDate.getTime())) {
      return "-";
    }

    const today = new Date();

    let age =
      today.getFullYear() -
      birthDate.getFullYear();

    const monthDifference =
      today.getMonth() -
      birthDate.getMonth();

    if (
      monthDifference < 0 ||
      (
        monthDifference === 0 &&
        today.getDate() < birthDate.getDate()
      )
    ) {
      age--;
    }

    return age;
  };

  /* =========================================================
     YEAR / MONTH
  ========================================================= */

  const formatYearMonth = (year, month) => {
    if (!year && !month) {
      return "-";
    }

    if (year && month) {
      return `${year}年${String(month).padStart(2, "0")}月`;
    }

    return year || month || "-";
  };

  const formatEndYearMonth = (year, month) => {
    if (!year && !month) {
      return "現在";
    }

    if (year && month) {
      return `${year}年${String(month).padStart(2, "0")}月`;
    }

    return year || month || "現在";
  };

  /* =========================================================
     CERTIFICATE DATE
  ========================================================= */

  const formatCertificateDate = (year, month) => {
    if (!year) return "-";

    if (month) {
      return `${year}年${String(month).padStart(2, "0")}月`;
    }

    return year;
  };

  return (
    <div className="detail-page">

      {/* =====================================================
          TOP ACTION BUTTONS
      ===================================================== */}

      <div className="detail-topbar">

        {/* BACK */}
        <button
          type="button"
          className="detail-icon-btn back"
          onClick={handleBack}
          title="Back to Students"
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M19 12H5" />
            <path d="M12 19l-7-7 7-7" />
          </svg>

          <span>Back</span>
        </button>


        <div className="detail-actions">

          {/* EDIT */}
          <button
            type="button"
            className="detail-icon-btn edit"
            onClick={handleEdit}
            title="Edit Student"
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M12 20h9" />

              <path
                d="
                  M16.5 3.5
                  a2.1 2.1 0 0 1 3 3
                  L7 19
                  l-4 1
                  1-4
                  L16.5 3.5z
                "
              />
            </svg>

            <span>Edit</span>
          </button>


          {/* PRINT */}
          <button
            type="button"
            className="detail-icon-btn print"
            onClick={handlePrint}
            title="Print Resume"
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M6 9V2h12v7" />

              <path
                d="
                  M6 18H4
                  a2 2 0 0 1-2-2
                  v-5
                  a2 2 0 0 1 2-2
                  h16
                  a2 2 0 0 1 2 2
                  v5
                  a2 2 0 0 1-2 2
                  h-2
                "
              />

              <path d="M6 14h12v8H6z" />
            </svg>

            <span>Print</span>
          </button>

        </div>
      </div>


      {/* =====================================================
          RESUME TITLE
      ===================================================== */}

      <div className="resume-title">
        <h1>履歴書</h1>
      </div>


      {/* =====================================================
          MAIN DETAIL CARD
      ===================================================== */}

      <div className="resume">

        {/* ===================================================
            BASIC INFORMATION
        =================================================== */}

        <section className="resume-section basic-info-section">

          <h2>基本情報</h2>

          <table className="basic-info-table">

            <colgroup>

              <col className="col-label-1" />
              <col className="col-value-1" />

              <col className="col-label-2" />
              <col className="col-value-2" />

              <col className="col-label-3" />
              <col className="col-value-3" />

              <col className="col-label-4" />
              <col className="col-value-4" />

              <col className="col-photo-half" />
              <col className="col-photo-half" />

            </colgroup>


            <tbody>

              {/* =================================================
                  ROW 1
              ================================================= */}

              <tr>

                <th>フリガナ</th>

                <td colSpan="3">
                  {student.furigana || "-"}
                </td>

                <th colSpan="2">
                  呼び名（カタカナ）
                </th>

                <td colSpan="2">
                  {student.nickname || "-"}
                </td>

                <td
                  className="basic-photo-cell"
                  colSpan="2"
                  rowSpan="5"
                >
                  {student.profileImage ? (
                    <img
                      src={student.profileImage}
                      alt={student.name || "Profile"}
                    />
                  ) : (
                    <div className="basic-photo-placeholder">
                      写真
                    </div>
                  )}
                </td>

              </tr>


              {/* =================================================
                  ROW 2
              ================================================= */}

              <tr>

                <th>名前</th>

                <td colSpan="7">
                  {student.name
                    ? student.name.toUpperCase()
                    : "-"}
                </td>

              </tr>


              {/* =================================================
                  ROW 3
              ================================================= */}

              <tr>

                <th>生年月日</th>

<td className="birthday-value">
  {formatDate(
    student.dateOfBirth ||
    student.birthday
  )}
</td>

                <th>年齢</th>

                <td>
                  {calculateAge(
                    student.dateOfBirth ||
                    student.birthday
                  )} 歳
                </td>

                <th>民族</th>

                <td>
                  {student.ethnicity || "-"}
                </td>

                <th>性別</th>

                <td>
                  {student.gender || "-"}
                </td>

              </tr>


              {/* =================================================
                  ROW 4
              ================================================= */}

              <tr>

                <th>出身地</th>

                <td>
                  {student.birthPlace || "-"}
                </td>

               <th>視力</th>

<td className="vision-cell">
  <div className="vision-item">
    <span>右：</span>
    <span>{student.visionRight || "-"}</span>
  </div>

  <div className="vision-item">
    <span>左：</span>
    <span>{student.visionLeft || "-"}</span>
  </div>
</td>

                <th>身長</th>

                <td>
                  {student.height
                    ? `${student.height} cm`
                    : "-"}
                </td>

                <th>体重</th>

                <td>
                  {student.weight
                    ? `${student.weight} kg`
                    : "-"}
                </td>

              </tr>


              {/* ================================================= 
    ROW 5 
================================================= */}

<tr>

  <th>最終学歴</th>
<td>
  {student.finalEducation || "-"}
</td>

  <th>喫煙</th>

  <td>
    {student.smoking || "-"}
  </td>

  <th>飲酒</th>

  <td>
    {student.drinking || "-"}
  </td>

  <th>血液型</th>

  <td>
    {student.bloodType
      ? `${student.bloodType} 型`
      : "-"}
  </td>

</tr>

              {/* =================================================
                  ROW 6
              ================================================= */}

              <tr>

                <th>現住所</th>

                <td colSpan="5">
                  {student.address || "-"}
                </td>

                <th>宗教</th>

                <td>
                  {student.religion || "-"}
                </td>

                <th className="bottom-right-label">
                  訪日経験
                </th>

                <th className="bottom-right-label">
                  申請歴
                </th>

              </tr>


             {/* =================================================
    ROW 7
================================================= */}

<tr>

  <th>性格</th>

  <td colSpan="5">
    {student.personality || "-"}
  </td>

  <th>既婚状況</th>

  <td>
    {student.maritalStatus || "-"}
  </td>

  {/* 訪日経験 */}
  <td
    className="bottom-right-value yes-no-value"
    rowSpan="3"
  >
  <div className="yes-no-options">

  <div className="yes-no-option">
    <span>無</span>

    <input
      type="checkbox"
      checked={
        student.visitedJapan === "No" ||
        student.visitedJapan === "無"
      }
      readOnly
    />
  </div>

  <span className="yes-no-colon">:</span>

  <div className="yes-no-option">
    <span>有</span>

    <input
      type="checkbox"
      checked={
        student.visitedJapan === "Yes" ||
        student.visitedJapan === "有"
      }
      readOnly
    />
  </div>

</div>
  </td>

  {/* 申請歴 */}
  <td
    className="bottom-right-value yes-no-value"
    rowSpan="3"
  >
   <div className="yes-no-options">

  <div className="yes-no-option">
    <span>無</span>

    <input
      type="checkbox"
      checked={
        student.applicationHistory === "No" ||
        student.applicationHistory === "無"
      }
      readOnly
    />
  </div>

  <span className="yes-no-colon">:</span>

  <div className="yes-no-option">
    <span>有</span>

    <input
      type="checkbox"
      checked={
        student.applicationHistory === "Yes" ||
        student.applicationHistory === "有"
      }
      readOnly
    />
  </div>

</div>
  </td>

</tr>

             {/* =================================================
    ROW 8
================================================= */}

<tr>

  <th>趣味</th>

  <td colSpan="5">
    {student.hobby || "-"}
  </td>

  <th>日本語資格</th>

  <td className="japanese-level-cell">
    {student.jlptLevel ||
      student.level ||
      "-"}
  </td>

</tr>
             {/* =================================================
    ROW 9 - EMAIL / DRIVING LICENSE
================================================= */}

<tr>

  <th>メール</th>

  <td colSpan="5" className="profile-value">
    {student.email || "-"}
  </td>

  <th>運転免許</th>

  <td className="japanese-level-cell">
    {student.drivingLicense || "-"}
  </td>

</tr>

            </tbody>

          </table>

        </section>


       {/* =====================================================
    EDUCATION
===================================================== */}

<section className="resume-section">

  <h2>学歴</h2>

  {education.length > 0 ? (

    <div className="japanese-history-table">

      <div className="education-history-header">

        <div>入学年月</div>
        <div>卒業年月</div>
        <div>学校名</div>
        <div>教育レベル</div>

      </div>

      {education.map((edu, index) => {

        const countryMap = {
          "Myanmar / ミャンマー": "ミャンマー",
          "Japan / 日本": "日本",
          "Thailand / タイ": "タイ",
          "China / 中国": "中国",
          "South Korea / 韓国": "韓国",
          "Vietnam / ベトナム": "ベトナム",
          "Philippines / フィリピン": "フィリピン",
          "Indonesia / インドネシア": "インドネシア",
          "Nepal / ネパール": "ネパール",
          "India / インド": "インド",
          "Bangladesh / バングラデシュ": "バングラデシュ",
          "Other": "その他",
        };

        const ownershipMap = {
          "Public / 公立": "公立",
          "Private / 私立": "私立",
        };

       const educationLevelMap = {
      "小学校": "初等教育",
     "中学校": "中等教育",
     "高等学校": "高等教育",
     "大学": "高等教育",
    };

        const schoolNameDisplay = [
          countryMap[edu.country] || edu.country,
          ownershipMap[edu.schoolOwnership] ||
            edu.schoolOwnership,
          edu.city,
          edu.educationLevel,
        ]
          .filter(Boolean)
          .join("　");

        const educationLevelDisplay =
          educationLevelMap[edu.educationLevel] ||
          edu.educationLevel ||
          "-";

        const statusDisplay =
          educationStatusMap[edu.status] ||
          edu.status ||
          "";

        return (
          <div
            className="education-history-row"
            key={index}
          >

            <div>
              {formatYearMonth(
                edu.startYear,
                edu.startMonth
              )}
            </div>

            <div>
              {formatEndYearMonth(
                edu.endYear,
                edu.endMonth
              )}
            </div>

            <div className="long-text">
              {schoolNameDisplay ||
                edu.schoolName ||
                "-"}
            </div>

            <div className="long-text">
              {educationLevelDisplay}

              {statusDisplay && (
                <>
                  {" ［"}
                  {statusDisplay}
                  {"］"}
                </>
              )}
            </div>

          </div>
        );
      })}

    </div>

  ) : (

    <div className="empty-section">
      学歴情報はありません。
    </div>

  )}

</section>
        


        {/* =====================================================
            WORK HISTORY
        ===================================================== */}

        <section className="resume-section">

          <h2>職歴</h2>

          {workHistory.length > 0 ? (

            <div className="work-history-container">

              {workHistory.map((work, index) => (

                <div
                  className="work-history-block"
                  key={index}
                >

                  <div className="work-history-header">

                    <div>入社年月</div>
                    <div>退社年月</div>
                    <div>会社名</div>
                    <div>職種</div>
                    <div>MMK</div>
                    <div>JPY</div>

                  </div>


                  <div className="work-history-row">

                    <div>
                      {formatYearMonth(
                        work.startYear,
                        work.startMonth
                      )}
                    </div>

                    <div>
                      {formatEndYearMonth(
                        work.endYear,
                        work.endMonth
                      )}
                    </div>

                    <div className="long-text">
                      {work.company || "-"}
                    </div>

                    <div className="long-text">
                      {work.position || "-"}
                    </div>

                    <div>
                      {work.salaryMMK || "-"}
                    </div>

                    <div>
                      {work.salaryJPY
                        ? `¥${work.salaryJPY}`
                        : "-"}
                    </div>

                  </div>


                  <div className="work-description-row">

                    <div className="work-description-label">
                      仕事内容
                    </div>

                    <div className="work-description-value">
                      {work.description || "-"}
                    </div>

                  </div>

                </div>

              ))}

            </div>

          ) : (

            <div className="empty-section">
              職歴情報はありません။
            </div>

          )}

        </section>


        {/* =====================================================
            CERTIFICATE
        ===================================================== */}

        <section className="resume-section">

          <h2>資格・免許</h2>

          {certificates.length > 0 ? (

            <div className="certificate-history-table">

              <div className="certificate-history-header">

                <div>
                  資格・免許
                </div>

                <div>
                  取得年月
                </div>

              </div>


              {certificates.map(
                (certificate, index) => (

                  <div
                    className="certificate-history-row"
                    key={index}
                  >

                    <div className="long-text">
                      {certificate.name || "-"}
                    </div>

                    <div>
                      {formatCertificateDate(
                        certificate.year,
                        certificate.month
                      )}
                    </div>

                  </div>
                )
              )}

            </div>

          ) : (

            <div className="empty-section">
              資格・免許情報はありません。
            </div>

          )}

        </section>


        {/* =====================================================
            FAMILY
        ===================================================== */}

        <section className="resume-section">

          <h2>家族構成</h2>

          {family.length > 0 ? (

            <div className="family-table">

              <div className="family-table-header">

                <div>続柄</div>
                <div>氏名</div>
                <div>年齢</div>
                <div>職業</div>

              </div>


              {family.map(
                (member, index) => (

                  <div
                    className="family-row"
                    key={index}
                  >

                    <div>
                      {member.relation || "-"}
                    </div>

                    <div className="long-text">
                      {member.name || "-"}
                    </div>

                    <div>
                      {member.age || "-"}
                    </div>

                    <div className="long-text">
                      {member.job || "-"}
                    </div>

                  </div>

                )
              )}

            </div>

          ) : (

            <div className="empty-section">
              家族情報はありません။
            </div>

          )}

        </section>


        {/* =====================================================
            MOTIVATION
        ===================================================== */}

        <section className="resume-section">

          <h2>志望動機</h2>

          <div className="motivation-box">

            <p>
              {student.motivation || "-"}
            </p>

          </div>

        </section>


        {/* =====================================================
            FOOTER
        ===================================================== */}

        <div className="resume-footer">

          <span>
            Student ID: {student.id}
          </span>

          <span>
            Created:{" "}
            {student.createdDate
              ? new Date(
                  student.createdDate
                ).toLocaleDateString()
              : "-"}
          </span>

        </div>

      </div>

    </div>
  );
}

export default StudentDetail;