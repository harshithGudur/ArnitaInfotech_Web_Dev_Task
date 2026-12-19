const express = require("express");
const cors = require("cors");
require("dotenv").config();

const pool = require("./db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const verifyAdmin = require("./middleware/auth");

const app = express();

app.use(cors());
app.use(express.json());


// ==========================================
// ADMIN LOGIN API
// ==========================================

app.post("/api/admin/login", async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: "Please enter username and password."
            });
        }

        const [admins] = await pool.query(
            "SELECT * FROM admins WHERE username = ?",
            [username]
        );

        if (admins.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid username or password."
            });
        }

        const admin = admins[0];

        const passwordMatch = await bcrypt.compare(
            password,
            admin.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid username or password."
            });
        }

        const token = jwt.sign(
            {
                id: admin.id,
                username: admin.username,
                role: "admin"
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "2h"
            }
        );

        res.json({
            success: true,
            message: "Admin login successful!",
            token: token,
            admin: {
                id: admin.id,
                username: admin.username,
                email: admin.email
            }
        });

    } catch (error) {
        console.error("Admin Login Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to process admin login."
        });
    }
});

// ==========================================
// HOME ROUTE
// ==========================================

app.get("/", (req, res) => {
    res.send("EventHub Backend is Running!");
});


// ==========================================
// TEST DATABASE CONNECTION
// ==========================================

app.get("/api/test-db", async (req, res) => {
    try {
        const connection = await pool.getConnection();
        connection.release();

        res.json({
            success: true,
            message: "MySQL Database Connected Successfully!"
        });

    } catch (error) {
        console.error("Database Error:", error);

        res.status(500).json({
            success: false,
            message: "Database Connection Failed"
        });
    }
});


// ==========================================
// GET ALL EVENTS
// ==========================================

app.get("/api/events", async (req, res) => {
    try {
        const [events] = await pool.query(
            "SELECT * FROM events ORDER BY id DESC"
        );

        res.json({
            success: true,
            count: events.length,
            events
        });

    } catch (error) {
        console.error("Fetch Events Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch events"
        });
    }
});


// ==========================================
// GET EVENT BY ID
// ==========================================

app.get("/api/events/:id", async (req, res) => {
    try {
        const [events] = await pool.query(
            "SELECT * FROM events WHERE id = ?",
            [req.params.id]
        );

        if (events.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        res.json({
            success: true,
            event: events[0]
        });

    } catch (error) {
        console.error("Event Details Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch event details"
        });
    }
});


// ==========================================
// ADD NEW EVENT - ADMIN ONLY
// ==========================================

