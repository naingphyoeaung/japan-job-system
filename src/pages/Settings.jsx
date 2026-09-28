import { useEffect, useState } from "react";
import "./Settings.css";

import { db } from "../firebase/firebase";
import {
  doc,
  getDoc,
  setDoc,
} from "firebase/firestore";

const DEFAULT_SETTINGS = {
  attendanceEnabled: true,

  // Attendance closed dates
  closedDates: [],

  amOnTimeUntil: "09:05",
  amAbsentFrom: "12:00",
  pmOnTimeUntil: "13:05",
  pmAbsentFrom: "18:00",
};

// Get local date in YYYY-MM-DD format
const getLocalDate = () => {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

function Settings() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const settingsRef = doc(
          db,
          "attendanceSettings",
          "settings"
        );

        const snapshot = await getDoc(settingsRef);

        if (snapshot.exists()) {
          const firebaseSettings = {
            ...DEFAULT_SETTINGS,
            ...snapshot.data(),

            // Make sure closedDates is always an array
            closedDates: Array.isArray(snapshot.data().closedDates)
              ? snapshot.data().closedDates
              : [],
          };

          setSettings(firebaseSettings);

          localStorage.setItem(
            "attendanceSettings",
            JSON.stringify(firebaseSettings)
          );

          return;
        }

        // Firebase has no settings yet
        const localSettings = JSON.parse(
          localStorage.getItem("attendanceSettings") || "null"
        );

        if (localSettings) {
          const mergedSettings = {
            ...DEFAULT_SETTINGS,
            ...localSettings,

            closedDates: Array.isArray(localSettings.closedDates)
              ? localSettings.closedDates
              : [],
          };

          setSettings(mergedSettings);

          await setDoc(
            settingsRef,
            mergedSettings
          );

          localStorage.setItem(
            "attendanceSettings",
            JSON.stringify(mergedSettings)
          );

          return;
        }

        // No Firebase settings and no local settings
        setSettings(DEFAULT_SETTINGS);

      } catch (error) {
        console.error(
          "Error loading attendance settings from Firebase:",
          error
        );

        // Fallback to localStorage
        try {
          const localSettings = JSON.parse(
            localStorage.getItem("attendanceSettings") || "null"
          );

          if (localSettings) {
            setSettings({
              ...DEFAULT_SETTINGS,
              ...localSettings,

              closedDates: Array.isArray(localSettings.closedDates)
                ? localSettings.closedDates
                : [],
            });
          } else {
            setSettings(DEFAULT_SETTINGS);
          }
        } catch (localError) {
          console.error(
            "Error loading local attendance settings:",
            localError
          );

          setSettings(DEFAULT_SETTINGS);
        }
      }
    };

    loadSettings();
  }, []);

  const handleChange = (field, value) => {
    setSettings((prev) => ({
      ...prev,
      [field]: value,
    }));

    setSaved(false);
  };

  const handleAttendanceToggle = (enabled) => {
    setSettings((prev) => ({
      ...prev,
      attendanceEnabled: enabled,
    }));

    setSaved(false);
  };

  const saveSettings = async () => {
    try {
      const settingsRef = doc(
        db,
        "attendanceSettings",
        "settings"
      );

      const today = getLocalDate();

      const existingClosedDates = Array.isArray(
        settings.closedDates
      )
        ? settings.closedDates
        : [];

      let closedDates = [...existingClosedDates];

      /*
       * If attendance is OFF when saving,
       * today's date becomes a closed date.
       *
       * Existing closed dates are preserved.
       */
      if (
        settings.attendanceEnabled === false &&
        !closedDates.includes(today)
      ) {
        closedDates.push(today);
      }

      const settingsToSave = {
        ...settings,
        closedDates,
      };

      await setDoc(
        settingsRef,
        settingsToSave
      );

      setSettings(settingsToSave);

      localStorage.setItem(
        "attendanceSettings",
        JSON.stringify(settingsToSave)
      );

      setSaved(true);

      setTimeout(() => {
        setSaved(false);
      }, 2500);

    } catch (error) {
      console.error(
        "Firebase attendance settings save error:",
        error
      );

      /*
       * Even if Firebase fails,
       * keep the settings in localStorage.
       */
      const today = getLocalDate();

      const existingClosedDates = Array.isArray(
        settings.closedDates
      )
        ? settings.closedDates
        : [];

      let closedDates = [...existingClosedDates];

      if (
        settings.attendanceEnabled === false &&
        !closedDates.includes(today)
      ) {
        closedDates.push(today);
      }

      const settingsToSave = {
        ...settings,
        closedDates,
      };

      setSettings(settingsToSave);

      localStorage.setItem(
        "attendanceSettings",
        JSON.stringify(settingsToSave)
      );

      setSaved(true);

      setTimeout(() => {
        setSaved(false);
      }, 2500);
    }
  };

  return (
    <div className="settings-page">

      <div className="settings-header">
        <div>
          <h1>Settings</h1>

          <p>
            Manage attendance system settings.
          </p>
        </div>
      </div>

      <div className="settings-card">

        <div className="settings-card-header">
          <div>
            <h2>Attendance Settings</h2>

            <p>
              Set the attendance time rules for each session.
            </p>
          </div>
        </div>

        {/* Attendance Recording ON / OFF */}

        <div className="attendance-recording-section">

          <div className="attendance-recording-info">

            <h3>Attendance Recording</h3>

            <p>
              Turn attendance recording on or off.
            </p>

            <span
              className={
                settings.attendanceEnabled
                  ? "attendance-status active"
                  : "attendance-status paused"
              }
            >
              {settings.attendanceEnabled
                ? "Attendance Recording is ON"
                : "Attendance Recording is OFF"}
            </span>

          </div>

          <label className="attendance-toggle">

            <input
              type="checkbox"
              checked={settings.attendanceEnabled}
              onChange={(e) =>
                handleAttendanceToggle(
                  e.target.checked
                )
              }
            />

            <span className="attendance-toggle-slider"></span>

          </label>

        </div>

        {/* AM Session */}

        <div className="attendance-settings-section">

          <div className="attendance-session-title">

            <h3>AM Session</h3>

          </div>

          <div className="attendance-time-grid">

            <div className="attendance-time-field">

              <label>
                On Time Until
              </label>

              <input
                type="time"
                value={settings.amOnTimeUntil}
                onChange={(e) =>
                  handleChange(
                    "amOnTimeUntil",
                    e.target.value
                  )
                }
              />

              <span>
                Before this time = Present
              </span>

            </div>

            <div className="attendance-time-field">

              <label>
                Absent From
              </label>

              <input
                type="time"
                value={settings.amAbsentFrom}
                onChange={(e) =>
                  handleChange(
                    "amAbsentFrom",
                    e.target.value
                  )
                }
              />

              <span>
                From this time = Absent
              </span>

            </div>

          </div>

        </div>

        {/* PM Session */}

        <div className="attendance-settings-section">

          <div className="attendance-session-title">

            <h3>PM Session</h3>

          </div>

          <div className="attendance-time-grid">

            <div className="attendance-time-field">

              <label>
                On Time Until
              </label>

              <input
                type="time"
                value={settings.pmOnTimeUntil}
                onChange={(e) =>
                  handleChange(
                    "pmOnTimeUntil",
                    e.target.value
                  )
                }
              />

              <span>
                Before this time = Present
              </span>

            </div>

            <div className="attendance-time-field">

              <label>
                Absent From
              </label>

              <input
                type="time"
                value={settings.pmAbsentFrom}
                onChange={(e) =>
                  handleChange(
                    "pmAbsentFrom",
                    e.target.value
                  )
                }
              />

              <span>
                From this time = Absent
              </span>

            </div>

          </div>

        </div>

        {/* Footer */}

        <div className="settings-footer">

          {saved && (
            <span className="settings-saved">
              Settings saved successfully.
            </span>
          )}

          <button
            type="button"
            className="settings-save-button"
            onClick={saveSettings}
          >
            Save Settings
          </button>

        </div>

      </div>

    </div>
  );
}

export default Settings;