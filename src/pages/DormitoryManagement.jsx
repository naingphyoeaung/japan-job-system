
import { useEffect, useMemo, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { Link } from "react-router-dom";
import { collection, onSnapshot, query, where } from "firebase/firestore";

import { db, auth } from "../firebase/firebase";
import "./DormitoryManagement.css";
import nrcData from "../data/nrc.json";
 
const API_BASE_URL = (
  import.meta.env.VITE_BACKEND_URL ||
  "https://japan-job-system-backend-production.up.railway.app"
).replace(/\/$/, "");

const nrcStates = Array.from(
  new Map(
    nrcData.map((item) => [
      item.state_code,
      {
        code: item.state_code,
        name: item.state_mm,
      },
    ])
  ).values()
).sort((a, b) => Number(a.code) - Number(b.code));
const DORMITORIES = ["41", "47", "51", "53", "92", "85"];

const STATUS_TABS = [
  { value: "Pending", label: "Pending Applications" },
  { value: "Approved", label: "Approved Students" },
  { value: "Rejected", label: "Rejected Applications" },
];

function formatDate(value) {
  if (!value) return "-";

  const date = value.toDate
    ? value.toDate()
    : new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleDateString("en-GB");
}
function escapeHtml(value) {
  return String(value ?? "-").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);
}

