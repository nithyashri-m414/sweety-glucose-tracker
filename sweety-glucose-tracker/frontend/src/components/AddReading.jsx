
import { useState } from "react";
import api from "../services/api";
import "../styles/AddReading.css";

function AddReading({ onReadingAdded }) {
    const getToday = () => {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    };

    const [formData, setFormData] = useState({
        reading_date: getToday(),
        time_slot: "",
        glucose_value: "",
    });

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (event) => {
        setFormData({
            ...formData,
            [event.target.name]: event.target.value,
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        try {
            setLoading(true);

            await api.post("/readings", {
                reading_date: formData.reading_date,
                time_slot: formData.time_slot,
                glucose_value: Number(formData.glucose_value),
            });

            setSuccess("Glucose reading added successfully!");

            setFormData({
                reading_date: getToday(),
                time_slot: "",
                glucose_value: "",
            });

            if (onReadingAdded) {
                onReadingAdded();
            }

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to add reading. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="add-reading-card">
            <h2>Add Glucose Reading</h2>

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
                        <option value="">Select time slot</option>
                        <option value="Morning fasting">
                            Morning fasting
                        </option>
                        <option value="After breakfast">
                            After breakfast
                        </option>
                        <option value="After lunch">
                            After lunch
                        </option>
                        <option value="After dinner">
                            After dinner
                        </option>
                    </select>
                </div>

                <div className="form-group">
                    <label>Glucose Value (mg/dL)</label>

                    <input
                        type="number"
                        name="glucose_value"
                        placeholder="Enter glucose value"
                        value={formData.glucose_value}
                        onChange={handleChange}
                        min="40"
                        max="600"
                        step="1"
                        required
                    />
                </div>

                {error && (
                    <p className="form-error">{error}</p>
                )}

                {success && (
                    <p className="form-success">{success}</p>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="add-reading-button"
                >
                    {loading ? "Saving..." : "Save Reading"}
                </button>

            </form>
        </div>
    );
}

export default AddReading;
