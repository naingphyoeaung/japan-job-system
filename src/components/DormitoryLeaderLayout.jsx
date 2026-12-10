import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import {
  Home,
  Building2,
  ClipboardCheck,
  KeyRound,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { auth } from "../firebase/firebase";
import "./DormitoryLeaderLayout.css";

function DormitoryLeaderLayout() {
  const [account, setAccount] = useState({
    username: "",
    dormitoryNumber: "",
  });
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        navigate("/dormitory-leader-login", { replace: true });
        return;
      }

      try {
        const token = await user.getIdTokenResult();
        setAccount({
          username: token.claims.leaderUsername || "",
          dormitoryNumber: String(token.claims.dormitoryNumber || ""),
        });
      } catch (error) {
        console.error("Failed to load Leader account:", error);
      }
    });

    return unsubscribe;
  }, [navigate]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/dormitory-leader-login", { replace: true });
  };

  const links = [
    { to: "/dormitory-leader", label: "Dashboard", icon: Home, end: true },
    { to: "/dormitory-leader/dormitory", label: "Dormitory Management", icon: Building2 },
    { to: "/dormitory-leader/monthly-confirmation", label: "Monthly Confirmation", icon: ClipboardCheck },
    { to: "/dormitory-leader/password", label: "Change Password", icon: KeyRound },
  ];

  return (
    <div className="dl-layout">
      <aside className="dl-sidebar">
        <div className="dl-brand">
          <div className="dl-brand-icon"><ShieldCheck size={25} /></div>
          <div>
            <strong>KIBO JAPAN</strong>
            <span>DORMITORY PORTAL</span>
          </div>
        </div>

        <div className="dl-account">
          <div className="dl-account-label">LEADER ACCOUNT</div>
          <strong>{account.username || "Dormitory Leader"}</strong>
          <span>Dormitory No. {account.dormitoryNumber || "—"}</span>
        </div>

        <nav className="dl-nav">
          <div className="dl-nav-heading">MENU</div>
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `dl-nav-link${isActive ? " active" : ""}`
              }
            >
              <Icon size={19} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <button className="dl-logout" onClick={handleLogout}>
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </aside>

      <main className="dl-main">
        <header className="dl-header">
          <div>
            <span className="dl-header-caption">KIBO JAPAN SCHOOL</span>
            <h2>Dormitory Leader Portal</h2>
          </div>
          <div className="dl-header-user">
            <ShieldCheck size={18} />
            <span>{account.username || "Leader"}</span>
          </div>
        </header>

        <section className="dl-content">
          <Outlet />
        </section>
      </main>
    </div>
  );
}

export default DormitoryLeaderLayout;
