const bcrypt = require("bcryptjs");
const pool = require("./db");
require("dotenv").config();

async function createAdmin() {
    try {
        const username = process.env.ADMIN_USERNAME;
        const email = process.env.ADMIN_EMAIL;
        const password = process.env.ADMIN_PASSWORD;

        if (!username || !email || !password) {
            throw new Error("Admin credentials are missing from .env");
        }

        if (password.length < 8) {
            throw new Error("Admin password must be at least 8 characters.");
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        await pool.query(
            `INSERT INTO admins (username, email, password)
             VALUES (?, ?, ?)`,
            [username, email, hashedPassword]
        );

        console.log("Admin account created successfully!");

    } catch (error) {
        console.error("Admin Creation Error:", error.message);
    } finally {
        await pool.end();
    }
}

createAdmin();