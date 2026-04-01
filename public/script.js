let users = JSON.parse(localStorage.getItem("users")) || {};
let currentUser = JSON.parse(sessionStorage.getItem("user")) || null;
let myChart = null; // Variable to store the chart instance

// STORAGE HELPERS
function getTasks() {
    return JSON.parse(localStorage.getItem("tasks_" + currentUser.name)) || [];
}
function saveTasks(data) {
    localStorage.setItem("tasks_" + currentUser.name, JSON.stringify(data));
}
function getMarks() {
    return JSON.parse(localStorage.getItem("marks_" + currentUser.name)) || [];
}
function saveMarks(data) {
    localStorage.setItem("marks_" + currentUser.name, JSON.stringify(data));
}

let timer = null, timeLeft = 0;

// AUTH FUNCTIONS
function showPage(page) {
    document.querySelectorAll(".form-content").forEach(f => f.classList.add("hidden"));
    document.getElementById(page + "-form").classList.remove("hidden");
}

function handleRegister() {
    let user = document.getElementById("reg-user").value;
    let pass = document.getElementById("reg-pass").value;
    if (!user || !pass) return alert("Enter details");
    users[user] = { password: pass };
    localStorage.setItem("users", JSON.stringify(users));
    alert("Registered successfully!");
    showPage("login");
}

function handleLogin() {
    let user = document.getElementById("login-username").value;
    let pass = document.getElementById("login-pass").value;
    if (users[user] && users[user].password === pass) {
        currentUser = { name: user };
        sessionStorage.setItem("user", JSON.stringify(currentUser));
        loadDashboard();
    } else alert("Invalid Credentials");
}

function resetPassword() {
    let user = document.getElementById("reset-user").value;
    let newPass = document.getElementById("new-pass").value;
    let confirm = document.getElementById("confirm-pass").value;
    if (newPass !== confirm) return alert("Passwords do not match");
    if (users[user]) {
        users[user].password = newPass;
        localStorage.setItem("users", JSON.stringify(users));
        alert("Password Updated");
        showPage("login");
    }
}

// DASHBOARD INITIALIZATION
function loadDashboard() {
    document.getElementById("auth-container").classList.add("hidden");
    document.getElementById("dashboard").classList.remove("hidden");
    document.getElementById("user-display").innerText = "Welcome, " + currentUser.name;

    renderTasks();
    renderExams();
    renderMarks();
    initChart();
    showQuote();
}

// TASK & EXAM LOGIC
function addTask() {
    let tasks = getTasks();
    let subj = document.getElementById("subj-input").value;
    let topic = document.getElementById("topic-input").value;
    let score = parseInt(document.getElementById("score-input").value) || 0;
    let examDate = document.getElementById("exam-date").value;

    if (!subj || !topic || !examDate) return alert("Please provide Subject, Topic, and Exam Date");

    let priority = "Low";
    if (score <= 50) priority = "High";
    else if (score <= 75) priority = "Medium";

    tasks.push({ id: Date.now(), subj, topic, score, examDate, priority });
    saveTasks(tasks);

    // Clear inputs
    document.getElementById("subj-input").value = "";
    document.getElementById("topic-input").value = "";

    renderTasks();
    renderExams();
    initChart(); // Update chart with new subject
}

function deleteTask(id) {
    let tasks = getTasks().filter(t => t.id !== id);
    saveTasks(tasks);
    renderTasks();
    renderExams();
    initChart();
}

// RENDERERS
function renderTasks() {
    let tasks = getTasks();
    let el = document.getElementById("task-container");
    el.innerHTML = tasks.map(t => `
        <div class="glass-card" style="margin-top:10px; font-size:13px;">
            <b>${t.subj}</b>: ${t.topic}<br>
            Baseline: ${t.score}% | Priority: <span style="color:${t.priority === 'High' ? '#ff4444' : '#00f2ff'}">${t.priority}</span><br>
            <button class="neon-btn small" style="font-size:10px; padding:5px;" onclick="addMarks('${t.subj}')">Log New Mark</button>
            <button class="neon-btn small" style="font-size:10px; padding:5px; border-color:red; color:red;" onclick="deleteTask(${t.id})">Del</button>
        </div>`).join("");
}

