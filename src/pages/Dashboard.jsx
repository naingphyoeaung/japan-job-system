import "./Dashboard.css";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState({
    students: 0,
    jobs: 0,
    companies: 0,
    applications: 0,
  });

  useEffect(() => {
    const savedStudents = JSON.parse(
      localStorage.getItem("students") || "[]"
    );
    const savedJobs = JSON.parse(localStorage.getItem("jobs") || "[]");
    const savedCompanies = JSON.parse(
      localStorage.getItem("companies") || "[]"
    );
    const savedApplications = JSON.parse(
      localStorage.getItem("applications") || "[]"
    );

    setStudents(savedStudents);
    setStats({
      students: savedStudents.length,
      jobs: savedJobs.length,
      companies: savedCompanies.length,
      applications: savedApplications.length,
    });
  }, []);

  const handleDelete = (id) => {
    const updatedStudents = students.filter((student) => student.id !== id);
    setStudents(updatedStudents);
    setStats((prev) => ({ ...prev, students: updatedStudents.length }));
    localStorage.setItem("students", JSON.stringify(updatedStudents));
  };

  const handleEdit = (student) => {
    navigate("/students", { state: { editStudentId: student.id } });
  };

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>

      <div className="cards">
        <div className="card">
          <h2>{stats.students}</h2>
          <p>Students</p>
        </div>

        <div className="card">
          <h2>{stats.jobs}</h2>
          <p>Jobs</p>
        </div>

        <div className="card">
          <h2>{stats.companies}</h2>
          <p>Companies</p>
        </div>

        <div className="card">
          <h2>{stats.applications}</h2>
          <p>Applications</p>
        </div>
      </div>

      <div className="table-box">
        <div className="table-header">
          <h2>Recent Students</h2>
          <button
            type="button"
            className="view-all-btn"
            onClick={() => navigate("/students")}
          >
            View All
          </button>
        </div>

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
            {students.length === 0 ? (
              <tr>
                <td colSpan="5" className="empty-row">
                  No students yet. Add your first student from the Students page.
                </td>
              </tr>
            ) : (
              students.slice(0, 5).map((student) => (
                <tr key={student.id}>
                  <td>{student.name}</td>
                  <td>{student.phone || "-"}</td>
                  <td>{student.jlptLevel || student.level || "-"}</td>
                  <td>{student.desiredJob || "-"}</td>
                  <td className="action-buttons">
                    <button type="button" onClick={() => handleEdit(student)}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="delete-btn"
                      onClick={() => handleDelete(student.id)}
                    >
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
  );
}

export default Dashboard;
