import { Link, useNavigate } from "react-router-dom";

function Sidebar() {

const navigate = useNavigate();

const logout = () => {

  localStorage.removeItem("login");

  navigate("/");

};
  return (
    <div className="sidebar">

      <h2>Admin Panel</h2>

      <ul>


        <li>
          <Link to="/dashboard">
            Dashboard
          </Link>
        </li>

        <li>
          <Link to="/students">
            Students
          </Link>
        </li>

        <li>
          <Link to="/jobs">
            Jobs
          </Link>
        </li>

        <li>
          <Link to="/companies">
            Companies
          </Link>
        </li>

        <li>
          <Link to="/applications">
            Applications
          </Link>
        </li>

      </ul>
      <li onClick={logout}>
       Logout
      </li>
      
    </div>
  );
}

export default Sidebar;