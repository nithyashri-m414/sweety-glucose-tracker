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

module.exports = { addReading };