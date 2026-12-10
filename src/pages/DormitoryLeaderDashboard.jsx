import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import {
  Building2,
  ClipboardCheck,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import { auth } from "../firebase/firebase";
import "./DormitoryLeaderDashboard.css";

function DormitoryLeaderDashboard() {
  const [account, setAccount] = useState({
    username: "",
    dormitoryNumber: "",
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) return;

      try {
        const token = await user.getIdTokenResult();
        setAccount({
          username: token.claims.leaderUsername || "",
          dormitoryNumber: String(token.claims.dormitoryNumber || ""),
        });
      } catch (error) {
        console.error("Failed to load Leader dashboard:", error);
      }
    });

    return unsubscribe;
  }, []);

  const features = [
    {
      title: "Dormitory Management",
      description: "View and manage students in your assigned dormitory.",
      path: "/dormitory-leader/dormitory",
      icon: Building2,
    },
    {
      title: "Monthly Confirmation",
      description: "Review and manage monthly dormitory confirmations.",
      path: "/dormitory-leader/monthly-confirmation",
      icon: ClipboardCheck,
    },
  ];

  return (
    <div className="dl-dashboard">
      <div className="dl-welcome">
        <div className="dl-welcome-icon">
          <ShieldCheck size={30} />
        </div>
        <div>
          <span>WELCOME TO YOUR PORTAL</span>
          <h1>Hello, {account.username || "Dormitory Leader"}</h1>
          <p>Manage your assigned dormitory from one place.</p>
        </div>
      </div>

      <div className="dl-info-grid">
        <div className="dl-info-card">
          <div className="dl-info-icon"><Building2 size={22} /></div>
          <div>
            <span>ASSIGNED DORMITORY</span>
            <strong>No. {account.dormitoryNumber || "—"}</strong>
          </div>
        </div>

        <div className="dl-info-card">
          <div className="dl-info-icon"><ShieldCheck size={22} /></div>
          <div>
            <span>ACCOUNT ROLE</span>
            <strong>Dormitory Leader</strong>
          </div>
        </div>
      </div>

      <div className="dl-section-heading">
        <div>
          <h2>Management</h2>
          <p>Choose a service to continue.</p>
        </div>
      </div>

      <div className="dl-feature-grid">
        {features.map(({ title, description, path, icon: Icon }) => (
          <Link to={path} className="dl-feature-card" key={path}>
            <div className="dl-feature-icon"><Icon size={25} /></div>
            <h3>{title}</h3>
            <p>{description}</p>
            <span className="dl-feature-action">
              Open <ArrowRight size={16} />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default DormitoryLeaderDashboard;