function renderExams() {
    let tasks = getTasks();
    document.getElementById("exam-list").innerHTML = tasks.map(t => {
        let diff = new Date(t.examDate) - new Date();
        let days = Math.ceil(diff / (1000 * 60 * 60 * 24));
        let status = days < 0 ? "Expired" : days + " days left";
        return `<div style="margin-bottom:5px;"><b>${t.subj}</b>: <span style="color:#00f2ff">${status}</span></div>`;
    }).join("");
}

function renderMarks() {
    let marks = getMarks();
    document.getElementById("marks-list").innerHTML = marks.map(m => 
        `<div style="font-size:12px;">${m.subj}: <b>${m.score}%</b></div>`
    ).join("");
}

function addMarks(subj) {
    let score = prompt("Enter the marks obtained for " + subj);
    if (score === null || score === "") return;
    let marks = getMarks();
    marks.push({ subj, score: parseInt(score), date: new Date().toLocaleDateString() });
    saveMarks(marks);
    renderMarks();
    initChart();
}

// ANALYTICS CHART
function initChart() {
    let tasks = getTasks();
    let labels = tasks.map(t => t.subj);
    let data = tasks.map(t => t.score);

    const ctx = document.getElementById("progressChart").getContext('2d');
    
    if (myChart) myChart.destroy(); // Destroy old chart before creating new one

    myChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Subject Mastery (%)',
                data: data,
                backgroundColor: 'rgba(0, 242, 255, 0.5)',
                borderColor: '#00f2ff',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { beginAtZero: true, max: 100, ticks: { color: "#fff" } },
                x: { ticks: { color: "#fff" } }
            },
            plugins: { legend: { labels: { color: '#fff' } } }
        }
    });
}

// TIMER
function toggleTimer() {
    let btn = document.getElementById("timer-btn");
    if (!timer) {
        if (timeLeft === 0) {
            let mins = parseInt(document.getElementById("timer-input").value);
            if (!mins) return alert("Enter minutes");
            timeLeft = mins * 60;
        }
        timer = setInterval(() => {
            timeLeft--;
            let m = Math.floor(timeLeft / 60);
            let s = timeLeft % 60;
            document.getElementById("timer-display").innerText = `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
            if (timeLeft <= 0) {
                clearInterval(timer);
                timer = null;
                alert("Session Complete!");
                btn.innerText = "Start";
            }
        }, 1000);
        btn.innerText = "Pause";
    } else {
        clearInterval(timer);
        timer = null;
        btn.innerText = "Resume";
    }
}

// AI DYNAMIC PLANNING
function generateAISchedule() {
    let tasks = getTasks();
    let out = document.getElementById("ai-output");
    if (tasks.length === 0) return out.innerHTML = "No subjects added yet!";
    
    out.innerHTML = "<i>AI Analyzing deadlines and scores...</i>";

    setTimeout(() => {
        // Logic: Prioritize by days remaining (closest first) and score (lowest first)
        let plan = tasks.sort((a, b) => {
            let daysA = new Date(a.examDate) - new Date();
            let daysB = new Date(b.examDate) - new Date();
            return daysA - daysB; // Sort by date
        }).map(t => {
            let days = Math.ceil((new Date(t.examDate) - new Date()) / (1000 * 60 * 60 * 24));
            let intensity = t.score < 50 ? "Focus on Fundamentals (90 mins)" : "Revision & Practice (45 mins)";
            return `📅 <b>${t.subj}</b>: ${intensity} <br> <small>(${days} days left | Current: ${t.score}%)</small>`;
        });

        out.innerHTML = "<b>Recommended Plan:</b><br>" + plan.join("<br><br>");
    }, 1200);
}

function showQuote() {
    let q = ["Consistency is key", "Small steps everyday", "Focus on the process", "Believe in your prep"];
    document.getElementById("quote-box").innerHTML = `<div style="margin-top:15px; color:#00f2ff; font-style:italic">"${q[Math.floor(Math.random() * q.length)]}"</div>`;
}

function logout() {
    sessionStorage.clear();
    location.reload();
}

// AUTO LOAD ON REFRESH
if (currentUser) {
    // Ensure data exists for chart
    window.onload = loadDashboard;
}