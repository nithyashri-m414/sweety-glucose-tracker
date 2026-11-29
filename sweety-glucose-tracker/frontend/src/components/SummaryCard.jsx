
import "../styles/Dashboard.css";

function SummaryCard({ title, value, unit = "mg/dL" }) {
  return (
    <div className="summary-card">
      <h3>{title}</h3>
      <p>
        {value ?? "--"} {unit}
      </p>
    </div>
  );
}

export default SummaryCard;
