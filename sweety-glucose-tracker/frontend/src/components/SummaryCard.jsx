
import {
    Activity,
    TrendingUp,
    TrendingDown,
    ChartNoAxesCombined,
    ClipboardList
} from "lucide-react";

import "../styles/SummaryCard.css";

function SummaryCard({ title, value, unit = "mg/dL" }) {

    const cardDetails = {
        "Today's Readings": {
            icon: ClipboardList,
            color: "blue",
            description: "Recorded today"
        },
        "Highest": {
            icon: TrendingUp,
            color: "red",
            description: "Highest glucose level"
        },
        "Lowest": {
            icon: TrendingDown,
            color: "green",
            description: "Lowest glucose level"
        },
        "Average": {
            icon: ChartNoAxesCombined,
            color: "purple",
            description: "Average glucose level"
        }
    };

    const details = cardDetails[title] || {
        icon: Activity,
        color: "blue",
        description: "Glucose statistics"
    };

    const Icon = details.icon;

    return (
        <div className={`summary-card summary-${details.color}`}>
            <div className="summary-card-top">
                <div className="summary-icon">
                    <Icon size={22} />
                </div>

                <span className="summary-indicator">
                    <Activity size={16} />
                </span>
            </div>

            <div className="summary-card-info">
                <h3>{title}</h3>

                <div className="summary-value">
                    <h2>{value ?? "--"}</h2>
                    <span>{unit}</span>
                </div>

                <p>{details.description}</p>
            </div>
        </div>
    );
}

export default SummaryCard;
