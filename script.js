// ========================================
// FocusFlow - Time Management App v2.0
// ========================================

let timerInterval;
let timeRemaining = 25 * 60;
let isRunning = false;
let currentMode = 'focus';
let sessionsCompleted = 0;
let currentTimerMinutes = 25;

const MODES = {
    focus: 25 * 60,
    short: 5 * 60,
    long: 15 * 60
};

const QUOTES = [
    { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
    { text: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
    { text: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar" },
    { text: "The way to get started is to quit talking and begin doing.", author: "Walt Disney" },
    { text: "Success is the sum of small efforts repeated day in and day out.", author: "Robert Collier" }
];

// ========================================
// Navigation
// ========================================
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.section');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);

            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            sections.forEach(section => {
                section.classList.remove('active');
                if (section.id === targetId) {
                    section.classList.add('active');
                }
            });

            if (targetId === 'analytics') {
                updateAnalytics();
            } else if (targetId === 'history') {
                renderAllHistory('all');
            }
        });
    });
}

// ========================================
// Timer Functions
// ========================================
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function updateTimerDisplay() {
    document.getElementById('timerDisplay').textContent = formatTime(timeRemaining);
}

function startTimer() {
    if (isRunning) return;

    isRunning = true;
    document.getElementById('startBtn').disabled = true;
    document.getElementById('pauseBtn').disabled = false;
    document.getElementById('timerDisplay').classList.add('running');

    timerInterval = setInterval(() => {
        timeRemaining--;
        updateTimerDisplay();

        if (timeRemaining <= 0) {
            completeSession();
        }
    }, 1000);
}

function pauseTimer() {
    isRunning = false;
    clearInterval(timerInterval);
    document.getElementById('startBtn').disabled = false;
    document.getElementById('pauseBtn').disabled = true;
    document.getElementById('timerDisplay').classList.remove('running');
}

function resetTimer() {
    pauseTimer();
    timeRemaining = currentTimerMinutes * 60;
    updateTimerDisplay();
}

function completeSession() {
    pauseTimer();

    const sound = document.getElementById('timerSound');
    sound.play().catch(e => console.log('Sound play failed:', e));

    if (currentMode === 'focus') {
        sessionsCompleted++;
        updateSessionsToday();
        updateTotalMinutes(currentTimerMinutes);
        checkAndUpdateStreak();
    }

    timeRemaining = currentTimerMinutes * 60;
    updateTimerDisplay();

    alert('🎉 Session completed! Great work!');
}

function switchMode(mode, minutes) {
    currentMode = mode;
    currentTimerMinutes = minutes;
    pauseTimer();
    timeRemaining = minutes * 60;
    updateTimerDisplay();

    document.querySelectorAll('.mode-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.mode === mode) {
            btn.classList.add('active');
        }
    });

    const labels = {
        focus: 'Focus Time',
        short: 'Short Break',
        long: 'Long Break'
    };
    document.getElementById('timerLabel').textContent = labels[mode];
}

function setCustomTimer() {
    const customMinutes = parseInt(document.getElementById('customMinutes').value);

    if (customMinutes < 1 || customMinutes > 60) {
        alert('Please enter a time between 1 and 60 minutes');
        return;
    }

    currentMode = 'custom';
    currentTimerMinutes = customMinutes;
    pauseTimer();
    timeRemaining = customMinutes * 60;
    updateTimerDisplay();

    document.querySelectorAll('.mode-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById('timerLabel').textContent = `Custom Timer (${customMinutes} min)`;

    alert(`✅ Timer set to ${customMinutes} minutes!`);
}

function updateSessionsToday() {
    document.getElementById('sessionsToday').textContent = sessionsCompleted;
}

function initTimer() {
    updateTimerDisplay();
    updateSessionsToday();

    document.getElementById('startBtn').addEventListener('click', startTimer);
    document.getElementById('pauseBtn').addEventListener('click', pauseTimer);
    document.getElementById('resetBtn').addEventListener('click', resetTimer);
    document.getElementById('setCustomBtn').addEventListener('click', setCustomTimer);

    document.querySelectorAll('.mode-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const minutes = parseInt(btn.dataset.minutes);
            switchMode(btn.dataset.mode, minutes);
        });
    });
}

