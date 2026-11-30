
import { Pencil, Trash2 } from "lucide-react";

function ReadingTable({
    readings,
    onEdit,
    onDelete,
    highlightedReadingId,
    recentUpdate
}) {
    if (readings.length === 0) {
        return (
            <section className="readings-section">
                <h2>Today's Glucose Readings</h2>
                <p>No readings recorded today.</p>
            </section>
        );
    }

    const renderUpdatedField = (reading, field, newValue) => {
        const change = recentUpdate?.readingId === reading.id
            ? recentUpdate.changes?.[field]
            : null;

        if (!change) {
            return newValue;
        }

        return (
            <div className="updated-field">
                <span className="old-value">
                    {change.oldValue}
                </span>

                <span className="change-arrow">→</span>

                <span className="new-value">
                    {change.newValue}
                </span>
            </div>
        );
    };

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
                        {readings.map((reading) => {
                            const isUpdated =
                                recentUpdate?.readingId === reading.id;

                            const isHighlighted =
                                String(highlightedReadingId) ===
                                String(reading.id);

                            return (
                                <tr
                                    key={reading.id}
                                    id={`reading-${reading.id}`}
                                    className={[
                                        isHighlighted ? "highlighted-reading" : "",
                                        isUpdated ? "recently-updated-row" : ""
                                    ].filter(Boolean).join(" ")}
                                >
                                    <td>
                                        {renderUpdatedField(
                                            reading,
                                            "time_slot",
                                            reading.time_slot
                                        )}
                                    </td>

                                    <td>
                                        {renderUpdatedField(
                                            reading,
                                            "glucose_value",
                                            `${reading.glucose_value} mg/dL`
                                        )}
                                    </td>

                                    <td>
                                        {renderUpdatedField(
                                            reading,
                                            "reading_date",
                                            String(reading.reading_date).slice(0, 10)
                                        )}
                                    </td>

                                    <td>
                                        <div className="table-actions">
                                            {isUpdated && (
                                                <span className="updated-badge">
                                                    Updated
                                                </span>
                                            )}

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
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </section>
    );
}

export default ReadingTable;
