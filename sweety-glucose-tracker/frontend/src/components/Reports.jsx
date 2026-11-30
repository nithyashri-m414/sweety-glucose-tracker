
import { useState } from "react";
import api from "../services/api";
import "../styles/Reports.css";

function Reports() {
  const getToday = () => {
    const today = new Date();
    return [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0"),
    ].join("-");
  };

  const [date, setDate] = useState(getToday());
  const [report, setReport] = useState(null);
  const [reportType, setReportType] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchReport = async (type, page = 1) => {
    setLoading(true);
    setError("");
    setReport(null);
    setReportType(type);

    try {
      let response;

      if (type === "daily") {
        response = await api.get(
          `/reports/daily?date=${date}&page=1&limit=20`
        );
      } else if (type === "monthly") {
        response = await api.get(
          `/reports/monthly?page=${page}&limit=20`
        );
      } else {
        response = await api.get(
          `/reports/previous-month?page=${page}&limit=20`
        );
      }

      setReport(response.data.report);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to fetch report."
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (page) => {
    fetchReport(reportType, page);
  };

  return (
    <section className="reports-section" id="reports-section">
      <h2>Glucose Reports</h2>

      <div className="report-controls">
        <label>Select Date for Daily Report</label>

        <input
          type="date"
          value={date}
          max={getToday()}
          onChange={(e) => setDate(e.target.value)}
        />

        <button onClick={() => fetchReport("daily")} disabled={!date || loading}>
          Daily Report
        </button>

        <button onClick={() => fetchReport("monthly")} disabled={loading}>
          This Month
        </button>

        <button onClick={() => fetchReport("previous")} disabled={loading}>
          Previous Month
        </button>
      </div>

      {loading && <p>Loading report...</p>}
      {error && <p className="report-error">{error}</p>}

      {report && (
        <div className="report-results">
          <h3>
            {reportType === "daily"
              ? `Daily Report - ${report.date}`
              : reportType === "monthly"
              ? "Month-to-date Report"
              : "Previous Month Report"}
          </h3>

          <div className="report-summary">
            <div>
              <h4>Highest</h4>
              <p>{report.highest ?? "--"} mg/dL</p>
            </div>

            <div>
              <h4>Lowest</h4>
              <p>{report.lowest ?? "--"} mg/dL</p>
            </div>

            <div>
              <h4>Average</h4>
              <p>{report.average ?? "--"} mg/dL</p>
            </div>

            <div>
              <h4>Total Readings</h4>
              <p>{report.count}</p>
            </div>
          </div>

          {report.readings.length === 0 ? (
            <p>No readings available for this report.</p>
          ) : (
            <div className="report-table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Time Slot</th>
                    <th>Glucose Value</th>
                  </tr>
                </thead>

                <tbody>
                  {report.readings.map((reading) => (
                    <tr key={reading.id}>
                      <td>
                        {String(reading.reading_date || report.date).slice(0, 10)}
                      </td>
                      <td>{reading.time_slot}</td>
                      <td>{reading.glucose_value} mg/dL</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {reportType !== "daily" &&
            report.pagination &&
            report.pagination.totalPages > 1 && (
              <div className="report-pagination">
                <button
                  onClick={() =>
                    handlePageChange(report.pagination.currentPage - 1)
                  }
                  disabled={loading || report.pagination.currentPage === 1}
                >
                  Previous
                </button>

                <span>
                  Page {report.pagination.currentPage} of{" "}
                  {report.pagination.totalPages}
                </span>

                <button
                  onClick={() =>
                    handlePageChange(report.pagination.currentPage + 1)
                  }
                  disabled={
                    loading ||
                    report.pagination.currentPage === report.pagination.totalPages
                  }
                >
                  Next
                </button>
              </div>
            )}
        </div>
      )}
    </section>
  );
}

export default Reports;
