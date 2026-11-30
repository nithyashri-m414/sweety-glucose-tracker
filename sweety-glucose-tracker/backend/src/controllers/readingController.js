const pool = require("../config/db");

const addReading = async (req, res) => {
    try {
        const { reading_date, time_slot, glucose_value } = req.body;

        // 1. Check required fields
        if (!reading_date || !time_slot || glucose_value === undefined) {
            return res.status(400).json({
                message: "Date, time slot and glucose value are required."
            });
        }

        // 2. Validate date
        const datePattern = /^\d{4}-\d{2}-\d{2}$/;

        if (!datePattern.test(reading_date)) {
            return res.status(400).json({
                message: "Date must be in YYYY-MM-DD format."
            });
        }

        const date = new Date(`${reading_date}T00:00:00Z`);

        if (
            Number.isNaN(date.getTime()) ||
            date.toISOString().slice(0, 10) !== reading_date
        ) {
            return res.status(400).json({
                message: "Invalid reading date."
            });
        }

        const today = new Date().toISOString().slice(0, 10);

        if (reading_date > today) {
            return res.status(400).json({
                message: "Future dates are not allowed."
            });
        }

        // 3. Validate time slot
        const allowedSlots = [
            "Morning fasting",
            "After breakfast",
            "After lunch",
            "After dinner"
        ];

        if (!allowedSlots.includes(time_slot)) {
            return res.status(400).json({
                message: "Invalid time slot."
            });
        }

        // 4. Validate glucose value
        if (
            !Number.isInteger(glucose_value) ||
            glucose_value < 40 ||
            glucose_value > 600
        ) {
            return res.status(400).json({
                message: "Glucose value must be an integer between 40 and 600."
            });
        }

        // 5. Get logged-in user's ID
        const userId = req.user.userId;

        // 6. Check daily reading count
        const countResult = await pool.query(
            `SELECT COUNT(*) 
             FROM readings 
             WHERE user_id = $1 AND reading_date = $2`,
            [userId, reading_date]
        );

        if (Number(countResult.rows[0].count) >= 4) {
            return res.status(400).json({
                message: "Maximum 4 readings allowed per day."
            });
        }

        // 7. Insert reading into database
        const result = await pool.query(
            `INSERT INTO readings
             (user_id, reading_date, time_slot, glucose_value)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [userId, reading_date, time_slot, glucose_value]
        );

        return res.status(201).json({
            message: "Glucose reading added successfully.",
            reading: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                message: "A reading already exists for this time slot and date."
            });
        }

        console.error("Add reading error:", error.message);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
};


const getReadings = async (req, res) => {
    try {
        const userId = req.user.userId;

        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.min(
            100,
            Math.max(1, parseInt(req.query.limit, 10) || 20)
        );

        const offset = (page - 1) * limit;

        const countResult = await pool.query(
            `SELECT COUNT(*) AS total
             FROM readings
             WHERE user_id = $1`,
            [userId]
        );

        const total = Number(countResult.rows[0].total);

        const result = await pool.query(
            `SELECT
                id,
                TO_CHAR(reading_date, 'YYYY-MM-DD') AS reading_date,
                time_slot,
                glucose_value,
                created_at,
                updated_at
             FROM readings
             WHERE user_id = $1
             ORDER BY reading_date DESC, created_at DESC
             LIMIT $2 OFFSET $3`,
            [userId, limit, offset]
        );

        res.status(200).json({
            message: "Readings fetched successfully",
            readings: result.rows,
            pagination: {
                currentPage: page,
                limit,
                totalRecords: total,
                totalPages: Math.ceil(total / limit)
            }
        });

    } catch (error) {
        console.error("Get readings error:", error);

        res.status(500).json({
            message: "Unable to fetch readings."
        });
    }
};


const updateReading = async (req, res) => {
    try {
        const { id } = req.params;
        const { reading_date, time_slot, glucose_value } = req.body;
        const userId = req.user.userId;

        // Check required fields
        if (!reading_date || !time_slot || glucose_value === undefined) {
            return res.status(400).json({
                message: "Date, time slot and glucose value are required."
            });
        }

        // Validate date format
        const datePattern = /^\d{4}-\d{2}-\d{2}$/;
        const date = new Date(`${reading_date}T00:00:00Z`);

        if (
            !datePattern.test(reading_date) ||
            Number.isNaN(date.getTime()) ||
            date.toISOString().slice(0, 10) !== reading_date
        ) {
            return res.status(400).json({
                message: "Invalid reading date."
            });
        }

        // Prevent future dates
        const today = new Date().toISOString().slice(0, 10);

        if (reading_date > today) {
            return res.status(400).json({
                message: "Future dates are not allowed."
            });
        }

        // Validate time slot
        const allowedSlots = [
            "Morning fasting",
            "After breakfast",
            "After lunch",
            "After dinner"
        ];

        if (!allowedSlots.includes(time_slot)) {
            return res.status(400).json({
                message: "Invalid time slot."
            });
        }

        // Validate glucose value
        if (
            !Number.isInteger(glucose_value) ||
            glucose_value < 40 ||
            glucose_value > 600
        ) {
            return res.status(400).json({
                message: "Glucose value must be an integer between 40 and 600."
            });
        }

        // Check whether reading belongs to the logged-in user
        const existingReading = await pool.query(
            `SELECT id, reading_date
     FROM readings
     WHERE id = $1 AND user_id = $2`,
            [id, userId]
        );

        if (existingReading.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found."
            });
        }

        // Check daily reading limit when changing the date
        const existingDate = String(existingReading.rows[0].reading_date).slice(0, 10);

        if (reading_date !== existingDate) {
            const countResult = await pool.query(
                `SELECT COUNT(*)
         FROM readings
         WHERE user_id = $1 AND reading_date = $2`,
                [userId, reading_date]
            );

            if (Number(countResult.rows[0].count) >= 4) {
                return res.status(400).json({
                    message: "Maximum 4 readings allowed per day."
                });
            }
        }

        // Update only the logged-in user's reading
        const result = await pool.query(
            `UPDATE readings
             SET reading_date = $1,
                 time_slot = $2,
                 glucose_value = $3,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $4 AND user_id = $5
             RETURNING *`,
            [reading_date, time_slot, glucose_value, id, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found."
            });
        }

        return res.status(200).json({
            message: "Glucose reading updated successfully.",
            reading: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                message: "A reading already exists for this time slot and date."
            });
        }

        console.error("Update reading error:", error.message);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
};

const deleteReading = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;

        const result = await pool.query(
            `DELETE FROM readings
             WHERE id = $1 AND user_id = $2
             RETURNING *`,
            [id, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found."
            });
        }

        return res.status(200).json({
            message: "Glucose reading deleted successfully.",
            reading: result.rows[0]
        });

    } catch (error) {
        console.error("Delete reading error:", error.message);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
};

module.exports = { addReading, getReadings, updateReading, deleteReading };