
import { useCallback, useEffect, useState } from "react";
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

    const [readings, setReadings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedReading, setSelectedReading] = useState(null);

    const [currentPage, setCurrentPage] = useState(1);

    const [pagination, setPagination] = useState({
        currentPage: 1,
        limit: 20,
        totalRecords: 0,
        totalPages: 0
    });

    const user = JSON.parse(localStorage.getItem("user") || "{}");

    const fetchReadings = useCallback(async (page = 1) => {
        try {
            const response = await api.get(
                `/readings?page=${page}&limit=20`
            );

            setReadings(response.data.readings);
            setPagination(response.data.pagination);
            setCurrentPage(page);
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

    const handlePageChange = (page) => {
        if (page < 1 || page > pagination.totalPages) return;

        fetchReadings(page);
    };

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
                        />

                        <SummaryCard
                            title="Highest"
                            value={highest}
                        />

                        <SummaryCard
                            title="Lowest"
                            value={lowest}
                        />

                        <SummaryCard
                            title="Average"
                            value={average}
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

                    <ReadingTable
                        readings={todayReadings}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                    />

                    <Reports />

                </main>

            </div>
        </div>
    );
}

export default Dashboard;
