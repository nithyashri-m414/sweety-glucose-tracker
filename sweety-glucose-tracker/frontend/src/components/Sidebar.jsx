
import { LayoutDashboard, FileText } from "lucide-react";
import { useNavigate } from "react-router-dom";
import "../styles/Sidebar.css";

function Sidebar() {
  const navigate = useNavigate();

  const scrollToReports = () => {
    document.getElementById("reports-section")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  return (
    <aside className="sidebar">
      <h3>MENU</h3>

      <button onClick={() => navigate("/dashboard")}>
        <LayoutDashboard size={19} />
        Dashboard
      </button>

      <button onClick={scrollToReports}>
        <FileText size={19} />
        Reports
      </button>
    </aside>
  );
}

export default Sidebar;
