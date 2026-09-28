import "./Dashboard.css";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  GraduationCap,
  BriefcaseBusiness,
  Building2,
  FileText,
  Trash2,
  ArrowRight,
  Search,
  Eye,
} from "lucide-react";

import {
  collection,
  getDocs,
  deleteDoc,
  doc,
} from "firebase/firestore";

import { db } from "../firebase/firebase";

function Dashboard() {
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");

  const [stats, setStats] = useState({
    students: 0,
    jobs: 0,
    companies: 0,
    applications: 0,
  });

  // ==========================================
  // LOAD STUDENTS FROM FIREBASE
  // ==========================================
  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const studentsSnapshot = await getDocs(
          collection(db, "jobStudents")
        );

        const firebaseStudents = studentsSnapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));

        setStudents(firebaseStudents);

        setStats({
          students: firebaseStudents.length,
          jobs: 0,
          companies: 0,
          applications: 0,
        });

        console.log(
          "Dashboard students loaded:",
          firebaseStudents
        );
      } catch (error) {
        console.error(
          "Error loading Dashboard data:",
          error
        );
      }
    };

    loadDashboardData();
  }, []);

  // ==========================================
  // DELETE STUDENT
  // ==========================================
  const handleDelete = async (id) => {
    try {
      await deleteDoc(
        doc(db, "jobStudents", String(id))
      );

      const updatedStudents = students.filter(
        (student) =>
          String(student.id) !== String(id)
      );

      setStudents(updatedStudents);

      setStats((prev) => ({
        ...prev,
        students: updatedStudents.length,
      }));

      console.log("Student deleted successfully");
    } catch (error) {
      console.error(
        "Error deleting student:",
        error
      );
    }
  };

  // ==========================================
  // VIEW STUDENT DETAIL
  // ==========================================
  const handleView = (student) => {
    navigate(`/student/${student.id}`);
  };

  // ==========================================
  // SEARCH
  // ==========================================
  const query = search.trim().toLowerCase();

  const recentStudents = students
    .filter((student) => {
      if (!query) return true;

      const name = String(
        student.name || ""
      ).toLowerCase();

      const phone = String(
        student.phone || ""
      ).toLowerCase();

      const jlpt = String(
        student.jlptLevel ||
          student.level ||
          ""
      ).toLowerCase();

      const job = String(
        student.desiredJob || ""
      ).toLowerCase();

      return (
        name.includes(query) ||
        phone.includes(query) ||
        jlpt.includes(query) ||
        job.includes(query)
      );
    })
    .slice(0, 5);

  // ==========================================
  // TODAY
  // ==========================================
  const todayLabel = new Date().toLocaleDateString(
    "en-US",
    {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    }
  );

  return (
    <div className="dashboard">

      {/* ======================================
          HEADER
      ====================================== */}
      <header className="dashboard-header">
        <div className="dashboard-header-copy">
        </div>

        <div className="dashboard-header-meta">
          <span>{todayLabel}</span>
        </div>
      </header>

      {/* ======================================
          STAT CARDS
      ====================================== */}
      <div className="cards">

        {/* STUDENTS */}
        <button
          type="button"
          className="card card-students"
          onClick={() => navigate("/students")}
        >
          <span className="card-icon">
            <GraduationCap size={22} />
          </span>

          <h2>{stats.students}</h2>

          <p>Students</p>
        </button>

        {/* JOBS */}
        <button
          type="button"
          className="card card-jobs"
          onClick={() => navigate("/jobs")}
        >
          <span className="card-icon">
            <BriefcaseBusiness size={22} />
          </span>

          <h2>{stats.jobs}</h2>

          <p>Jobs</p>
        </button>

        {/* COMPANIES */}
        <button
          type="button"
          className="card card-companies"
          onClick={() => navigate("/companies")}
        >
          <span className="card-icon">
            <Building2 size={22} />
          </span>

          <h2>{stats.companies}</h2>

          <p>Companies</p>
        </button>

        {/* APPLICATIONS */}
        <button
          type="button"
          className="card card-applications"
          onClick={() =>
            navigate("/applications")
          }
        >
          <span className="card-icon">
            <FileText size={22} />
          </span>

          <h2>{stats.applications}</h2>

          <p>Applications</p>
        </button>
      </div>

      {/* ======================================
          RECENT STUDENTS
      ====================================== */}
      <div className="table-box">

        <div className="table-header">

          <div className="table-header-copy">
            <h2>Recent Students</h2>

            <p>
              Latest records from the student list
            </p>
          </div>

          <div className="table-header-actions">

            {/* SEARCH */}
            <label className="dashboard-search">
              <Search size={16} />

              <input
                type="search"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search name, phone, JLPT..."
                aria-label="Search recent students"
              />
            </label>

            {/* VIEW ALL */}
            <button
              type="button"
              className="view-all-btn"
              onClick={() =>
                navigate("/students")
              }
            >
              View All

              <ArrowRight size={15} />
            </button>
          </div>
        </div>

        {/* ====================================
            TABLE
        ==================================== */}
        <div className="table-scroll">
          <table>

            <thead>
              <tr>
                <th>Name</th>
                <th>Phone</th>
                <th>JLPT</th>
                <th>Desired Job</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {/* NO STUDENTS */}
              {recentStudents.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="empty-row"
                  >
                    {students.length === 0
                      ? "No students yet. Add your first student from the Students page."
                      : "No students match your search."}
                  </td>
                </tr>
              ) : (

                /* STUDENTS */
                recentStudents.map((student) => (
                  <tr key={student.id}>

                    {/* NAME */}
                    <td>
                      {student.name || "-"}
                    </td>

                    {/* PHONE */}
                    <td>
                      {student.phone || "-"}
                    </td>

                    {/* JLPT */}
                    <td>
                      <span className="jlpt-badge">
                        {student.jlptLevel ||
                          student.level ||
                          "-"}
                      </span>
                    </td>

                    {/* DESIRED JOB */}
                    <td>
                      {student.desiredJob || "-"}
                    </td>

                    {/* ACTION */}
                    <td className="action-buttons">

                      {/* VIEW */}
                      <button
                        type="button"
                        onClick={() =>
                          handleView(student)
                        }
                      >
                        <Eye size={13} />
                        View
                      </button>

                      {/* DELETE */}
                      <button
                        type="button"
                        className="delete-btn"
                        onClick={() =>
                          handleDelete(student.id)
                        }
                      >
                        <Trash2 size={13} />
                        Delete
                      </button>

                    </td>
                  </tr>
                ))
              )}

            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;