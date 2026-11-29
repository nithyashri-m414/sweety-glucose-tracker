
import { useNavigate } from "react-router-dom";
import { LogOut, Activity } from "lucide-react";
import "../styles/Navbar.css";

function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Activity size={26} />
        <h2>Sweety</h2>
      </div>

      <div className="navbar-user">
        <span>Welcome, {user.name || "User"}</span>
        <button onClick={handleLogout}>
          <LogOut size={17} />
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