app.post("/api/events", verifyAdmin, async (req, res) => {
    try {
        const {
            name,
            category,
            event_date,
            event_time,
            venue,
            description,
            organizer,
            price,
            total_seats
        } = req.body;

        if (!name || !event_date || !event_time || !venue || total_seats === undefined) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required event details."
            });
        }

        const seats = Number(total_seats);
        const ticketPrice = Number(price || 0);

        if (
            !Number.isInteger(seats) ||
            seats <= 0 ||
            !Number.isFinite(ticketPrice) ||
            ticketPrice < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid seat count or ticket price."
            });
        }

        const [result] = await pool.query(
            `INSERT INTO events
            (name, category, event_date, event_time, venue,
            description, organizer, price, total_seats, available_seats)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                name,
                category || null,
                event_date,
                event_time,
                venue,
                description || null,
                organizer || null,
                ticketPrice,
                seats,
                seats
            ]
        );

        res.status(201).json({
            success: true,
            message: "Event added successfully!",
            eventId: result.insertId
        });

    } catch (error) {
        console.error("Add Event Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to add event."
        });
    }
});


// ==========================================
// REGISTER FOR AN EVENT
// ==========================================

app.post("/api/register", async (req, res) => {
    const { name, email, mobile, college, event_id } = req.body;

    if (!name || !email || !mobile || !college || !event_id) {
        return res.status(400).json({
            success: false,
            message: "Please fill in all registration details."
        });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({
            success: false,
            message: "Please enter a valid email address."
        });
    }

    if (!/^\d{10}$/.test(String(mobile))) {
        return res.status(400).json({
            success: false,
            message: "Mobile number must contain 10 digits."
        });
    }

    let connection;

    try {
        connection = await pool.getConnection();
        await connection.beginTransaction();

        const [events] = await connection.query(
            "SELECT * FROM events WHERE id = ? FOR UPDATE",
            [event_id]
        );

        if (events.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "Event not found."
            });
        }

        if (events[0].available_seats <= 0) {
            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: "Sorry, no seats are available."
            });
        }

        const [existing] = await connection.query(
            "SELECT id FROM registrations WHERE event_id = ? AND email = ?",
            [event_id, email]
        );

        if (existing.length > 0) {
            await connection.rollback();

            return res.status(409).json({
                success: false,
                message: "You are already registered for this event."
            });
        }

        const [result] = await connection.query(
            `INSERT INTO registrations
            (name, email, mobile, college, event_id)
            VALUES (?, ?, ?, ?, ?)`,
            [name, email, mobile, college, event_id]
        );

        await connection.query(
            "UPDATE events SET available_seats = available_seats - 1 WHERE id = ?",
            [event_id]
        );

        await connection.commit();

        res.status(201).json({
            success: true,
            message: "Registration successful!",
            registrationId: result.insertId
        });

    } catch (error) {
        if (connection) await connection.rollback();

        console.error("Registration Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to complete registration."
        });

    } finally {
        if (connection) connection.release();
    }
});


// ==========================================
// GET ALL REGISTRATIONS - ADMIN ONLY
// ==========================================

app.get("/api/registrations", verifyAdmin, async (req, res) => {
    try {
        const [registrations] = await pool.query(`
            SELECT
                r.id,
                r.name,
                r.email,
                r.mobile,
                r.college,
                r.event_id,
                e.name AS event_name,
                r.registration_date,
                r.status
            FROM registrations r
            INNER JOIN events e ON r.event_id = e.id
            ORDER BY r.id DESC
        `);

        res.json({
            success: true,
            count: registrations.length,
            registrations
        });

    } catch (error) {
        console.error("Fetch Registrations Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch registrations."
        });
    }
});


// ==========================================
// UPDATE REGISTRATION - ADMIN ONLY
// ==========================================

app.put("/api/registrations/:id", verifyAdmin, async (req, res) => {
    try {
        const { name, email, mobile, college } = req.body;
        const registrationId = req.params.id;

        if (!/^\d+$/.test(registrationId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid registration ID."
            });
        }

        if (!name || !email || !mobile || !college) {
            return res.status(400).json({
                success: false,
                message: "Please provide all participant details."
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email."
            });
        }

        if (!/^\d{10}$/.test(String(mobile))) {
            return res.status(400).json({
                success: false,
                message: "Mobile number must contain 10 digits."
            });
        }

        const [existing] = await pool.query(
            "SELECT id FROM registrations WHERE id = ?",
            [registrationId]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Registration not found."
            });
        }

        await pool.query(
            `UPDATE registrations
             SET name = ?, email = ?, mobile = ?, college = ?
             WHERE id = ?`,
            [name, email, mobile, college, registrationId]
        );

        res.json({
            success: true,
            message: "Registration updated successfully!"
        });

    } catch (error) {
        console.error("Update Registration Error:", error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "This email is already registered for this event."
            });
        }

        res.status(500).json({
            success: false,
            message: "Unable to update registration."
        });
    }
});


// ==========================================
// CANCEL REGISTRATION - ADMIN ONLY
// ==========================================

app.put("/api/registrations/:id/cancel", verifyAdmin, async (req, res) => {
    let connection;

    try {
        const registrationId = req.params.id;

        if (!/^\d+$/.test(registrationId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid registration ID."
            });
        }

        connection = await pool.getConnection();
        await connection.beginTransaction();

        const [registrations] = await connection.query(
            "SELECT id, event_id, status FROM registrations WHERE id = ? FOR UPDATE",
            [registrationId]
        );

        if (registrations.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "Registration not found."
            });
        }

        const registration = registrations[0];

        if (registration.status === "cancelled") {
            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: "This registration is already cancelled."
            });
        }

        await connection.query(
            "UPDATE registrations SET status = 'cancelled' WHERE id = ?",
            [registrationId]
        );

        await connection.query(
            `UPDATE events
             SET available_seats = LEAST(total_seats, available_seats + 1)
             WHERE id = ?`,
            [registration.event_id]
        );

        await connection.commit();

        res.json({
            success: true,
            message: "Registration cancelled successfully. Seat restored."
        });

    } catch (error) {
        if (connection) {
            try {
                await connection.rollback();
            } catch (rollbackError) {
                console.error("Rollback Error:", rollbackError);
            }
        }

        console.error("Cancel Registration Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to cancel registration."
        });

    } finally {
        if (connection) connection.release();
    }
});


// ==========================================
// ADMIN DASHBOARD STATISTICS
// ==========================================

app.get("/api/admin/stats", verifyAdmin, async (req, res) => {
    try {
        const [[eventStats]] = await pool.query(`
            SELECT
                COUNT(*) AS total_events,
                COALESCE(SUM(available_seats), 0) AS available_seats,
                SUM(CASE WHEN available_seats = 0 THEN 1 ELSE 0 END) AS closed_events
            FROM events
        `);

        const [[registrationStats]] = await pool.query(`
            SELECT COUNT(*) AS total_registrations
            FROM registrations
            WHERE status = 'confirmed'
        `);

        res.json({
            success: true,
            stats: {
                total_events: eventStats.total_events,
                total_registrations: registrationStats.total_registrations,
                available_seats: eventStats.available_seats,
                closed_events: eventStats.closed_events
            }
        });

    } catch (error) {
        console.error("Dashboard Stats Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to load dashboard statistics."
        });
    }
});
// UPDATE EVENT
app.put("/api/events/:id", verifyAdmin, async (req, res) => {

    const eventId = req.params.id;

    const {
        name,
        category,
        event_date,
        event_time,
        venue,
        description,
        organizer,
        price,
        total_seats
    } = req.body;

    if (
        !name ||
        !category ||
        !event_date ||
        !event_time ||
        !venue ||
        !total_seats ||
        Number(total_seats) < 1
    ) {
        return res.status(400).json({
            success: false,
            message: "Please provide all required event details."
        });
    }

    let connection;

    try {

        connection = await pool.getConnection();
        await connection.beginTransaction();

        const [events] = await connection.query(
            "SELECT id FROM events WHERE id = ? FOR UPDATE",
            [eventId]
        );

        if (events.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "Event not found."
            });
        }

        const [registrations] = await connection.query(
            `SELECT COUNT(*) AS confirmedCount
             FROM registrations
             WHERE event_id = ? AND status = 'confirmed'`,
            [eventId]
        );

        const confirmedCount = Number(registrations[0].confirmedCount);
        const newTotalSeats = Number(total_seats);

        if (newTotalSeats < confirmedCount) {
            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: `Total seats cannot be less than ${confirmedCount} confirmed registrations.`
            });
        }

        const newAvailableSeats = newTotalSeats - confirmedCount;

        await connection.query(
            `UPDATE events
             SET name = ?,
                 category = ?,
                 event_date = ?,
                 event_time = ?,
                 venue = ?,
                 description = ?,
                 organizer = ?,
                 price = ?,
                 total_seats = ?,
                 available_seats = ?
             WHERE id = ?`,
            [
                name,
                category,
                event_date,
                event_time,
                venue,
                description || "",
                organizer || "",
                Number(price) || 0,
                newTotalSeats,
                newAvailableSeats,
                eventId
            ]
        );

        await connection.commit();

        res.json({
            success: true,
            message: "Event updated successfully."
        });

    } catch (error) {

        if (connection) {
            await connection.rollback();
        }

        console.error("Update Event Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to update event."
        });

    } finally {

        if (connection) {
            connection.release();
        }

    }

});

// ==========================================
// DELETE EVENT - ADMIN ONLY
// ==========================================

app.delete("/api/events/:id", verifyAdmin, async (req, res) => {
    try {
        const eventId = req.params.id;

        if (!/^\d+$/.test(eventId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid event ID."
            });
        }

        const [result] = await pool.query(
            "DELETE FROM events WHERE id = ?",
            [eventId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Event not found."
            });
        }

        res.json({
            success: true,
            message: "Event deleted successfully."
        });

    } catch (error) {
        console.error("Delete Event Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to delete event."
        });
    }
});


// ==========================================
// START SERVER
// ==========================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`EventHub Server running on port ${PORT}`);
});