function exportDormitoryPdf(applications, dormitoryNumber) {
  if (!dormitoryNumber || dormitoryNumber === "All") {
    alert("Please select a dormitory first.");
    return;
  }

  const approvedStudents = applications
    .filter(
      (item) =>
        item.applicationStatus === "Approved" &&
        String(item.dormitoryNumber) === String(dormitoryNumber)
    )
    .sort((a, b) =>
      String(a.name || "").localeCompare(String(b.name || ""))
    );

  if (approvedStudents.length === 0) {
    alert(`No approved students found in Dormitory ${dormitoryNumber}.`);
    return;
  }

  const rows = approvedStudents.map((item, index) => `
    <tr>
      <td>${index + 1}</td>
      <td>${escapeHtml(item.name)}</td>
      <td>${escapeHtml(item.age)}</td>
      <td>${escapeHtml(item.dateOfBirth)}</td>
      <td>${escapeHtml(
        item.nrcNumber
          ? item.nrcNumber.replace(
              /^(\d+)\/([^/]+)\/([^/]+)\/(\d+)$/,
              "$1/$2($3)$4"
            )
          : "-"
      )}</td>
      <td>${escapeHtml(item.fatherName)}</td>
      <td>${escapeHtml(item.motherName)}</td>
      <td>${escapeHtml(item.ethnicity)}</td>
      <td>${escapeHtml(item.religion)}</td>
      <td>${escapeHtml(item.occupation)}</td>
      <td>${escapeHtml(item.originRegion)}</td>
      <td>${escapeHtml(item.dormitoryNumber)}</td>
      <td>${escapeHtml(formatDate(item.submittedAt))}</td>
    </tr>
  `).join("");

  const printWindow = window.open("", "_blank");

  if (!printWindow) {
    alert("Please allow pop-ups to export the PDF.");
    return;
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <title>Dormitory ${dormitoryNumber} - Approved Students</title>
        
<style>
  
@page {
  size: A4 landscape;
  margin: 8mm;
}

* {
  box-sizing: border-box;
}

body {
  font-family: "Noto Sans Myanmar", "Myanmar Text",
    "Pyidaungsu", sans-serif;
  color: #000000;
  font-weight: 600;
  margin: 0;
}

h1 {
  text-align: center;
  font-size: 22px;
  font-weight: 900;
  color: #000000;
  margin: 0 0 8px;
}

.info {
  text-align: center;
  margin-bottom: 14px;
  font-size: 13px;
  font-weight: 800;
  color: #000000;
}

table {
  width: 100%;
  max-width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  box-sizing: border-box;
}

th,
td {
  box-sizing: border-box;
  min-width: 0;
  max-width: 0;
  padding: 3px 2px;
  overflow-wrap: anywhere;
  word-break: normal;
}

th,
td {
  border: 1px solid #000000;
  padding: 4px 5px;
  vertical-align: middle;
  font-size: 9px;
  font-weight: 700;
  color: #000000;
  overflow-wrap: break-word;
  word-break: normal;
  line-height: 1.25;
}

/* Table headings - Center */
th {
  text-align: center;
}

/* Student information - Left */
td {
  text-align: left;
}
  /* No., Age, Dormitory - Center */
th:nth-child(1),
td:nth-child(1),
th:nth-child(3),
td:nth-child(3),
th:nth-child(12),
td:nth-child(12) {
  text-align: center;
}

th {
  background: #dbeafe;
  color: #000000;
  font-size: 8px;
  font-weight: 900;
  -webkit-text-stroke: 0.15px #000000;
  padding: 5px 3px;
  line-height: 1.2;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}

tbody tr:nth-child(even) {
  background: #f1f5f9;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}

thead {
  display: table-header-group;
}

tr {
  break-inside: avoid;
  page-break-inside: avoid;
}

@media screen {
  body {
    padding: 20px;
  }

  .print-button {
    display: block;
    margin: 0 auto 20px;
    padding: 10px 24px;
    background: #2563eb;
    color: #ffffff;
    border: 0;
    border-radius: 7px;
    cursor: pointer;
    font-size: 14px;
    font-weight: 800;
  }
}

@media print {
  .print-button {
    display: none;
  }
}

</style>

      </head>

      <body>
        <button class="print-button" onclick="window.print()">
          Print / Save as PDF
        </button>

        <h1>Dormitory ${escapeHtml(dormitoryNumber)} - Approved Students</h1>

        <div class="info">
  Total Approved Students: ${approvedStudents.length}
  &nbsp; | &nbsp;
  Date: ${escapeHtml(new Date().toLocaleDateString("en-GB"))}
</div>

<table>
  <colgroup>
  <col style="width: 3%" />
  <col style="width: 12%" />
  <col style="width: 4%" />
  <col style="width: 6%" />
  <col style="width: 11%" />
  <col style="width: 10%" />
  <col style="width: 11%" />
  <col style="width: 5%" />
  <col style="width: 7%" />
  <col style="width: 6%" />
  <col style="width: 15%" />
  <col style="width: 5%" />
  <col style="width: 6%" />
</colgroup>
  <thead>
    <tr>
      <th>No.</th>
      <th>Name</th>
      <th>Age</th>
      <th>Date of Birth</th>
      <th>NRC Number</th>
      <th>Father Name</th>
      <th>Mother Name</th>
      <th>Ethnicity</th>
      <th>Religion</th>
      <th>Occupation</th>
      <th>Origin Region</th>
      <th>Dormitory</th>
      <th>Submitted Date</th>
    </tr>
  </thead>

  <tbody>${rows}</tbody>
</table>
      </body>
    </html>
  `);

  printWindow.document.close();
}
function parseNrc(value = "") {
  const newFormat = value.match(
    /^(\d+)\/([^/(]+)\(([^)]+)\)(\d{6})$/
  );

  if (newFormat) {
    return {
      stateCode: newFormat[1],
      townshipCode: newFormat[2],
      citizenType: newFormat[3],
      serial: newFormat[4],
    };
  }

  const oldFormat = value.match(
    /^(\d+)\/([^/]+)\/([^/]+)\/(\d{6})$/
  );

  if (oldFormat) {
    return {
      stateCode: oldFormat[1],
      townshipCode: oldFormat[2],
      citizenType: oldFormat[3],
      serial: oldFormat[4],
    };
  }

  return {
    stateCode: "",
    townshipCode: "",
    citizenType: "",
    serial: "",
  };
}

function DormitoryManagement() {
  const [applications, setApplications] = useState([]);
  const [userRole, setUserRole] = useState("");
  const [leaderDormitoryIds, setLeaderDormitoryIds] = useState([]);
  const [activeStatus, setActiveStatus] = useState("Pending");
  const [dormitoryFilter, setDormitoryFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [error, setError] = useState("");
  const [editingApplication, setEditingApplication] = useState(null);
const [editForm, setEditForm] = useState({});
const [deletingId, setDeletingId] = useState("");
const [editNrcStateCode, setEditNrcStateCode] = useState("");
const [editNrcTownshipCode, setEditNrcTownshipCode] = useState("");
const [editNrcCitizenType, setEditNrcCitizenType] = useState("");
const [editNrcSerial, setEditNrcSerial] = useState("");
const editFilteredTownships = nrcData.filter(
  (item) => item.state_code === editNrcStateCode
);

const editNrcNumber =
  editNrcStateCode &&
  editNrcTownshipCode &&
  editNrcCitizenType &&
  editNrcSerial.length === 6
    ? `${editNrcStateCode}/${editNrcTownshipCode}(${editNrcCitizenType})${editNrcSerial}`
    : "";

  useEffect(() => {
    let unsubscribeSnapshot = null;
    let active = true;

    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      if (unsubscribeSnapshot) {
        unsubscribeSnapshot();
        unsubscribeSnapshot = null;
      }

      if (!currentUser) {
        setLoading(false);
        setError("Please sign in again.");
        return;
      }

      try {
        const tokenResult = await currentUser.getIdTokenResult(true);
        if (!active) return;

        const role = tokenResult.claims.role || "";
        const assignedIds =
          role === "dormitoryLeader"
            ? [String(tokenResult.claims.dormitoryNumber || "")].filter(
                (id) => DORMITORIES.includes(id)
              )
            : Array.isArray(tokenResult.claims.dormitoryIds)
              ? tokenResult.claims.dormitoryIds
                  .map(String)
                  .filter((id) => DORMITORIES.includes(id))
              : [];

        setUserRole(role);
        setLeaderDormitoryIds(assignedIds);
        setLoading(true);
        setError("");

        let applicationsQuery;

        if (role === "admin") {
          applicationsQuery = collection(db, "dormitoryApplications");
          setDormitoryFilter("All");
        } else if (
          (role === "teacher" || role === "dormitoryLeader") &&
          assignedIds.length > 0
        ) {
          applicationsQuery = query(
            collection(db, "dormitoryApplications"),
            where("dormitoryNumber", "in", assignedIds)
          );
          setDormitoryFilter(assignedIds[0]);
        } else {
          setApplications([]);
          setLoading(false);
          setError("You do not have permission to view dormitory records.");
          return;
        }

        unsubscribeSnapshot = onSnapshot(
          applicationsQuery,
          (snapshot) => {
            const records = snapshot.docs.map((item) => ({
              ...item.data(),
              id: item.id,
            }));

            setApplications(records);
            setLoading(false);
            setError("");
          },
          (err) => {
            console.error("Dormitory applications error:", err);
            setError("Unable to load dormitory applications.");
            setLoading(false);
          }
        );
      } catch (err) {
        console.error("Dormitory role loading error:", err);
        setLoading(false);
        setError("Unable to verify your dormitory permissions.");
      }
    });

    return () => {
      active = false;
      unsubscribeAuth();
      if (unsubscribeSnapshot) unsubscribeSnapshot();
    };
  }, []);

  const statusCounts = useMemo(() => {
    return {
      Pending: applications.filter(
        (item) => item.applicationStatus === "Pending"
      ).length,
      Approved: applications.filter(
        (item) => item.applicationStatus === "Approved"
      ).length,
      Rejected: applications.filter(
        (item) => item.applicationStatus === "Rejected"
      ).length,
    };
  }, [applications]);

  const filteredApplications = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return applications
      .filter(
        (item) => item.applicationStatus === activeStatus
      )
      .filter(
        (item) =>
          dormitoryFilter === "All" ||
          item.dormitoryNumber === dormitoryFilter
      )
      .filter((item) => {
        if (!keyword) return true;

        const searchableText = [
          item.name,
          item.nrcNumber,
          item.fatherName,
          item.motherName,
          item.occupation,
          item.originRegion,
          item.dormitoryNumber,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return searchableText.includes(keyword);
      })
      .sort((a, b) => {
        const dateA = a.submittedAt?.toMillis?.() || 0;
        const dateB = b.submittedAt?.toMillis?.() || 0;
        return dateB - dateA;
      });
  }, [applications, activeStatus, dormitoryFilter, search]);

  const openEditModal = (application) => {
  const nrc = parseNrc(application.nrcNumber);

  setEditingApplication(application);

  setEditForm({
    name: application.name || "",
    dateOfBirth: application.dateOfBirth || "",
    fatherName: application.fatherName || "",
    motherName: application.motherName || "",
    ethnicity: application.ethnicity || "",
    religion: application.religion || "",
    occupation: application.occupation || "",
    originRegion: application.originRegion || "",
    dormitoryNumber: application.dormitoryNumber || "",
  });

  setEditNrcStateCode(nrc.stateCode);
  setEditNrcTownshipCode(nrc.townshipCode);
  setEditNrcCitizenType(nrc.citizenType);
  setEditNrcSerial(nrc.serial);

  setError("");
};

const handleEditChange = (e) => {
  const { name, value } = e.target;

  setEditForm((prev) => ({
    ...prev,
    [name]: value,
  }));
};  

const saveEditedApplication = async (e) => {
  e.preventDefault();

  if (!editNrcNumber) {
    setError("Please complete all NRC information.");
    return;
  }

  if (!editForm.dormitoryNumber) {
    setError("Please select a dormitory number.");
    return;
  }

  const birth = new Date(`${editForm.dateOfBirth}T00:00:00`);
  const today = new Date();

  if (
    !editForm.dateOfBirth ||
    Number.isNaN(birth.getTime()) ||
    birth > today
  ) {
    setError("Please enter a valid date of birth.");
    return;
  }

  try {
    setUpdatingId(editingApplication.id);
    setError("");

    const currentUser = auth.currentUser;

    if (!currentUser) {
      throw new Error("Please log in again.");
    }

    const token = await currentUser.getIdToken();

    const response = await fetch(
      `${API_BASE_URL}/api/dormitory/${encodeURIComponent(editingApplication.id)}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: editForm.name.trim(),
          dateOfBirth: editForm.dateOfBirth,
          fatherName: editForm.fatherName.trim(),
          motherName: editForm.motherName.trim(),
          nrcNumber: editNrcNumber,
          ethnicity: editForm.ethnicity.trim(),
          religion: editForm.religion.trim(),
          occupation: editForm.occupation.trim(),
          originRegion: editForm.originRegion.trim(),
          dormitoryNumber: editForm.dormitoryNumber,
        }),
      }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Unable to save changes.");
    }

    setEditingApplication(null);
    setEditForm({});
  } catch (err) {
    console.error("Dormitory edit error:", err);
    setError(err.message || "Unable to save changes. Please try again.");
  } finally {
    setUpdatingId("");
  }
};