// ========================================
// Task Management
// ========================================
function getTasks() {
    return JSON.parse(localStorage.getItem('tasks')) || [];
}

function saveTasks(tasks) {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function getTaskHistory() {
    return JSON.parse(localStorage.getItem('taskHistory')) || [];
}

function saveTaskHistory(history) {
    localStorage.setItem('taskHistory', JSON.stringify(history));
}

function addToTaskHistory(task) {
    const history = getTaskHistory();
    history.unshift({
        text: task.text,
        priority: task.priority,
        completedAt: Date.now()
    });
    saveTaskHistory(history);
}

function renderTasks() {
    const tasks = getTasks();
    const taskList = document.getElementById('taskList');
    const emptyState = document.getElementById('tasksEmpty');

    if (tasks.length === 0) {
        taskList.style.display = 'none';
        emptyState.classList.remove('hidden');
        return;
    }

    taskList.style.display = 'flex';
    emptyState.classList.add('hidden');
    taskList.innerHTML = '';

    tasks.forEach((task, index) => {
        const taskEl = document.createElement('div');
        taskEl.className = `task-item ${task.priority} ${task.completed ? 'completed' : ''}`;
        taskEl.innerHTML = `
            <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
            <span class="task-text">${task.text}</span>
            <button class="task-delete"><i class="fas fa-trash"></i></button>
        `;

        taskEl.querySelector('.task-checkbox').addEventListener('change', () => {
            task.completed = !task.completed;
            if (task.completed) {
                addToTaskHistory(task);
                updateCompletedTasks();
            }
            saveTasks(tasks);
            renderTasks();
        });

        taskEl.querySelector('.task-delete').addEventListener('click', () => {
            tasks.splice(index, 1);
            saveTasks(tasks);
            renderTasks();
        });

        taskList.appendChild(taskEl);
    });
}

function addTask() {
    const input = document.getElementById('taskInput');
    const priority = document.getElementById('taskPriority').value;
    const text = input.value.trim();

    if (!text) return;

    const tasks = getTasks();
    tasks.push({
        text,
        priority,
        completed: false,
        createdAt: Date.now()
    });

    saveTasks(tasks);
    renderTasks();
    input.value = '';
}

function initTasks() {
    renderTasks();
    document.getElementById('addTaskBtn').addEventListener('click', addTask);
    document.getElementById('taskInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTask();
    });
}

// ========================================
// Goals Management
// ========================================
function getGoals() {
    return JSON.parse(localStorage.getItem('goals')) || [];
}

function saveGoals(goals) {
    localStorage.setItem('goals', JSON.stringify(goals));
}

function getGoalHistory() {
    return JSON.parse(localStorage.getItem('goalHistory')) || [];
}

function saveGoalHistory(history) {
    localStorage.setItem('goalHistory', JSON.stringify(history));
}

function addToGoalHistory(goal) {
    const history = getGoalHistory();
    history.unshift({
        text: goal.text,
        completedAt: Date.now()
    });
    saveGoalHistory(history);
}

function updateProgress() {
    const goals = getGoals();
    const completed = goals.filter(g => g.completed).length;
    const total = goals.length;
    const percentage = total > 0 ? (completed / total) * 100 : 0;

    document.getElementById('progressText').textContent = `${completed} / ${total}`;
    document.getElementById('progressFill').style.width = `${percentage}%`;
}

function renderGoals() {
    const goals = getGoals();
    const goalList = document.getElementById('goalList');
    const emptyState = document.getElementById('goalsEmpty');

    if (goals.length === 0) {
        goalList.style.display = 'none';
        emptyState.classList.remove('hidden');
        updateProgress();
        return;
    }

    goalList.style.display = 'flex';
    emptyState.classList.add('hidden');
    goalList.innerHTML = '';

    goals.forEach((goal, index) => {
        const goalEl = document.createElement('div');
        goalEl.className = `goal-item ${goal.completed ? 'completed' : ''}`;
        goalEl.innerHTML = `
            <input type="checkbox" class="goal-checkbox" ${goal.completed ? 'checked' : ''}>
            <span class="goal-text">${goal.text}</span>
            <button class="goal-delete"><i class="fas fa-trash"></i></button>
        `;

        goalEl.querySelector('.goal-checkbox').addEventListener('change', () => {
            goal.completed = !goal.completed;
            if (goal.completed) {
                addToGoalHistory(goal);
                updateCompletedGoals();
            }
            saveGoals(goals);
            renderGoals();
            updateProgress();
        });

        goalEl.querySelector('.goal-delete').addEventListener('click', () => {
            goals.splice(index, 1);
            saveGoals(goals);
            renderGoals();
            updateProgress();
        });

        goalList.appendChild(goalEl);
    });

    updateProgress();
}

