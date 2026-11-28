const pool = require("../config/db");

const getDailyReport = async (req, res) => {
    try {
        const { date } = req.query;
        const userId = req.user.userId;

        // Check date
        if (!date) {
            return res.status(400).json({
                message: "Report date is required."
            });
        }

        // Validate date format and actual date
        const datePattern = /^\d{4}-\d{2}-\d{2}$/;
        const parsedDate = new Date(`${date}T00:00:00Z`);

        if (
            !datePattern.test(date) ||
            Number.isNaN(parsedDate.getTime()) ||
            parsedDate.toISOString().slice(0, 10) !== date
        ) {
            return res.status(400).json({
                message: "Invalid date format. Use YYYY-MM-DD."
            });
        }

        // Get readings and calculate statistics
        const result = await pool.query(
            `SELECT
                id,
                reading_date,
                time_slot,
                glucose_value
             FROM readings
             WHERE user_id = $1 AND reading_date = $2
             ORDER BY
                CASE time_slot
                    WHEN 'Morning fasting' THEN 1
                    WHEN 'After breakfast' THEN 2
                    WHEN 'After lunch' THEN 3
                    WHEN 'After dinner' THEN 4
                END`,
            [userId, date]
        );

        // Handle empty readings
        if (result.rows.length === 0) {
            return res.status(200).json({
                message: "No readings found for this date.",
                report: {
                    date,
                    readings: [],
                    highest: null,
                    lowest: null,
                    average: null,
                    count: 0
                }
            });
        }

        const values = result.rows.map(
            (reading) => reading.glucose_value
        );

        const highest = Math.max(...values);
        const lowest = Math.min(...values);

        const average = Number(
            (values.reduce((total, value) => total + value, 0) / values.length).toFixed(1)
        );

        return res.status(200).json({
            message: "Daily report generated successfully.",
            report: {
                date,
                readings: result.rows,
                highest,
                lowest,
                average,
                count: values.length
            }
        });

    } catch (error) {
        console.error("Daily report error:", error.message);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
};

const getMonthToDateReport = async (req, res) => {
    try {
        const userId = req.user.userId;

        // Get current month's readings
        const result = await pool.query(
            `SELECT
                id,
                reading_date,
                time_slot,
                glucose_value
             FROM readings
             WHERE user_id = $1
             AND reading_date >= DATE_TRUNC('month', CURRENT_DATE)::DATE
             AND reading_date <= CURRENT_DATE
             ORDER BY reading_date DESC, created_at DESC`,
            [userId]
        );

        // Handle empty readings
        if (result.rows.length === 0) {
            return res.status(200).json({
                message: "No readings found for this month.",
                report: {
                    readings: [],
                    highest: null,
                    lowest: null,
                    average: null,
                    count: 0
                }
            });
        }

        const values = result.rows.map(
            (reading) => reading.glucose_value
        );

        const highest = Math.max(...values);
        const lowest = Math.min(...values);

        const average = Number(
            (
                values.reduce((total, value) => total + value, 0) /
                values.length
            ).toFixed(1)
        );

        return res.status(200).json({
            message: "Month-to-date report generated successfully.",
            report: {
                readings: result.rows,
                highest,
                lowest,
                average,
                count: values.length
            }
        });

    } catch (error) {
        console.error("Monthly report error:", error.message);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
};

const getPreviousMonthReport = async (req, res) => {
    try {
        const userId = req.user.userId;

        // Get previous full month's readings
        const result = await pool.query(
            `SELECT
                id,
                reading_date,
                time_slot,
                glucose_value
             FROM readings
             WHERE user_id = $1
             AND reading_date >=
                 (DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '1 month')::DATE
             AND reading_date <
                 DATE_TRUNC('month', CURRENT_DATE)::DATE
             ORDER BY reading_date DESC, created_at DESC`,
            [userId]
        );

        // Handle empty readings
        if (result.rows.length === 0) {
            return res.status(200).json({
                message: "No readings found for the previous month.",
                report: {
                    readings: [],
                    highest: null,
                    lowest: null,
                    average: null,
                    count: 0
                }
            });
        }

        const values = result.rows.map(
            (reading) => reading.glucose_value
        );

        const highest = Math.max(...values);
        const lowest = Math.min(...values);

        const average = Number(
            (
                values.reduce((total, value) => total + value, 0) /
                values.length
            ).toFixed(1)
        );

        return res.status(200).json({
            message: "Previous month report generated successfully.",
            report: {
                readings: result.rows,
                highest,
                lowest,
                average,
                count: values.length
            }
        });

    } catch (error) {
        console.error("Previous month report error:", error.message);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
};

module.exports = { getDailyReport, getMonthToDateReport,getPreviousMonthReport };