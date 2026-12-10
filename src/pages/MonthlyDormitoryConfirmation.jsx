
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import * as XLSX from "xlsx";
import {
  collection,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";

import { db, auth } from "../firebase/firebase";
import "./DormitoryManagement.css";

const DORMITORIES = ["41", "47", "51", "53", "92", "85"];

function getMyanmarMonth() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Yangon",
    year: "numeric",
    month: "2-digit",
  }).format(new Date());
}

function formatDate(value) {
  if (!value) return "-";

  const date = value.toDate
    ? value.toDate()
    : new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleDateString("en-GB");
}

function MonthlyDormitoryConfirmation() {
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [monthlyConfirmations, setMonthlyConfirmations] = useState([]);
  const [userRole, setUserRole] = useState("");
  const [leaderDormitoryIds, setLeaderDormitoryIds] = useState([]);

  const [loading, setLoading] = useState(true);
  const [monthlyLoading, setMonthlyLoading] = useState(true);
  const [error, setError] = useState("");
  const [monthlyError, setMonthlyError] = useState("");

  const [selectedMonth, setSelectedMonth] = useState(getMyanmarMonth());
  const [monthlyStatus, setMonthlyStatus] = useState("NotConfirmed");
  const [monthlyDormitoryFilter, setMonthlyDormitoryFilter] = useState("All");
  const [monthlySearch, setMonthlySearch] = useState("");

  useEffect(() => {
    let unsubscribeApplications = null;
    let unsubscribeConfirmations = null;
    let active = true;

    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      if (unsubscribeApplications) {
        unsubscribeApplications();
        unsubscribeApplications = null;
      }

      if (unsubscribeConfirmations) {
        unsubscribeConfirmations();
        unsubscribeConfirmations = null;
      }

      setLoading(true);
      setMonthlyLoading(true);
      setError("");
      setMonthlyError("");

      if (!currentUser) {
        setApplications([]);
        setMonthlyConfirmations([]);
        setLoading(false);
        setMonthlyLoading(false);
        setError("Please sign in again.");
        setMonthlyError("Please sign in again.");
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

        let applicationsQuery;
        let confirmationsQuery;

        if (role === "admin") {
          applicationsQuery = collection(db, "dormitoryApplications");
          confirmationsQuery = collection(db, "dormitoryMonthlyConfirmations");
          setMonthlyDormitoryFilter("All");
        } else if ((role === "teacher" || role === "dormitoryLeader") && assignedIds.length > 0) {
          applicationsQuery = query(
            collection(db, "dormitoryApplications"),
            where("dormitoryNumber", "in", assignedIds)
          );

          confirmationsQuery = query(
            collection(db, "dormitoryMonthlyConfirmations"),
            where("dormitoryNumber", "in", assignedIds)
          );

          setMonthlyDormitoryFilter(assignedIds[0]);
        } else {
          setApplications([]);
          setMonthlyConfirmations([]);
          setLoading(false);
          setMonthlyLoading(false);
          setError("You do not have permission to view dormitory records.");
          setMonthlyError("You do not have permission to view confirmation records.");
          return;
        }

        unsubscribeApplications = onSnapshot(
          applicationsQuery,
          (snapshot) => {
            if (!active) return;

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

        unsubscribeConfirmations = onSnapshot(
          confirmationsQuery,
          (snapshot) => {
            if (!active) return;

            const records = snapshot.docs.map((item) => ({
              ...item.data(),
              id: item.id,
            }));

            setMonthlyConfirmations(records);
            setMonthlyLoading(false);
            setMonthlyError("");
          },
          (err) => {
            console.error("Monthly confirmations error:", err);
            setMonthlyError("Unable to load monthly confirmation records.");
            setMonthlyLoading(false);
          }
        );
      } catch (err) {
        console.error("Monthly dormitory permission error:", err);
        setLoading(false);
        setMonthlyLoading(false);
        setError("Unable to verify your dormitory permissions.");
        setMonthlyError("Unable to verify your dormitory permissions.");
      }
    });

    return () => {
      active = false;
      unsubscribeAuth();

      if (unsubscribeApplications) unsubscribeApplications();
      if (unsubscribeConfirmations) unsubscribeConfirmations();
    };
  }, []);
  const monthlyStats = useMemo(() => {
    const approvedStudents = applications.filter(
      (item) => item.applicationStatus === "Approved"
    );

    const confirmedRecords = monthlyConfirmations.filter(
      (item) => item.month === selectedMonth
    );

    const confirmedIds = new Set(
      confirmedRecords.map((item) => item.studentId)
    );

    const confirmedStudents = approvedStudents.filter(
      (item) => confirmedIds.has(item.id)
    );

    return {
      total: approvedStudents.length,
      confirmed: confirmedStudents.length,
      notConfirmed:
        approvedStudents.length - confirmedStudents.length,
    };
  }, [applications, monthlyConfirmations, selectedMonth]);

  const monthlyRows = useMemo(() => {
    const approvedStudents = applications.filter(
      (item) => item.applicationStatus === "Approved"
    );

    const confirmationMap = new Map(
      monthlyConfirmations
        .filter((item) => item.month === selectedMonth)
        .map((item) => [item.studentId, item])
    );

    let rows = approvedStudents.map((student) => {
      const confirmation = confirmationMap.get(student.id);

      return {
        ...student,
        isConfirmed: Boolean(confirmation),
        confirmedAt: confirmation?.confirmedAt || null,
      };
    });

    rows = rows.filter((item) =>
      monthlyStatus === "Confirmed"
        ? item.isConfirmed
        : !item.isConfirmed
    );

    if (monthlyDormitoryFilter !== "All") {
      rows = rows.filter(
        (item) =>
          String(item.dormitoryNumber) === monthlyDormitoryFilter
      );
    }

    const keyword = monthlySearch.trim().toLowerCase();

    if (keyword) {
      rows = rows.filter((item) =>
        [
          item.name,
          item.nrcNumber,
          item.dormitoryNumber,
        ].some((value) =>
          String(value || "").toLowerCase().includes(keyword)
        )
      );
    }

    return rows;
  }, [
    applications,
    monthlyConfirmations,
    selectedMonth,
    monthlyStatus,
    monthlyDormitoryFilter,
    monthlySearch,
  ]);
  const exportToExcel = () => {
    const excelData = monthlyRows.map((item, index) => ({
      "No.": index + 1,
      "Name": item.name || "-",
      "NRC Number": item.nrcNumber || "-",
      "Dormitory Number": item.dormitoryNumber || "-",
      "Confirmation Status": item.isConfirmed
        ? "Confirmed"
        : "Not Confirmed",
      "Confirmed Date": item.isConfirmed
        ? formatDate(item.confirmedAt)
        : "-",
    }));

    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Monthly Confirmation"
    );

    XLSX.writeFile(
      workbook,
      `Dormitory_Confirmation_${selectedMonth}.xlsx`
    );
  };
  return (
    <div className="dormitory-management-page">
      <div className="dormitory-monthly-page-header">
        <button
          type="button"
          className="dormitory-monthly-back-button"
          onClick={() => navigate(userRole === "dormitoryLeader" ? "/dormitory-leader/dormitory" : "/dormitory")}
        >
          ← Back to Dormitory Management
        </button>

        <div>
          <h1>Monthly Dormitory Confirmation</h1>
          <p>Manage residents' monthly stay confirmations.</p>
        </div>
      </div>

      <div className="dormitory-monthly-section">
        <div className="dormitory-monthly-header">
          <div>
            <h2>Confirmation Overview</h2>
            <p>Check residents' monthly confirmation status.</p>
          </div>

          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          />
          <button
  type="button"
  className="dormitory-excel-export-button"
  onClick={exportToExcel}
>
  Export Excel
</button>
        </div>

        <div className="dormitory-monthly-stats">
          <div className="dormitory-monthly-stat">
            <span>Total Approved Residents</span>
            <strong>{monthlyStats.total}</strong>
          </div>

          <div className="dormitory-monthly-stat">
            <span>Confirmed</span>
            <strong>{monthlyStats.confirmed}</strong>
          </div>

          <div className="dormitory-monthly-stat">
            <span>Not Confirmed</span>
            <strong>{monthlyStats.notConfirmed}</strong>
          </div>
        </div>

        {error && (
          <div className="dormitory-error">{error}</div>
        )}

        {monthlyError && (
          <div className="dormitory-error">{monthlyError}</div>
        )}

        <div className="dormitory-monthly-filters">
          <div className="dormitory-monthly-tabs">
            <button
              type="button"
              className={
                monthlyStatus === "NotConfirmed" ? "active" : ""
              }
              onClick={() => setMonthlyStatus("NotConfirmed")}
            >
              Not Confirmed
            </button>

            <button
              type="button"
              className={
                monthlyStatus === "Confirmed" ? "active" : ""
              }
              onClick={() => setMonthlyStatus("Confirmed")}
            >
              Confirmed
            </button>
          </div>

          <input
            type="search"
            value={monthlySearch}
            onChange={(e) => setMonthlySearch(e.target.value)}
            placeholder="Search name or NRC..."
          />

          <select
            value={monthlyDormitoryFilter}
            onChange={(e) =>
              setMonthlyDormitoryFilter(e.target.value)
            }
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
        </div>

        {monthlyLoading || loading ? (
          <div className="dormitory-empty">
            Loading monthly confirmations...
          </div>
        ) : monthlyRows.length === 0 ? (
          <div className="dormitory-empty">
            No residents found for this category and month.
          </div>
        ) : (
          <div className="dormitory-table-wrapper">
            <table className="dormitory-table">
              <thead>
                <tr>
                  <th>No.</th>
                  <th>Name</th>
                  <th>NRC Number</th>
                  <th>Dormitory</th>
                  <th>Confirmation Status</th>
                  <th>Confirmed Date</th>
                </tr>
              </thead>

              <tbody>
                {monthlyRows.map((item, index) => (
                  <tr key={item.id}>
                    <td>{index + 1}</td>
                    <td className="dormitory-name-cell">
                      {item.name || "-"}
                    </td>
                    <td>{item.nrcNumber || "-"}</td>
                    <td>{item.dormitoryNumber || "-"}</td>
                    <td>
                      {item.isConfirmed
                        ? "Confirmed"
                        : "Not Confirmed"}
                    </td>
                    <td>
                      {item.isConfirmed
                        ? formatDate(item.confirmedAt)
                        : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default MonthlyDormitoryConfirmation;
