const pool = require("./config/db");
const bcrypt = require("bcrypt");

const seedDatabase = async () => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // 1. Create a demo user password hash
        const hashedPassword = await bcrypt.hash(
            "SweetyDemo@123",
            10
        );

        // 2. Check whether demo user already exists
        let userResult = await client.query(
            `SELECT id FROM users WHERE email = $1`,
            ["demo@sweety.com"]
        );

        let userId;

        if (userResult.rows.length === 0) {
            userResult = await client.query(
                `INSERT INTO users (name, email, password)
                 VALUES ($1, $2, $3)
                 RETURNING id`,
                ["Sweety Demo", "demo@sweety.com", hashedPassword]
            );

            userId = userResult.rows[0].id;
        } else {
            userId = userResult.rows[0].id;
        }

        // 3. Insert sample glucose readings
        const readings = [
            ["Morning fasting", 110],
            ["After breakfast", 140],
            ["After lunch", 130],
            ["After dinner", 120]
        ];

        for (const [timeSlot, glucoseValue] of readings) {
            await client.query(
                `INSERT INTO readings
                 (user_id, reading_date, time_slot, glucose_value)
                 VALUES ($1, CURRENT_DATE, $2, $3)
                 ON CONFLICT (user_id, reading_date, time_slot)
                 DO NOTHING`,
                [userId, timeSlot, glucoseValue]
            );
        }

        await client.query("COMMIT");

        console.log("Database seeded successfully!");
        console.log("Demo email: demo@sweety.com");
        console.log("Demo password: SweetyDemo@123");

    } catch (error) {
        await client.query("ROLLBACK");
        console.error("Seed error:", error.message);
    } finally {
        client.release();
        await pool.end();
    }
};

seedDatabase();
