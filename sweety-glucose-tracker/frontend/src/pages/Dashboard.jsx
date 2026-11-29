
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import AddReading from "../components/AddReading";
import "../styles/Dashboard.css";

function Dashboard() {
    const navigate = useNavigate();

    const [readings, setReadings] = useState([]);
    const [loading, setLoading] = useState(true);

    const user = JSON.parse(localStorage.getItem("user") || "{}");

    // Fetch readings from backend
    const fetchReadings = useCallback(async () => {
        try {
            const response = await api.get("/readings");
            setReadings(response.data.readings);
        } catch (error) {
            console.error("Failed to fetch readings:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!localStorage.getItem("token")) {
            navigate("/login");
            return;
        }

        fetchReadings();
    }, [fetchReadings, navigate]);

    // Get today's date
    const currentDate = new Date();

    const today = [
        currentDate.getFullYear(),
        String(currentDate.getMonth() + 1).padStart(2, "0"),
        String(currentDate.getDate()).padStart(2, "0")
    ].join("-");

    // Filter today's readings
    const todayReadings = readings.filter(
        (reading) =>
            String(reading.reading_date).slice(0, 10) === today
    );

    const values = todayReadings.map(
        (reading) => Number(reading.glucose_value)
    );

    const highest = values.length ? Math.max(...values) : null;
    const lowest = values.length ? Math.min(...values) : null;

    const average = values.length
        ? (
            values.reduce((sum, value) => sum + value, 0) /
            values.length
        ).toFixed(1)
        : null;

    // Logout
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    if (loading) {
        return <p>Loading dashboard...</p>;
    }

    return (
        <div className="dashboard-container">

            <header className="dashboard-header">
                <div>
                    <h2>Sweety ♥</h2>
                    <p>Blood Glucose Tracker</p>
                </div>

                <button onClick={handleLogout}>
                    Logout
                </button>
            </header>

            <main className="dashboard-content">

                <h1>Welcome, {user.name || "User"}!</h1>

                <p>Here's your glucose summary for today.</p>

                {/* Summary Cards */}
                <div className="summary-grid">

                    <div className="summary-card">
                        <h3>Today's Readings</h3>
                        <h2>{todayReadings.length}</h2>
                    </div>

                    <div className="summary-card">
                        <h3>Highest</h3>
                        <h2>{highest ?? "--"}</h2>
                        <span>mg/dL</span>
                    </div>

                    <div className="summary-card">
                        <h3>Lowest</h3>
                        <h2>{lowest ?? "--"}</h2>
                        <span>mg/dL</span>
                    </div>

                    <div className="summary-card">
                        <h3>Average</h3>
                        <h2>{average ?? "--"}</h2>
                        <span>mg/dL</span>
                    </div>

                </div>

                {/* Add Reading Form */}
                <AddReading onReadingAdded={fetchReadings} />

                {/* Today's Readings Table */}
                <section className="readings-section">

                    <h2>Today's Glucose Readings</h2>

                    {todayReadings.length === 0 ? (
                        <p>No readings recorded today. Add your first reading!</p>
                    ) : (

                        <table>
                            <thead>
                                <tr>
                                    <th>Time Slot</th>
                                    <th>Glucose Value</th>
                                    <th>Date</th>
                                </tr>
                            </thead>

                            <tbody>
                                {todayReadings.map((reading) => (
                                    <tr key={reading.id}>
                                        <td>{reading.time_slot}</td>
                                        <td>{reading.glucose_value} mg/dL</td>
                                        <td>
                                            {String(reading.reading_date).slice(0, 10)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                    )}

                </section>

            </main>
        </div>
    );
}

export default Dashboard;
