
import {
  LayoutDashboard,
  ChartNoAxesCombined,
  Activity
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { useState } from "react";
import "../styles/Sidebar.css";

function Sidebar() {
  const navigate = useNavigate();
  const [active, setActive] = useState("dashboard");

  const scrollToReports = () => {
    setActive("reports");

    document.getElementById("reports-section")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const goToDashboard = () => {
    setActive("dashboard");
    navigate("/dashboard");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-heading">
        <Activity size={20} />
        <h3>SWEETY MENU</h3>
      </div>

      <div className="sidebar-menu">
        <button
          className={`sidebar-link ${active === "dashboard" ? "active" : ""
            }`}
          onClick={goToDashboard}
        >
          <span className="sidebar-link-icon">
            <LayoutDashboard size={19} />
          </span>
          <span>Dashboard</span>
        </button>

        <button
          className={`sidebar-link ${active === "reports" ? "active" : ""
            }`}
          onClick={scrollToReports}
        >
          <span className="sidebar-link-icon">
            <ChartNoAxesCombined size={19} />
          </span>
          <span>Reports</span>
        </button>
      </div>

      <div className="sidebar-footer">
        <div className="sidebar-footer-icon">
          <Activity size={18} />
        </div>
        <div>
          <strong>Sweety Care</strong>
          <p>Your health matters</p>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
