
import { useNavigate } from "react-router-dom";
import { LogOut, Activity, HeartPulse } from "lucide-react";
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
        <div className="brand-icon">
          <HeartPulse size={27} strokeWidth={2.2} />
        </div>

        <div className="brand-text">
          <h2>Sweety<span>.</span></h2>
          <p>Glucose Care</p>
        </div>
      </div>

      <div className="navbar-user">
        <div className="user-avatar">
          {(user.name || "U").charAt(0).toUpperCase()}
        </div>

        <div className="user-info">
          <span className="welcome-label">Welcome back,</span>
          <strong>{user.name || "User"}</strong>
        </div>

        <button
          className="logout-button"
          onClick={handleLogout}
          title="Logout"
          aria-label="Logout"
        >
          <LogOut size={19} />
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
