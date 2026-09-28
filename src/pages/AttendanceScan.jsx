import { useNavigate } from "react-router-dom";
import "./AttendanceScan.css";

function AttendanceScan() {
  const navigate = useNavigate();

  return (
    <div className="attendance-scan-page">
      <div className="attendance-scan-header">
        <div>
          <h1>QR Scan</h1>
          <p>
            Select the attendance scanning option.
          </p>
        </div>
      </div>

      <div className="attendance-scan-menu">
        <div className="scan-menu-card">
          <div className="scan-menu-icon">
            QR
          </div>

          <div className="scan-menu-content">
            <h2>Class Leader Scan</h2>

            <p>
              Class leaders can scan each student's QR code
              to record attendance.
            </p>

            <button
              type="button"
              className="start-scan-button"
              onClick={() =>
                navigate("/attendance/scan/leader")
              }
            >
              Open Scanner
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AttendanceScan;