import { useState } from "react";
import { signOut } from "firebase/auth";
import { auth } from "../firebase/firebase";
import { KeyRound, Lock, CheckCircle, AlertCircle } from "lucide-react";
import "./DormitoryLeaderPassword.css";

const API_BASE_URL = (
  import.meta.env.VITE_BACKEND_URL ||
  "https://japan-job-system-backend-production.up.railway.app"
).replace(/\/$/, "");

function DormitoryLeaderPassword() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setSuccess(false);

    if (newPassword.length < 10 || newPassword.length > 128) {
      setMessage("New password must be 10-128 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage("New passwords do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setMessage("New password must be different from the current password.");
      return;
    }

    try {
      setLoading(true);

      const user = auth.currentUser;
      if (!user) throw new Error("Please sign in again.");

      const token = await user.getIdToken();

      const response = await fetch(
        `${API_BASE_URL}/api/dormitory-leader-accounts/me/password`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ currentPassword, newPassword }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to change password.");
      }

      setSuccess(true);
      setMessage("Password changed successfully. Please sign in again.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      try {
        await signOut(auth);
      } catch (signOutError) {
        console.error("Sign out after password change failed:", signOutError);
        setMessage("Password changed successfully. Please log out and sign in again.");
      }
    } catch (error) {
      console.error("Change password error:", error);
      setSuccess(false);
      setMessage(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dl-password-page">
      <div className="dl-password-heading">
        <div className="dl-password-heading-icon"><KeyRound size={25} /></div>
        <div>
          <h1>Change Password</h1>
          <p>Update your Dormitory Leader account password.</p>
        </div>
      </div>

      <form className="dl-password-card" onSubmit={handleSubmit}>
        <div className="dl-password-card-title">
          <Lock size={19} />
          <h2>Account Security</h2>
        </div>

        <label>Current Password</label>
        <input
          type="password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          autoComplete="current-password"
          required
        />

        <label>New Password</label>
        <input
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          autoComplete="new-password"
          minLength={10}
          maxLength={128}
          required
        />

        <label>Confirm New Password</label>
        <input
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          autoComplete="new-password"
          minLength={10}
          required
        />

        {message && (
          <div className={`dl-password-message ${success ? "success" : "error"}`}>
            {success ? <CheckCircle size={17} /> : <AlertCircle size={17} />}
            <span>{message}</span>
          </div>
        )}

        <button type="submit" disabled={loading}>
          {loading ? "Updating..." : "Update Password"}
        </button>

        <p className="dl-password-hint">
          Use at least 10 characters and choose a password you do not use elsewhere.
        </p>
      </form>
    </div>
  );
}

export default DormitoryLeaderPassword;
