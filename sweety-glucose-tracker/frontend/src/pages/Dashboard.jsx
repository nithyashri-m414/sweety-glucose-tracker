
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

import AddReading from "../components/AddReading";
import ReadingTable from "../components/ReadingTable";
import EditReading from "../components/EditReading.jsx";
import Reports from "../components/Reports";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import SummaryCard from "../components/SummaryCard";

import "../styles/Dashboard.css";

function Dashboard() {
    const navigate = useNavigate();
    const readingsRef = useRef(null);

    const [readings, setReadings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedReading, setSelectedReading] = useState(null);
    const [highlightedReadingId, setHighlightedReadingId] = useState(null);
    const [recentUpdate, setRecentUpdate] = useState(null);

    const user = JSON.parse(localStorage.getItem("user") || "{}");

    const fetchReadings = useCallback(async () => {
        try {
            const response = await api.get("/readings?page=1&limit=20");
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

    const currentDate = new Date();

    const today = [
        currentDate.getFullYear(),
        String(currentDate.getMonth() + 1).padStart(2, "0"),
        String(currentDate.getDate()).padStart(2, "0")
    ].join("-");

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

    // Scroll to today's readings table
    const scrollToReadings = () => {
        setHighlightedReadingId(null);

        readingsRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    };

    // Find and highlight a particular reading
    const highlightReading = (type) => {
        if (!todayReadings.length) return;

        let targetReading;

        if (type === "highest") {
            targetReading = todayReadings.reduce((a, b) =>
                Number(a.glucose_value) >= Number(b.glucose_value) ? a : b
            );
        }

        if (type === "lowest") {
            targetReading = todayReadings.reduce((a, b) =>
                Number(a.glucose_value) <= Number(b.glucose_value) ? a : b
            );
        }

        if (type === "average") {
            const avg = Number(average);

            targetReading = todayReadings.reduce((a, b) =>
                Math.abs(Number(a.glucose_value) - avg) <=
                Math.abs(Number(b.glucose_value) - avg) ? a : b
            );
        }

        if (targetReading) {
            setHighlightedReadingId(targetReading.id);

            readingsRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

            setTimeout(() => {
                document
                    .getElementById(`reading-${targetReading.id}`)
                    ?.scrollIntoView({
                        behavior: "smooth",
                        block: "center"
                    });
            }, 400);
        }
    };

    const handleEdit = (reading) => {
        setSelectedReading(reading);
    };

    const handleUpdateComplete = async (updateInfo) => {
    setSelectedReading(null);

    await fetchReadings();

    setRecentUpdate(updateInfo);

    setTimeout(() => {
        setRecentUpdate(null);
    }, 5000);
};

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this reading?"
        );

        if (!confirmed) return;

        try {
            await api.delete(`/readings/${id}`);
            setHighlightedReadingId(null);
            await fetchReadings();
            alert("Reading deleted successfully!");
        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Unable to delete reading."
            );
        }
    };

    if (loading) {
        return <p>Loading dashboard...</p>;
    }

    return (
        <div className="dashboard-container">
            <Navbar />

            <div className="dashboard-layout">
                <Sidebar />

                <main className="dashboard-content">
                    <div className="dashboard-welcome">
                        <span className="welcome-tag">
                            <span className="welcome"></span>
                            YOUR HEALTH DASHBOARD
                        </span>

                        <h1>
                            Welcome, <span>{user.name || "User"}</span> !
                        </h1>

                        <p>
                            Here's your glucose summary for today.
                        </p>
                    </div>

                    <div className="summary-grid">
                        <SummaryCard
                            title="Today's Readings"
                            value={todayReadings.length}
                            unit="readings"
                            onClick={scrollToReadings}
                        />

                        <SummaryCard
                            title="Highest"
                            value={highest}
                            onClick={() => highlightReading("highest")}
                        />

                        <SummaryCard
                            title="Lowest"
                            value={lowest}
                            onClick={() => highlightReading("lowest")}
                        />

                        <SummaryCard
                            title="Average"
                            value={average}
                            onClick={() => highlightReading("average")}
                        />
                    </div>

                    {selectedReading ? (
                        <EditReading
                            reading={selectedReading}
                            onUpdated={handleUpdateComplete}
                            onCancel={() => setSelectedReading(null)}
                        />
                    ) : (
                        <AddReading onReadingAdded={fetchReadings} />
                    )}

                    <div ref={readingsRef} id="today-readings">
                        <ReadingTable
                            readings={todayReadings}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                            highlightedReadingId={highlightedReadingId}
                            recentUpdate={recentUpdate}
                        />
                    </div>

                    <Reports />
                </main>
            </div>
        </div>
    );
}

export default Dashboard;
