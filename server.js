const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

// Serve frontend files (important)
app.use(express.static("public"));

/* ================= DATABASE CONNECTION ================= */

mongoose.connect("mongodb://127.0.0.1:27017/learnmate")
.then(() => console.log("✅ MongoDB Connected"))
.catch(err => console.log("❌ DB Error:", err));

/* ================= MODELS ================= */

// User
const User = mongoose.model("User", {
    username: String,
    password: String
});

// Task
const Task = mongoose.model("Task", {
    username: String,
    subj: String,
    topic: String,
    score: Number,
    examDate: String,
    priority: String
});

// Marks
const Mark = mongoose.model("Mark", {
    username: String,
    subj: String,
    score: Number,
    date: String
});

/* ================= ROUTES ================= */

// Register
app.post("/register", async (req, res) => {
    const { username, password } = req.body;

    let existing = await User.findOne({ username });
    if (existing) return res.send("User already exists");

    await User.create({ username, password });
    res.send("Registered successfully");
});

// Login
app.post("/login", async (req, res) => {
    const { username, password } = req.body;

    let user = await User.findOne({ username, password });

    if (user) {
        res.json({ success: true, username });
    } else {
        res.json({ success: false });
    }
});

// Add Task
app.post("/task", async (req, res) => {
    await Task.create(req.body);
    res.send("Task added");
});

// Get Tasks
app.get("/task/:username", async (req, res) => {
    let tasks = await Task.find({ username: req.params.username });
    res.json(tasks);
});

// Add Marks
app.post("/marks", async (req, res) => {
    await Mark.create(req.body);
    res.send("Marks added");
});

// Get Marks
app.get("/marks/:username", async (req, res) => {
    let marks = await Mark.find({ username: req.params.username });
    res.json(marks);
});

/* ================= SERVER ================= */

app.listen(5000, () => {
    console.log("🚀 Server running on http://localhost:5000");
});