function addGoal() {
    const input = document.getElementById('goalInput');
    const text = input.value.trim();

    if (!text) return;

    const goals = getGoals();
    goals.push({
        text,
        completed: false,
        createdAt: Date.now()
    });

    saveGoals(goals);
    renderGoals();
    input.value = '';
}

function initGoals() {
    renderGoals();
    document.getElementById('addGoalBtn').addEventListener('click', addGoal);
    document.getElementById('goalInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addGoal();
    });
}

// ========================================
// History Functions
// ========================================
function formatDate(timestamp) {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
        return `Today at ${date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
    } else if (date.toDateString() === yesterday.toDateString()) {
        return `Yesterday at ${date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
    } else {
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
}

function filterHistory(history, filter) {
    const now = Date.now();
    const oneDay = 24 * 60 * 60 * 1000;
    const oneWeek = 7 * oneDay;
    const oneMonth = 30 * oneDay;

    switch(filter) {
        case 'today':
            return history.filter(item => {
                const itemDate = new Date(item.completedAt).toDateString();
                const todayDate = new Date().toDateString();
                return itemDate === todayDate;
            });
        case 'week':
            return history.filter(item => (now - item.completedAt) <= oneWeek);
        case 'month':
            return history.filter(item => (now - item.completedAt) <= oneMonth);
        default:
            return history;
    }
}

function renderTaskHistory(filter = 'all') {
    const allHistory = getTaskHistory();
    const history = filterHistory(allHistory, filter);
    const historyList = document.getElementById('taskHistoryList');
    const emptyState = document.getElementById('taskHistoryEmpty');

    if (history.length === 0) {
        historyList.style.display = 'none';
        emptyState.classList.remove('hidden');
        return;
    }

    historyList.style.display = 'flex';
    emptyState.classList.add('hidden');
    historyList.innerHTML = '';

    history.forEach(item => {
        const historyEl = document.createElement('div');
        historyEl.className = 'history-item';
        historyEl.innerHTML = `
            <div class="history-icon">
                <i class="fas fa-check-circle"></i>
            </div>
            <div class="history-content">
                <div class="history-text">${item.text}</div>
                <div class="history-meta">
                    <span class="priority-tag ${item.priority}">${item.priority}</span>
                    <span class="history-date">${formatDate(item.completedAt)}</span>
                </div>
            </div>
        `;
        historyList.appendChild(historyEl);
    });
}

function renderGoalHistory(filter = 'all') {
    const allHistory = getGoalHistory();
    const history = filterHistory(allHistory, filter);
    const historyList = document.getElementById('goalHistoryList');
    const emptyState = document.getElementById('goalHistoryEmpty');

    if (history.length === 0) {
        historyList.style.display = 'none';
        emptyState.classList.remove('hidden');
        return;
    }

    historyList.style.display = 'flex';
    emptyState.classList.add('hidden');
    historyList.innerHTML = '';

    history.forEach(item => {
        const historyEl = document.createElement('div');
        historyEl.className = 'history-item';
        historyEl.innerHTML = `
            <div class="history-icon" style="background: linear-gradient(135deg, #8b5cf6, #7c3aed);">
                <i class="fas fa-star"></i>
            </div>
            <div class="history-content">
                <div class="history-text">${item.text}</div>
                <div class="history-meta">
                    <span class="history-date">${formatDate(item.completedAt)}</span>
                </div>
            </div>
        `;
        historyList.appendChild(historyEl);
    });
}

function renderAllHistory(filter) {
    renderTaskHistory(filter);
    renderGoalHistory(filter);
}

function initHistory() {
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderAllHistory(btn.dataset.filter);
        });
    });

    document.getElementById('clearHistoryBtn').addEventListener('click', () => {
        if (confirm('Are you sure you want to clear all history? This cannot be undone.')) {
            localStorage.removeItem('taskHistory');
            localStorage.removeItem('goalHistory');
            renderAllHistory('all');
            alert('✅ History cleared!');
        }
    });

    renderAllHistory('all');
}

