const express = require("express");
const mysql = require("mysql2");
const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname));

const db = mysql.createConnection({
    host: "127.0.0.1",
    user: "root",
    password: "",
    database: "Study_sarab"
});

db.connect((err) => {
    if (err) {
        console.log("Database connection failed");
        console.log(err);
    } else {
        console.log("Connected to MySQL");
    }
});

app.get("/", (req, res) => {
    res.sendFile(__dirname + "/login.html");
});

app.post("/login", (req, res) => {
    const email = req.body.email;
    const password = req.body.password;

    const sql = "SELECT * FROM users WHERE email = ? AND password = ?";
    db.query(sql, [email, password], (err, result) => {
        if (err) {
            res.send("Database error");
        } else if (result.length === 1) {
            res.redirect("/index.html");
        } else {
            res.send("Invalid email or password");
        }
    });
});

app.post("/register", (req, res) => {
    const fullname = req.body.fullname;
    const email = req.body.email;
    const phone = req.body.phone;
    const college = req.body.college;
    const department = req.body.department;
    const year = req.body.year;
    const password = req.body.password;

    const sql = "INSERT INTO users (fullname, email, phone, college, department, year, password) VALUES (?, ?, ?, ?, ?, ?, ?)";
    db.query(sql, [fullname, email, phone, college, department, year, password], (err) => {
        if (err) {
            res.send("Email already exists or error saving");
        } else {
            res.send("Account created successfully");
        }
    });
});

app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});