require("dotenv").config();

const readline = require("readline");
const bcrypt = require("bcrypt");
const pool = require("./config/db");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

rl.question("Enter new Admin password: ", async (password) => {
    try {
        if (!password || password.length < 8) {
            console.log("Password must be at least 8 characters.");
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const result = await pool.query(
            `UPDATE users
             SET password = $1
             WHERE email = $2 AND role = 'ADMIN'
             RETURNING id, email, role`,
            [hashedPassword, "userb@example.com"]
        );

        if (result.rowCount === 0) {
            console.log("Admin account not found.");
        } else {
            console.log("Admin password reset successfully!");
        }

    } catch (error) {
        console.error("Error:", error.message);
    } finally {
        rl.close();
        await pool.end();
    }
});