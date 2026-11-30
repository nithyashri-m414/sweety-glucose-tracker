
import { Pencil, Trash2 } from "lucide-react";

function ReadingTable({ readings, onEdit, onDelete }) {
    if (readings.length === 0) {
        return (
            <section className="readings-section">
                <h2>Today's Glucose Readings</h2>
                <p>No readings recorded today.</p>
            </section>
        );
    }

    return (
        <section className="readings-section">
            <h2>Today's Glucose Readings</h2>

            <div className="table-wrapper">
                <table className="reading-table">
                    <thead>
                        <tr>
                            <th>Time Slot</th>
                            <th>Glucose Value</th>
                            <th>Date</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {readings.map((reading) => (
                            <tr key={reading.id}>
                                <td>{reading.time_slot}</td>
                                <td>{reading.glucose_value} mg/dL</td>
                                <td>
                                    {String(reading.reading_date).slice(0, 10)}
                                </td>
                                <td>
                                    <div className="table-actions">
                                        <button
                                            className="icon-button edit-icon"
                                            onClick={() => onEdit(reading)}
                                            title="Edit reading"
                                            aria-label="Edit reading"
                                        >
                                            <Pencil size={17} />
                                        </button>

                                        <button
                                            className="icon-button delete-icon"
                                            onClick={() => onDelete(reading.id)}
                                            title="Delete reading"
                                            aria-label="Delete reading"
                                        >
                                            <Trash2 size={17} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}

export default ReadingTable;
