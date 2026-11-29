
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import AddReading from "../components/AddReading";
import "../styles/Dashboard.css";
import ReadingTable from "../components/ReadingTable";
import EditReading from "../components/EditReading.jsx";
import Reports from "../components/Reports";

function Dashboard() {
    const navigate = useNavigate();

    const [readings, setReadings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedReading, setSelectedReading] = useState(null);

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



    const handleEdit = (reading) => {
        setSelectedReading(reading);
    };

    const handleUpdateComplete = async () => {
        setSelectedReading(null);
        await fetchReadings();
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this reading?"
        );

        if (!confirmed) return;

        try {
            await api.delete(`/readings/${id}`);
            await fetchReadings();
            alert("Reading deleted successfully!");
        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Unable to delete reading."
            );
        }
    };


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


                {/* Add or Edit Reading Form */}
                {selectedReading ? (
                    <EditReading
                        reading={selectedReading}
                        onUpdated={handleUpdateComplete}
                        onCancel={() => setSelectedReading(null)}
                    />
                ) : (
                    <AddReading onReadingAdded={fetchReadings} />
                )}

                {/* Today's Readings Table */}
                <ReadingTable
                    readings={todayReadings}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                />

                {/* Glucose Reports */}
                <Reports />


            </main>
        </div>
    );
}

export default Dashboard;