const deleteApplication = async (application) => {
  const confirmed = window.confirm(
    `Are you sure you want to permanently delete ${application.name} and all related payment records and history? This action cannot be undone.`
  );

  if (!confirmed) return;

  try {
    setDeletingId(application.id);
    setError("");

    const currentUser = auth.currentUser;

    if (!currentUser) {
      throw new Error("Please log in again.");
    }

    const token = await currentUser.getIdToken();

    const response = await fetch(
      `${API_BASE_URL}/api/dormitory/${encodeURIComponent(application.id)}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Unable to delete application.");
    }
  } catch (err) {
    console.error("Dormitory delete error:", err);
    setError(err.message || "Unable to delete this application. Please try again.");
  } finally {
    setDeletingId("");
  }
};


  
const changeStatus = async (application, newStatus) => {
  const actionText =
    newStatus === "Approved" ? "approve" : "reject";

  const confirmed = window.confirm(
    `Are you sure you want to ${actionText} ${application.name}?`
  );

  if (!confirmed) return;

  try {
    setUpdatingId(application.id);
    setError("");

    const currentUser = auth.currentUser;

    if (!currentUser) {
      throw new Error("Please log in again.");
    }

    const token = await currentUser.getIdToken();

    const response = await fetch(
      `${API_BASE_URL}/api/dormitory/${encodeURIComponent(
        application.id
      )}/status`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          applicationStatus: newStatus,
        }),
      }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(
        result.message || "Unable to update application."
      );
    }

  } catch (err) {
    console.error("Status update error:", err);

    setError(
      err.message ||
        "Unable to update the application. Please try again."
    );
  } finally {
    setUpdatingId("");
  }
};


  return (
    <div className="dormitory-management-page">
      <div className="dormitory-management-header">
        <div>
          <h1>Dormitory Management</h1>
          <p>
            Review and manage monthly dormitory guest applications.
          </p>
        </div>

        <div className="dormitory-total-card">
          <span>Total Applications</span>
          <strong>{applications.length}</strong>
        </div>
        <Link
  to={userRole === "dormitoryLeader" ? "/dormitory-leader/monthly-confirmation" : "/dormitory/monthly-confirmation"}
  className="dormitory-monthly-open-button"
>
  Monthly Confirmation →
</Link>
      </div>

      <div className="dormitory-status-cards">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            className={`dormitory-status-card ${
              activeStatus === tab.value ? "active" : ""
            }`}
            onClick={() => setActiveStatus(tab.value)}
          >
            <span>{tab.label}</span>
            <strong>{statusCounts[tab.value]}</strong>
          </button>
        ))}
      </div>
      

      <div className="dormitory-list-panel">
        <div className="dormitory-list-heading">
          <div>
            <h2>{STATUS_TABS.find(
              (tab) => tab.value === activeStatus
            )?.label}</h2>
            <p>
              {filteredApplications.length} record(s) found
            </p>
          </div>
        </div>

        <div className="dormitory-filters">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, NRC, occupation..."
          />

         <select
  value={dormitoryFilter}
  onChange={(e) => setDormitoryFilter(e.target.value)}
>
  {userRole === "admin" && (
    <option value="All">All Dormitories</option>
  )}
  {(userRole === "admin" ? DORMITORIES : leaderDormitoryIds).map((number) => (
    <option key={number} value={number}>
      Dormitory {number}
    </option>
  ))}
</select>

<button
  type="button"
  className="dormitory-export-button"
  disabled={dormitoryFilter === "All" || loading}
  onClick={() =>
    exportDormitoryPdf(applications, dormitoryFilter)
  }
>
  Export Approved PDF
</button>
        </div>

        {error && (
          <div className="dormitory-error">{error}</div>
        )}

        {loading ? (
          <div className="dormitory-empty">
            Loading applications...
          </div>
        ) : filteredApplications.length === 0 ? (
          <div className="dormitory-empty">
            No applications found.
          </div>
        ) : (
          <div className="dormitory-table-wrapper">
            <table className="dormitory-table">
              <thead>
                <tr>
                  <th>No.</th>
                  <th>Name</th>
                  <th>Age</th>
                  <th>Date of Birth</th>
                  <th>NRC Number</th>
                  <th>Father Name</th>
                  <th>Mother Name</th>
                  <th>Ethnicity</th>
                  <th>Religion</th>
                  <th>Occupation</th>
                  <th>Origin Region</th>
                  <th>Dormitory</th>
                  <th>Submitted Date</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredApplications.map((item, index) => (
                  <tr key={item.id}>
                    <td>{index + 1}</td>
                    <td className="dormitory-name-cell">
                      {item.name || "-"}
                    </td>
                    <td>{item.age ?? "-"}</td>
                    <td>{item.dateOfBirth || "-"}</td>
                   <td>
  {item.nrcNumber
    ? item.nrcNumber.replace(
        /^(\d+)\/([^/]+)\/([^/]+)\/(\d+)$/,
        "$1/$2($3)$4"
      )
    : "-"}
</td>
                    <td>{item.fatherName || "-"}</td>
                    <td>{item.motherName || "-"}</td>
                    <td>{item.ethnicity || "-"}</td>
                    <td>{item.religion || "-"}</td>
                    <td>{item.occupation || "-"}</td>
                    <td>{item.originRegion || "-"}</td>
                    <td>
                      <span className="dormitory-number-badge">
                        {item.dormitoryNumber || "-"}
                      </span>
                    </td>
                    <td>{formatDate(item.submittedAt)}</td>

                    <td>
  <div className="dormitory-action-buttons">

    <button
      type="button"
      className="dormitory-edit-button"
      onClick={() => openEditModal(item)}
    >
      Edit
    </button>

    {userRole === "admin" && (
    <button
      type="button"
      className="dormitory-delete-button"
      disabled={deletingId === item.id}
      onClick={() => deleteApplication(item)}
    >
      {deletingId === item.id ? "Deleting..." : "Delete"}
    </button>
    )}

    {activeStatus === "Pending" && (
      <>
        <button
          type="button"
          className="dormitory-approve-button"
          disabled={updatingId === item.id}
          onClick={() => changeStatus(item, "Approved")}
        >
          {updatingId === item.id ? "Please wait..." : "Approve"}
        </button>

        <button
          type="button"
          className="dormitory-reject-button"
          disabled={updatingId === item.id}
          onClick={() => changeStatus(item, "Rejected")}
        >
          Reject
        </button>
      </>
    )}

  </div>
</td>
                   
                  </tr>
                ))}
        </tbody>
      </table>
    </div>
  )}
</div>

{editingApplication && (
  <div className="dormitory-modal-overlay">
    <div className="dormitory-edit-modal">
      <div className="dormitory-modal-header">
        <h2>Edit Dormitory Information</h2>
        <button
          type="button"
          onClick={() => setEditingApplication(null)}
        >
          ×
        </button>
      </div>

      <form onSubmit={saveEditedApplication}>
        <div className="dormitory-edit-grid">
          <div>
            <label>အမည် *</label>
            <input
              name="name"
              value={editForm.name || ""}
              onChange={handleEditChange}
              required
            />
          </div>

          <div>
            <label>မွေးသက္ကရာဇ် *</label>
            <input
              type="date"
              name="dateOfBirth"
              value={editForm.dateOfBirth || ""}
              max={new Date().toISOString().split("T")[0]}
              onChange={handleEditChange}
              required
            />
          </div>

          <div>
            <label>အဖအမည် *</label>
            <input
              name="fatherName"
              value={editForm.fatherName || ""}
              onChange={handleEditChange}
              required
            />
          </div>

          <div>
            <label>အမိအမည် *</label>
            <input
              name="motherName"
              value={editForm.motherName || ""}
              onChange={handleEditChange}
              required
            />
          </div>

          <div className="dormitory-edit-full">
            <label>မှတ်ပုံတင်နံပါတ် *</label>

            <div className="dormitory-edit-nrc">
              <select
                value={editNrcStateCode}
                onChange={(e) => {
                  setEditNrcStateCode(e.target.value);
                  setEditNrcTownshipCode("");
                }}
                required
              >
                <option value="">တိုင်း/ပြည်နယ်</option>
                {nrcStates.map((state) => (
                  <option key={state.code} value={state.code}>
                    {state.code} - {state.name}
                  </option>
                ))}
              </select>

              <select
                value={editNrcTownshipCode}
                onChange={(e) =>
                  setEditNrcTownshipCode(e.target.value)
                }
                disabled={!editNrcStateCode}
                required
              >
                <option value="">မြို့နယ်</option>
                {editFilteredTownships.map((township, index) => (
                  <option
                    key={`${township.state_code}-${township.township_code_mm}-${index}`}
                    value={township.township_code_mm}
                  >
                    {township.township_code_mm} - {township.township_mm[0]}
                  </option>
                ))}
              </select>

              <select
                value={editNrcCitizenType}
                onChange={(e) =>
                  setEditNrcCitizenType(e.target.value)
                }
                required
              >
                <option value="">အမျိုးအစား</option>
                <option value="နိုင်">နိုင်</option>
                <option value="ဧည့်">ဧည့်</option>
                <option value="ပြု">ပြု</option>
              </select>

              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={editNrcSerial}
                onChange={(e) =>
                  setEditNrcSerial(
                    e.target.value.replace(/\D/g, "").slice(0, 6)
                  )
                }
                placeholder="နံပါတ် ၆ လုံး"
                required
              />
            </div>

            <small>
              {editNrcNumber || "NRC အချက်အလက် အပြည့်အစုံ ရွေးပါ။"}
            </small>
          </div>

          <div>
            <label>လူမျိုး *</label>
            <input
              name="ethnicity"
              value={editForm.ethnicity || ""}
              onChange={handleEditChange}
              required
            />
          </div>

          <div>
            <label>ဘာသာ *</label>
            <select
              name="religion"
              value={editForm.religion || ""}
              onChange={handleEditChange}
              required
            >
              <option value="">ဘာသာ ရွေးချယ်ပါ</option>
              <option value="ဗုဒ္ဓဘာသာ">ဗုဒ္ဓဘာသာ</option>
              <option value="ခရစ်ယာန်ဘာသာ">ခရစ်ယာန်ဘာသာ</option>
              <option value="အစ္စလာမ်ဘာသာ">အစ္စလာမ်ဘာသာ</option>
              <option value="ဟိန္ဒူဘာသာ">ဟိန္ဒူဘာသာ</option>
              <option value="အခြား">အခြား</option>
            </select>
          </div>

          <div>
            <label>အလုပ်အကိုင် *</label>
            <input
              name="occupation"
              value={editForm.occupation || ""}
              onChange={handleEditChange}
              required
            />
          </div>

          <div>
            <label>လာရောက်သည့်ဒေသ *</label>
            <input
              name="originRegion"
              value={editForm.originRegion || ""}
              onChange={handleEditChange}
              required
            />
          </div>

          <div>
            <label>အဆောင်နံပါတ် *</label>
            <select
              name="dormitoryNumber"
              value={editForm.dormitoryNumber || ""}
              onChange={handleEditChange}
              required
              disabled={userRole === "dormitoryLeader"}
            >
              <option value="">အဆောင် ရွေးချယ်ပါ</option>
              {DORMITORIES.map((number) => (
                <option key={number} value={number}>
                  အဆောင် {number}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div className="dormitory-error">{error}</div>
        )}

        <div className="dormitory-modal-actions">
          <button
            type="button"
            onClick={() => setEditingApplication(null)}
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={updatingId === editingApplication.id}
          >
            {updatingId === editingApplication.id
              ? "Saving..."
              : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  </div>
)}

    </div>
  );
}

export default DormitoryManagement;
