
import { useState } from "react";
import api from "../services/api";
import "../styles/AddReading.css";

function EditReading({ reading, onUpdated, onCancel }) {
    const originalData = {
        reading_date: String(reading.reading_date).slice(0, 10),
        time_slot: reading.time_slot,
        glucose_value: Number(reading.glucose_value),
    };

    const [formData, setFormData] = useState({
        ...originalData,
        glucose_value: String(originalData.glucose_value),
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const getToday = () => {
        const today = new Date();

        return [
            today.getFullYear(),
            String(today.getMonth() + 1).padStart(2, "0"),
            String(today.getDate()).padStart(2, "0"),
        ].join("-");
    };

    const handleChange = (event) => {
        setFormData({
            ...formData,
            [event.target.name]: event.target.value,
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        const updatedData = {
            reading_date: formData.reading_date,
            time_slot: formData.time_slot,
            glucose_value: Number(formData.glucose_value),
        };

        // Identify exactly which fields have changed
        const changes = {};

        Object.keys(updatedData).forEach((field) => {
            if (updatedData[field] !== originalData[field]) {
                changes[field] = {
                    oldValue: originalData[field],
                    newValue: updatedData[field],
                };
            }
        });

        if (Object.keys(changes).length === 0) {
            setError("No changes detected. Please update a field.");
            return;
        }

        try {
            setLoading(true);

            await api.put(`/readings/${reading.id}`, updatedData);

            // Send changed field details to Dashboard
            onUpdated({
                readingId: reading.id,
                changes,
            });

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to update reading."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="add-reading-card">
            <h2>Edit Glucose Reading</h2>

            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>Reading Date</label>
                    <input
                        type="date"
                        name="reading_date"
                        value={formData.reading_date}
                        onChange={handleChange}
                        max={getToday()}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Time Slot</label>
                    <select
                        name="time_slot"
                        value={formData.time_slot}
                        onChange={handleChange}
                        required
                    >
                        <option value="Morning fasting">Morning fasting</option>
                        <option value="After breakfast">After breakfast</option>
                        <option value="After lunch">After lunch</option>
                        <option value="After dinner">After dinner</option>
                    </select>
                </div>

                <div className="form-group">
                    <label>Glucose Value (mg/dL)</label>
                    <input
                        type="number"
                        name="glucose_value"
                        value={formData.glucose_value}
                        onChange={handleChange}
                        min="40"
                        max="600"
                        step="1"
                        required
                    />
                </div>

                {error && <p className="form-error">{error}</p>}

                <button
                    type="submit"
                    className="add-reading-button"
                    disabled={loading}
                >
                    {loading ? "Updating..." : "Update Reading"}
                </button>

                <button
                    type="button"
                    className="cancel-button"
                    onClick={onCancel}
                >
                    Cancel
                </button>
            </form>
        </div>
    );
}

export default EditReading;
