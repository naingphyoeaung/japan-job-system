
import { useState } from "react";
import "./PublicDormitoryConfirmation.css";

const BACKEND_URL =
  import.meta.env.VITE_BACKEND_URL ||
  "https://japan-job-system-backend-production.up.railway.app";

  function normalizeNrcInput(value) {
  return String(value || "")
    .normalize("NFC")
    .replace(/\s+/g, "")
    .replace(/^(\d+\/)ဝ/, "$1၀");
}
function PublicDormitoryConfirmation() {
  const [nrcNumber, setNrcNumber] = useState("");
  const [resident, setResident] = useState(null);
  const [month, setMonth] = useState("");
  const [alreadyConfirmed, setAlreadyConfirmed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  

  const lookupResident = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setResident(null);
    

    try {
      const response = await fetch(
        `${BACKEND_URL}/api/dormitory/monthly-lookup`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nrcNumber: nrcNumber.trim() }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "အချက်အလက် ရှာမတွေ့ပါ။");
      }

      setResident(data.resident);
      setMonth(data.month);
      setAlreadyConfirmed(data.alreadyConfirmed);
    } catch (err) {
      setError(err.message || "အမှားတစ်ခု ဖြစ်ပွားခဲ့သည်။");
    } finally {
      setLoading(false);
    }
  };

  const confirmResidence = async () => {
    if (!resident || alreadyConfirmed) return;

    const accepted = window.confirm(
      "ယခုလအတွက် အဆောင်တွင် ဆက်လက်နေထိုင်ကြောင်း အတည်ပြုမှာ သေချာပါသလား။"
    );

    if (!accepted) return;

    setConfirming(true);
    setError("");

    try {
      const response = await fetch(
        `${BACKEND_URL}/api/dormitory/monthly-confirm`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nrcNumber: nrcNumber.trim() }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "အတည်ပြု၍ မရပါ။");
      }

      setAlreadyConfirmed(true);
    } catch (err) {
      setError(err.message || "အမှားတစ်ခု ဖြစ်ပွားခဲ့သည်။");
    } finally {
      setConfirming(false);
    }
  };

  return (
    <div className="public-dorm-page">
      <div className="public-dorm-container">
        <div className="public-dorm-header">
          <div className="public-dorm-header-title">
            <span className="public-dorm-icon">🏠</span>
            <h1>Dormitory Monthly Confirmation</h1>
          </div>
          <p>
            အဆောင်တွင် ဆက်လက်နေထိုင်ကြောင်း လစဉ်အတည်ပြုပေးပါ။
          </p>
        </div>

        <form className="public-dorm-form" onSubmit={lookupResident}>
          <div className="public-dorm-section-title">
            Resident Verification
          </div>

          <div className="public-dorm-field">
            <label htmlFor="dorm-confirm-nrc">
              မှတ်ပုံတင်အမှတ် (NRC)
            </label>
            <input
              id="dorm-confirm-nrc"
              type="text"
              value={nrcNumber}
              onChange={(e) => setNrcNumber(normalizeNrcInput(e.target.value))}
              placeholder="မှတ်ပုံတင်အမှတ် ထည့်ပါ"
              required
              disabled={loading || confirming}
            />
            <small>
              အဆောင်လျှောက်ထားစဉ် အသုံးပြုခဲ့သော မှတ်ပုံတင်အမှတ်ကို ထည့်ပါ။
            </small>
          </div>

          {error && (
            <div className="public-dorm-error">{error}</div>
          )}

          <button
            type="submit"
            className="public-dorm-submit"
            disabled={loading || confirming}
          >
            {loading ? "စစ်ဆေးနေသည်..." : "အချက်အလက် စစ်ဆေးမည်"}
          </button>

          {resident && (
            <div className="dorm-confirm-resident">
              <div className="public-dorm-section-title">
                Resident Information
              </div>

              <div className="dorm-confirm-info">
                <p>
                  <strong>အမည်</strong>
                  <span>{resident.name}</span>
                </p>
                <p>
                  <strong>အဆောင်နံပါတ်</strong>
                  <span>{resident.dormitoryNumber}</span>
                </p>
                <p>
                  <strong>အတည်ပြုမည့်လ</strong>
                  <span>{month}</span>
                </p>
              </div>

              {alreadyConfirmed ? (
                <div className="dorm-confirm-already">
                  ✓ ယခုလအတွက် အတည်ပြုပြီးဖြစ်ပါသည်။
                </div>
              ) : (
                <button
                  type="button"
                  className="public-dorm-submit"
                  onClick={confirmResidence}
                  disabled={confirming}
                >
                  {confirming
                    ? "အတည်ပြုနေသည်..."
                    : "အဆောင်တွင် ဆက်လက်နေထိုင်ပါသည်"}
                </button>
              )}

            
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

export default PublicDormitoryConfirmation;