// ========================================
// Analytics & Stats
// ========================================
function getStats() {
    return JSON.parse(localStorage.getItem('stats')) || {
        totalMinutes: 0,
        completedTasks: 0,
        completedGoals: 0,
        streak: 0,
        lastActiveDate: null
    };
}

function saveStats(stats) {
    localStorage.setItem('stats', JSON.stringify(stats));
}

function updateTotalMinutes(minutes) {
    const stats = getStats();
    stats.totalMinutes += minutes;
    saveStats(stats);
}

function updateCompletedTasks() {
    const stats = getStats();
    stats.completedTasks++;
    saveStats(stats);
}

function updateCompletedGoals() {
    const stats = getStats();
    stats.completedGoals++;
    saveStats(stats);
}

function checkAndUpdateStreak() {
    const stats = getStats();
    const today = new Date().toDateString();
    const lastActive = stats.lastActiveDate;

    if (lastActive !== today) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);

        if (lastActive === yesterday.toDateString()) {
            stats.streak++;
        } else if (lastActive !== today) {
            stats.streak = 1;
        }

        stats.lastActiveDate = today;
        saveStats(stats);
        updateStreakDisplay();
    }
}

function updateStreakDisplay() {
    const stats = getStats();
    document.getElementById('streakCount').textContent = stats.streak;
    document.getElementById('currentStreak').textContent = stats.streak;
}

function updateAnalytics() {
    const stats = getStats();

    document.getElementById('totalMinutes').textContent = stats.totalMinutes;
    document.getElementById('totalTasks').textContent = stats.completedTasks;
    document.getElementById('currentStreak').textContent = stats.streak;
    document.getElementById('totalGoals').textContent = stats.completedGoals;

    updateAchievements(stats);

    const randomQuote = QUOTES[Math.floor(Math.random() * QUOTES.length)];
    document.getElementById('motivationalQuote').textContent = `"${randomQuote.text}"`;
    document.querySelector('.quote-author').textContent = `- ${randomQuote.author}`;
}

function updateAchievements(stats) {
    const achievements = document.querySelectorAll('.achievement');

    achievements.forEach(achievement => {
        const unlock = parseInt(achievement.dataset.unlock);
        const text = achievement.querySelector('span').textContent;

        let isUnlocked = false;

        if (text.includes('Session')) {
            isUnlocked = sessionsCompleted >= unlock;
        } else if (text.includes('Streak')) {
            isUnlocked = stats.streak >= unlock;
        } else if (text.includes('Tasks')) {
            isUnlocked = stats.completedTasks >= unlock;
        } else if (text.includes('Sessions')) {
            isUnlocked = stats.totalMinutes / 25 >= unlock;
        }

        if (isUnlocked) {
            achievement.classList.remove('locked');
        }
    });
}

// ========================================
// Settings & Reset All
// ========================================
function resetAllData() {
    const confirmation = confirm('⚠️ WARNING: This will delete ALL your data including:\n\n• All tasks and task history\n• All goals and goal history\n• All statistics and streak\n• Timer settings\n\nThis action CANNOT be undone!\n\nAre you absolutely sure?');

    if (!confirmation) return;

    // Second confirmation
    const doubleCheck = confirm('Last chance! Click OK to permanently delete everything.');

    if (!doubleCheck) return;

    // Clear all localStorage
    localStorage.clear();

    // Reset runtime variables
    sessionsCompleted = 0;
    currentTimerMinutes = 25;
    timeRemaining = 25 * 60;

    // Reload all displays
    renderTasks();
    renderGoals();
    renderAllHistory('all');
    updateStreakDisplay();
    updateAnalytics();
    updateTimerDisplay();
    updateSessionsToday();

    alert('✅ All data has been reset! Starting fresh.');
}

function initSettings() {
    document.getElementById('resetAllBtn').addEventListener('click', resetAllData);
}

// ========================================
// Initialization
// ========================================
function init() {
    initNavigation();
    initTimer();
    initTasks();
    initGoals();
    initHistory();
    initSettings();
    updateStreakDisplay();
    updateAnalytics();

    console.log('✅ FocusFlow v2.0 initialized successfully!');
}

document.addEventListener('DOMContentLoaded', init);