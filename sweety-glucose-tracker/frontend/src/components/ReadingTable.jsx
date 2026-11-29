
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
                <table>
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
                                    <button
                                        className="edit-button"
                                        onClick={() => onEdit(reading)}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        className="delete-button"
                                        onClick={() => onDelete(reading.id)}
                                    >
                                        Delete
                                    </button>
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
