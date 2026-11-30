
const pool = require("../config/db");

const getPagination = (req) => {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
        100,
        Math.max(1, parseInt(req.query.limit, 10) || 20)
    );

    return {
        page,
        limit,
        offset: (page - 1) * limit
    };
};

const getStatistics = async (userId, dateCondition, params) => {
    const result = await pool.query(
        `SELECT
            COUNT(*) AS count,
            MAX(glucose_value) AS highest,
            MIN(glucose_value) AS lowest,
            ROUND(AVG(glucose_value), 1) AS average
         FROM readings
         WHERE user_id = $1 AND ${dateCondition}`,
        params
    );

    const stats = result.rows[0];

    return {
        count: Number(stats.count),
        highest: stats.highest === null ? null : Number(stats.highest),
        lowest: stats.lowest === null ? null : Number(stats.lowest),
        average: stats.average === null ? null : Number(stats.average)
    };
};

const getDailyReport = async (req, res) => {
    try {
        const { date } = req.query;
        const userId = req.user.userId;
        const { page, limit, offset } = getPagination(req);

        const datePattern = /^\d{4}-\d{2}-\d{2}$/;
        const parsedDate = new Date(`${date}T00:00:00Z`);

        if (
            !date ||
            !datePattern.test(date) ||
            Number.isNaN(parsedDate.getTime()) ||
            parsedDate.toISOString().slice(0, 10) !== date
        ) {
            return res.status(400).json({
                message: "Invalid or missing report date. Use YYYY-MM-DD."
            });
        }

        const stats = await getStatistics(
            userId,
            "reading_date = $2",
            [userId, date]
        );

        const result = await pool.query(
            `SELECT
                id,
                TO_CHAR(reading_date, 'YYYY-MM-DD') AS reading_date,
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
                END
             LIMIT $3 OFFSET $4`,
            [userId, date, limit, offset]
        );

        return res.status(200).json({
            message: "Daily report generated successfully.",
            report: {
                date,
                readings: result.rows,
                ...stats,
                pagination: {
                    currentPage: page,
                    limit,
                    totalRecords: stats.count,
                    totalPages: Math.ceil(stats.count / limit)
                }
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
        const { page, limit, offset } = getPagination(req);

        const condition = `
            reading_date >= DATE_TRUNC('month', CURRENT_DATE)::DATE
            AND reading_date <= CURRENT_DATE
        `;

        const stats = await getStatistics(userId, condition, [userId]);

        const result = await pool.query(
            `SELECT
                id,
                TO_CHAR(reading_date, 'YYYY-MM-DD') AS reading_date,
                time_slot,
                glucose_value
             FROM readings
             WHERE user_id = $1
             AND ${condition}
             ORDER BY reading_date DESC, created_at DESC
             LIMIT $2 OFFSET $3`,
            [userId, limit, offset]
        );

        return res.status(200).json({
            message: "Month-to-date report generated successfully.",
            report: {
                readings: result.rows,
                ...stats,
                pagination: {
                    currentPage: page,
                    limit,
                    totalRecords: stats.count,
                    totalPages: Math.ceil(stats.count / limit)
                }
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
        const { page, limit, offset } = getPagination(req);

        const condition = `
            reading_date >=
                (DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '1 month')::DATE
            AND reading_date < DATE_TRUNC('month', CURRENT_DATE)::DATE
        `;

        const stats = await getStatistics(userId, condition, [userId]);

        const result = await pool.query(
            `SELECT
                id,
                TO_CHAR(reading_date, 'YYYY-MM-DD') AS reading_date,
                time_slot,
                glucose_value
             FROM readings
             WHERE user_id = $1
             AND ${condition}
             ORDER BY reading_date DESC, created_at DESC
             LIMIT $2 OFFSET $3`,
            [userId, limit, offset]
        );

        return res.status(200).json({
            message: "Previous month report generated successfully.",
            report: {
                readings: result.rows,
                ...stats,
                pagination: {
                    currentPage: page,
                    limit,
                    totalRecords: stats.count,
                    totalPages: Math.ceil(stats.count / limit)
                }
            }
        });

    } catch (error) {
        console.error("Previous month report error:", error.message);
        return res.status(500).json({
            message: "Internal server error."
        });
    }
};

module.exports = {
    getDailyReport,
    getMonthToDateReport,
    getPreviousMonthReport
};
