import { useCallback, useEffect, useState } from "react";
import { auth } from "../firebase/firebase";
import {
  UserRound,
  UserPlus,
  RefreshCw,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  Power,
  Building2,
  Trash2,
} from "lucide-react";
import "./DormitoryLeaderAccounts.css";

const API_BASE_URL = (
  import.meta.env.VITE_BACKEND_URL ||
  "https://japan-job-system-backend-production.up.railway.app"
).replace(/\/$/, "");

const DORMITORIES = ["41", "47", "51", "53", "92", "85"];

function DormitoryLeaderAccounts() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyUsername, setBusyUsername] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [form, setForm] = useState({
    username: "",
    password: "",
    dormitoryNumber: "41",
  });
  const [resetPasswords, setResetPasswords] = useState({});
  const [assignmentChanges, setAssignmentChanges] = useState({});

  const getToken = useCallback(async () => {
    const user = auth.currentUser;
    if (!user) throw new Error("Please log in again.");
    return user.getIdToken();
  }, []);

  const request = useCallback(async (path, options = {}) => {
    const token = await getToken();
    const response = await fetch(`${API_BASE_URL}/api/dormitory-leader-accounts${path}`, {
      ...options,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });

    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.success) {
      throw new Error(result.message || "Request failed.");
    }
    return result;
  }, [getToken]);

  const loadAccounts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const result = await request("/");
      setAccounts(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err.message || "Unable to load accounts.");
    } finally {
      setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  const handleCreate = async (event) => {
    event.preventDefault();
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const result = await request("/", {
        method: "POST",
        body: JSON.stringify({
          username: form.username.trim().toLowerCase(),
          password: form.password,
          dormitoryNumber: form.dormitoryNumber,
        }),
      });

      setSuccess(result.message || "Account created successfully.");
      setForm({ username: "", password: "", dormitoryNumber: "41" });
      setShowCreateForm(false);
      await loadAccounts();
    } catch (err) {
      setError(err.message || "Unable to create account.");
    } finally {
      setSaving(false);
    }
  };

  const handleAssignment = async (account) => {
    const dormitoryNumber =
      assignmentChanges[account.username] || account.dormitoryNumber;

    if (dormitoryNumber === account.dormitoryNumber) return;

    try {
      setBusyUsername(account.username);
      setError("");
      setSuccess("");

      const result = await request(`/${encodeURIComponent(account.username)}`, {
        method: "PUT",
        body: JSON.stringify({ dormitoryNumber }),
      });

      setSuccess(result.message || "Dormitory assignment updated.");
      await loadAccounts();
    } catch (err) {
      setError(err.message || "Unable to update assignment.");
    } finally {
      setBusyUsername("");
    }
  };

  const handleResetPassword = async (account) => {
    const newPassword = resetPasswords[account.username] || "";

    if (newPassword.length < 10 || newPassword.length > 128) {
      setError("New password must be 10-128 characters.");
      return;
    }

    try {
      setBusyUsername(account.username);
      setError("");
      setSuccess("");

      const result = await request(
        `/${encodeURIComponent(account.username)}/reset-password`,
        {
          method: "POST",
          body: JSON.stringify({ newPassword }),
        }
      );

      setSuccess(result.message || "Password reset successfully.");
      setResetPasswords((previous) => ({
        ...previous,
        [account.username]: "",
      }));
    } catch (err) {
      setError(err.message || "Unable to reset password.");
    } finally {
      setBusyUsername("");
    }
  };

  const handleStatus = async (account) => {
    const nextActive = !account.active;
    const confirmed = window.confirm(
      `${nextActive ? "Activate" : "Deactivate"} account "${account.username}"?`
    );
    if (!confirmed) return;

    try {
      setBusyUsername(account.username);
      setError("");
      setSuccess("");

      const result = await request(
        `/${encodeURIComponent(account.username)}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ active: nextActive }),
        }
      );

      setSuccess(result.message || "Account status updated.");
      await loadAccounts();
    } catch (err) {
      setError(err.message || "Unable to update account status.");
    } finally {
      setBusyUsername("");
    }
  };

  const handleDelete = async (account) => {
    const confirmed = window.confirm(
      `Permanently delete account "${account.username}"? This cannot be undone.`
    );
    if (!confirmed) return;

    try {
      setBusyUsername(account.username);
      setError("");
      setSuccess("");

      const result = await request(
        `/${encodeURIComponent(account.username)}`,
        { method: "DELETE" }
      );

      setSuccess(result.cleanupPending ? "Account access removed, but Firebase cleanup is still pending. Please check the backend logs." : result.message || "Account deleted successfully.");
      await loadAccounts();
    } catch (err) {
      setError(err.message || "Unable to delete account.");
    } finally {
      setBusyUsername("");
    }
  };
  return (
    <div className="dorm-account-page">
      <div className="dorm-account-header">
        <div>
          <div className="dorm-account-title">
            <Building2 size={25} />
            <h1>Dormitory Leader Accounts</h1>
          </div>
          <p>Create and manage separate username/password accounts for dormitory leaders.</p>
        </div>

        <div className="dorm-account-header-actions">
          <button
            type="button"
            className="dorm-account-button secondary"
            onClick={loadAccounts}
            disabled={loading}
          >
            <RefreshCw size={17} className={loading ? "dorm-account-spin" : ""} />
            Refresh
          </button>
          <button
            type="button"
            className="dorm-account-button primary"
            onClick={() => {
              setShowCreateForm((value) => !value);
              setError("");
              setSuccess("");
            }}
          >
            <UserPlus size={17} />
            Create Account
          </button>
        </div>
      </div>

      {error && (
        <div className="dorm-account-alert error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="dorm-account-alert success">
          <CheckCircle2 size={18} />
          <span>{success}</span>
        </div>
      )}

      <div className="dorm-account-summary">
        <div className="dorm-account-summary-icon">
          <UserRound size={23} />
        </div>
        <div>
          <strong>{accounts.length}</strong>
          <span>Total leader accounts</span>
        </div>
      </div>

      {showCreateForm && (
        <section className="dorm-account-panel">
          <div className="dorm-account-section-heading">
            <div>
              <h2>Create Dormitory Leader Account</h2>
              <p>Each account can be assigned to one dormitory only.</p>
            </div>
          </div>

          <form className="dorm-account-create-form" onSubmit={handleCreate}>
            <label>
              Username
              <input
                type="text"
                value={form.username}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    username: event.target.value.toLowerCase(),
                  }))
                }
                placeholder="e.g. dorm41leader"
                minLength={3}
                maxLength={32}
                pattern="[a-z0-9][a-z0-9._-]{2,31}"
                autoComplete="off"
                required
              />
              <small>3-32 characters: letters, numbers, dots, underscores or hyphens.</small>
            </label>

            <label>
              Initial Password
              <input
                type="password"
                value={form.password}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    password: event.target.value,
                  }))
                }
                placeholder="At least 10 characters"
                minLength={10}
                maxLength={128}
                autoComplete="new-password"
                required
              />
            </label>

            <label>
              Assigned Dormitory
              <select
                value={form.dormitoryNumber}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    dormitoryNumber: event.target.value,
                  }))
                }
              >
                {DORMITORIES.map((number) => (
                  <option key={number} value={number}>Dormitory {number}</option>
                ))}
              </select>
            </label>

            <div className="dorm-account-form-actions">
              <button
                type="button"
                className="dorm-account-button secondary"
                onClick={() => setShowCreateForm(false)}
                disabled={saving}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="dorm-account-button primary"
                disabled={saving}
              >
                {saving ? <LoaderCircle size={17} className="dorm-account-spin" /> : <UserPlus size={17} />}
                Create Account
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="dorm-account-panel">
        <div className="dorm-account-section-heading">
          <div>
            <h2>Account List</h2>
            <p>Manage dormitory assignments, passwords and account access.</p>
          </div>
          <span>{accounts.length} Accounts</span>
        </div>

        {loading ? (
          <div className="dorm-account-loading">
            <LoaderCircle size={24} className="dorm-account-spin" />
            Loading accounts...
          </div>
        ) : accounts.length === 0 ? (
          <div className="dorm-account-empty">
            No Dormitory Leader accounts have been created yet.
          </div>
        ) : (
          <div className="dorm-account-list">
            {accounts.map((account) => {
              const busy = busyUsername === account.username;
              const selectedDormitory =
                assignmentChanges[account.username] || account.dormitoryNumber;

              return (
                <article className="dorm-account-card" key={account.username}>
                  <div className="dorm-account-card-top">
                    <div className="dorm-account-user">
                      <div className="dorm-account-avatar"><UserRound size={21} /></div>
                      <div>
                        <strong>{account.username}</strong>
                        <span>Dormitory {account.dormitoryNumber}</span>
                      </div>
                    </div>
                    <span className={`dorm-account-status ${account.active ? "active" : "inactive"}`}>
                      {account.active ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <div className="dorm-account-controls">
                    <label>
                      Assigned Dormitory
                      <select
                        value={selectedDormitory}
                        disabled={busy}
                        onChange={(event) =>
                          setAssignmentChanges((previous) => ({
                            ...previous,
                            [account.username]: event.target.value,
                          }))
                        }
                      >
                        {DORMITORIES.map((number) => (
                          <option key={number} value={number}>Dormitory {number}</option>
                        ))}
                      </select>
                    </label>
                    <button
                      type="button"
                      className="dorm-account-button secondary"
                      disabled={busy || selectedDormitory === account.dormitoryNumber}
                      onClick={() => handleAssignment(account)}
                    >
                      Save Assignment
                    </button>
                  </div>

                  <div className="dorm-account-reset">
                    <label>
                      <span><KeyRound size={15} /> Reset Password</span>
                      <input
                        type="password"
                        value={resetPasswords[account.username] || ""}
                        onChange={(event) =>
                          setResetPasswords((previous) => ({
                            ...previous,
                            [account.username]: event.target.value,
                          }))
                        }
                        placeholder="New password (10-128 characters)"
                        minLength={10}
                        maxLength={128}
                        autoComplete="new-password"
                      />
                    </label>
                    <button
                      type="button"
                      className="dorm-account-button secondary"
                      disabled={busy || !(resetPasswords[account.username] || "")}
                      onClick={() => handleResetPassword(account)}
                    >
                      Reset
                    </button>
                  </div>

                  <div className="dorm-account-card-footer">
                    <button
                      type="button"
                      className={`dorm-account-button ${account.active ? "danger" : "primary"}`}
                      disabled={busy}
                      onClick={() => handleStatus(account)}
                    >
                      {busy ? (
                        <LoaderCircle size={16} className="dorm-account-spin" />
                      ) : (
                        <Power size={16} />
                      )}
                      {account.active ? "Deactivate Account" : "Activate Account"}
                    </button>
                    <button type="button" className="dorm-account-button danger" disabled={busy} onClick={() => handleDelete(account)}>
                      <Trash2 size={16} /> Delete Account
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default DormitoryLeaderAccounts;
