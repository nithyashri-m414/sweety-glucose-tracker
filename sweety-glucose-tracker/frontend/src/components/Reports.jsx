
import { useState } from "react";
import { Search, Filter, X } from "lucide-react";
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

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("all");
  const [selectedRange, setSelectedRange] = useState("all");

  const fetchReport = async (type, page = 1) => {
    setLoading(true);
    setError("");
    setReport(null);
    setReportType(type);

    setSearchTerm("");
    setSelectedSlot("all");
    setSelectedRange("all");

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

  // Search and filter currently loaded report readings
  const filteredReadings = (report?.readings || []).filter((reading) => {
    const readingDate = String(
      reading.reading_date || report?.date || ""
    ).slice(0, 10);

    const glucoseValue = Number(reading.glucose_value);
    const slot = reading.time_slot?.toLowerCase() || "";
    const search = searchTerm.trim().toLowerCase();

    const matchesSearch =
      readingDate.includes(search) ||
      String(reading.glucose_value).includes(search);

    const matchesSlot =
      selectedSlot === "all" ||
      slot === selectedSlot.toLowerCase();

    let matchesRange = true;

    if (selectedRange === "low") {
      matchesRange = glucoseValue >= 40 && glucoseValue < 100;
    } else if (selectedRange === "normal") {
      matchesRange = glucoseValue >= 100 && glucoseValue < 140;
    } else if (selectedRange === "high") {
      matchesRange = glucoseValue >= 140 && glucoseValue < 200;
    } else if (selectedRange === "very-high") {
      matchesRange = glucoseValue >= 200;
    }

    return matchesSearch && matchesSlot && matchesRange;
  });

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedSlot("all");
    setSelectedRange("all");
  };

  const hasActiveFilters =
    searchTerm !== "" ||
    selectedSlot !== "all" ||
    selectedRange !== "all";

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

        <button
          onClick={() => fetchReport("daily")}
          disabled={!date || loading}
        >
          Daily Report
        </button>

        <button
          onClick={() => fetchReport("monthly")}
          disabled={loading}
        >
          This Month
        </button>

        <button
          onClick={() => fetchReport("previous")}
          disabled={loading}
        >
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

          {/* Search and Filters */}
          <div className="report-filters">
            <h3>
              <Filter size={19} />
              Search & Filters
            </h3>

            <div className="report-filter-grid">
              <div className="report-search-box">
                <Search size={19} />

                <input
                  type="text"
                  placeholder="Search by date or glucose value..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <select
                value={selectedSlot}
                onChange={(e) => setSelectedSlot(e.target.value)}
              >
                <option value="all">All Time Slots</option>
                <option value="Morning fasting">Morning fasting</option>
                <option value="After breakfast">After breakfast</option>
                <option value="After lunch">After lunch</option>
                <option value="After dinner">After dinner</option>
              </select>

              <select
                value={selectedRange}
                onChange={(e) => setSelectedRange(e.target.value)}
              >
                <option value="all">All Glucose Values</option>
                <option value="low">40–99 mg/dL</option>
                <option value="normal">100–139 mg/dL</option>
                <option value="high">140–199 mg/dL</option>
                <option value="very-high">200+ mg/dL</option>
              </select>

              {hasActiveFilters && (
                <button
                  className="clear-filters-btn"
                  onClick={clearFilters}
                >
                  <X size={16} />
                  Clear Filters
                </button>
              )}
            </div>

            <p className="filter-result-count">
              Showing {filteredReadings.length} of{" "}
              {report.readings.length} readings on this page
            </p>
          </div>

          {filteredReadings.length === 0 ? (
            <p className="no-report-results">
              No matching readings found. Try changing your search or filters.
            </p>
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
                  {filteredReadings.map((reading) => (
                    <tr key={reading.id}>
                      <td>
                        {String(
                          reading.reading_date || report.date
                        ).slice(0, 10)}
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
                  disabled={
                    loading || report.pagination.currentPage === 1
                  }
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
                    report.pagination.currentPage ===
                      report.pagination.totalPages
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
