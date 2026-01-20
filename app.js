// Application State
const appState = {
    currentUser: null,
    userId: null,
    darkTheme: false,
    timers: {},
    reminders: [],
    data: {
        finance: { income: [], expenses: [], balance: 0 },
        study: { totalTime: 0, target: 4, sessions: [] },
        ielts: { listening: 0, reading: 0, writing: 0, speaking: 0 },
        vocabulary: { words: 0, history: [] },
        goals: [],
        notes: [],
        files: []
    }
};

// DOM Elements
let currentDateElement, currentUserElement;

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM Loaded - Initializing app...');
    
    // Get DOM elements
    currentDateElement = document.getElementById('currentDate');
    currentUserElement = document.getElementById('currentUser');
    
    // Initialize
    updateDate();
    checkUserLogin();
    setupEventListeners();
    loadUserData();
    
    console.log('App initialized successfully');
});

// Update current date
function updateDate() {
    const now = new Date();
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    if (currentDateElement) {
        currentDateElement.textContent = now.toLocaleDateString('en-US', options);
    }
}

// Check user login
function checkUserLogin() {
    console.log('Checking user login...');
    
    // Try to get user from localStorage
    const savedUser = localStorage.getItem('currentUser');
    const savedData = localStorage.getItem('userData');
    
    if (savedUser) {
        // User is logged in
        appState.currentUser = savedUser;
        appState.userId = localStorage.getItem('userId') || 'user_' + Date.now();
        
        if (currentUserElement) {
            currentUserElement.textContent = savedUser;
        }
        
        // Hide login modal, show app
        const loginModal = document.getElementById('loginModal');
        const appContainer = document.querySelector('.app-container');
        
        if (loginModal) loginModal.style.display = 'none';
        if (appContainer) appContainer.style.display = 'flex';
        
        console.log('User found:', savedUser);
        
        // Load saved data if exists
        if (savedData) {
            try {
                appState.data = JSON.parse(savedData);
                console.log('User data loaded');
            } catch (e) {
                console.log('No saved data found');
            }
        }
    } else {
        // Show login modal
        const loginModal = document.getElementById('loginModal');
        const appContainer = document.querySelector('.app-container');
        
        if (loginModal) loginModal.style.display = 'flex';
        if (appContainer) appContainer.style.display = 'none';
        
        console.log('No user found, showing login');
        setupLoginModal();
    }
}

// Setup login modal
function setupLoginModal() {
    const loginBtn = document.getElementById('loginBtn');
    const usernameInput = document.getElementById('username');
    
    if (loginBtn && usernameInput) {
        loginBtn.addEventListener('click', function() {
            const username = usernameInput.value.trim();
            const useremail = document.getElementById('useremail')?.value.trim() || '';
            
            if (!username) {
                alert('Please enter your name to continue');
                usernameInput.focus();
                return;
            }
            
            // Save user info
            appState.currentUser = username;
            appState.userId = 'user_' + Date.now();
            
            localStorage.setItem('currentUser', username);
            localStorage.setItem('userId', appState.userId);
            if (useremail) {
                localStorage.setItem('userEmail', useremail);
            }
            
            // Update UI
            if (currentUserElement) {
                currentUserElement.textContent = username;
            }
            
            // Hide modal, show app
            document.getElementById('loginModal').style.display = 'none';
            document.querySelector('.app-container').style.display = 'flex';
            
            // Initialize user data
            initializeUserData();
            
            console.log('User logged in:', username);
            
            // Show welcome notification
            showNotification(`Welcome ${username}! Let's start being productive!`);
        });
        
        // Allow Enter key to login
        usernameInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                loginBtn.click();
            }
        });
    }
}

// Initialize user data
function initializeUserData() {
    // Set default targets
    appState.data.study.target = 4; // 4 hours default
    
    // Create sample data for demo
    if (appState.data.goals.length === 0) {
        appState.data.goals = [
            { id: 1, text: 'Complete IELTS listening practice', completed: false, category: 'study' },
            { id: 2, text: 'Track today\'s expenses', completed: false, category: 'finance' },
            { id: 3, text: 'Learn 20 new vocabulary words', completed: false, category: 'vocabulary' }
        ];
    }
    
    // Save initial data
    saveUserData();
    
    // Initialize all corners
    initializeDashboard();
    initializeFinance();
    initializeStudyTracker();
    initializeIELTS();
    initializeVocabulary();
    initializeGoals();
    initializeNotes();
    initializeReminders();
}

// Save user data
function saveUserData() {
    try {
        localStorage.setItem('userData', JSON.stringify(appState.data));
        console.log('Data saved');
    } catch (e) {
        console.error('Error saving data:', e);
    }
}

// Load user data
function loadUserData() {
    const savedData = localStorage.getItem('userData');
    if (savedData) {
        try {
            appState.data = JSON.parse(savedData);
            console.log('User data loaded from localStorage');
            
            // Initialize all modules if user is logged in
            if (appState.currentUser) {
                initializeDashboard();
                initializeFinance();
                initializeStudyTracker();
                initializeIELTS();
                initializeVocabulary();
                initializeGoals();
                initializeNotes();
                initializeReminders();
            }
        } catch (e) {
            console.error('Error loading data:', e);
        }
    }
}

// Setup event listeners
function setupEventListeners() {
    // Navigation
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', function() {
            const corner = this.getAttribute('data-corner');
            switchCorner(corner);
            
            // Update active state
            navItems.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');
        });
    });
    
    // Theme toggle
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', function() {
            appState.darkTheme = !appState.darkTheme;
            document.body.classList.toggle('dark-theme', appState.darkTheme);
            this.innerHTML = appState.darkTheme ? 
                '<i class="fas fa-sun"></i>' : 
                '<i class="fas fa-moon"></i>';
        });
    }
    
    // Sync button
    const syncBtn = document.getElementById('syncBtn');
    if (syncBtn) {
        syncBtn.addEventListener('click', function() {
            saveUserData();
            showNotification('Data saved locally!');
            this.classList.add('syncing');
            setTimeout(() => {
                this.classList.remove('syncing');
            }, 1000);
        });
    }
    
    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            if (confirm('Are you sure you want to logout? Your data will be saved locally.')) {
                localStorage.removeItem('currentUser');
                localStorage.removeItem('userId');
                location.reload();
            }
        });
    }
}

// Switch between corners
function switchCorner(corner) {
    const sections = document.querySelectorAll('.corner-section');
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    const targetSection = document.getElementById(corner);
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Refresh the corner data if needed
    switch(corner) {
        case 'finance':
            updateFinanceDisplay();
            break;
        case 'study':
            updateStudyDisplay();
            break;
        case 'goals':
            updateGoalsDisplay();
            break;
        case 'notes':
            updateNotesDisplay();
            break;
    }
}

// Show notification
function showNotification(message, type = 'success') {
    const toast = document.getElementById('notificationToast');
    const toastMessage = document.getElementById('toastMessage');
    
    if (toast && toastMessage) {
        toastMessage.textContent = message;
        toast.classList.add('show');
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    } else {
        // Fallback alert
        alert(message);
    }
}

// Initialize Dashboard
function initializeDashboard() {
    const dashboardGrid = document.querySelector('.dashboard-grid');
    if (!dashboardGrid) return;
    
    dashboardGrid.innerHTML = `
        <div class="dashboard-card">
            <h3><i class="fas fa-chart-line"></i> Today's Progress</h3>
            <div class="progress-circle" id="dailyProgress">0%</div>
            <p>Overall completion</p>
        </div>
        <div class="dashboard-card">
            <h3><i class="fas fa-clock"></i> Study Time</h3>
            <div class="big-number" id="todayStudy">0h 0m</div>
            <p>Target: ${appState.data.study.target}h</p>
        </div>
        <div class="dashboard-card">
            <h3><i class="fas fa-bullseye"></i> Goals</h3>
            <div class="big-number" id="goalsCompleted">0/0</div>
            <p>Completed today</p>
        </div>
        <div class="dashboard-card">
            <h3><i class="fas fa-money-bill-wave"></i> Finance</h3>
            <div class="big-number" id="todayFinance">$0</div>
            <p>Today's balance</p>
        </div>
    `;
    
    updateDashboard();
}

// Update dashboard
function updateDashboard() {
    // Calculate daily progress
    const totalGoals = appState.data.goals.length;
    const completedGoals = appState.data.goals.filter(g => g.completed).length;
    const goalProgress = totalGoals > 0 ? Math.round((completedGoals / totalGoals) * 100) : 0;
    
    // Update study time
    const studyHours = Math.floor(appState.data.study.totalTime / 60);
    const studyMinutes = appState.data.study.totalTime % 60;
    
    // Update finance
    const today = new Date().toDateString();
    const todayIncome = appState.data.finance.income
        .filter(i => new Date(i.date).toDateString() === today)
        .reduce((sum, i) => sum + i.amount, 0);
    const todayExpenses = appState.data.finance.expenses
        .filter(e => new Date(e.date).toDateString() === today)
        .reduce((sum, e) => sum + e.amount, 0);
    const todayBalance = todayIncome - todayExpenses;
    
    // Update DOM
    const dailyProgress = document.getElementById('dailyProgress');
    const todayStudy = document.getElementById('todayStudy');
    const goalsCompleted = document.getElementById('goalsCompleted');
    const todayFinance = document.getElementById('todayFinance');
    
    if (dailyProgress) dailyProgress.textContent = goalProgress + '%';
    if (todayStudy) todayStudy.textContent = `${studyHours}h ${studyMinutes}m`;
    if (goalsCompleted) goalsCompleted.textContent = `${completedGoals}/${totalGoals}`;
    if (todayFinance) todayFinance.textContent = `$${todayBalance}`;
}

// Initialize Finance Corner (simplified version)
function initializeFinance() {
    const addIncomeBtn = document.getElementById('addIncome');
    const addExpenseBtn = document.getElementById('addExpense');
    
    if (addIncomeBtn) {
        addIncomeBtn.addEventListener('click', function() {
            const amount = parseFloat(document.getElementById('incomeAmount').value);
            const source = document.getElementById('incomeSource').value;
            
            if (amount && source) {
                appState.data.finance.income.push({
                    amount: amount,
                    source: source,
                    date: new Date().toISOString()
                });
                
                appState.data.finance.balance += amount;
                
                document.getElementById('incomeAmount').value = '';
                document.getElementById('incomeSource').value = '';
                
                saveUserData();
                updateFinanceDisplay();
                showNotification(`Income of $${amount} added from ${source}`);
            } else {
                alert('Please enter both amount and source');
            }
        });
    }
    
    if (addExpenseBtn) {
        addExpenseBtn.addEventListener('click', function() {
            const amount = parseFloat(document.getElementById('expenseAmount').value);
            const category = document.getElementById('expenseCategory').value;
            
            if (amount && category) {
                appState.data.finance.expenses.push({
                    amount: amount,
                    category: category,
                    date: new Date().toISOString()
                });
                
                appState.data.finance.balance -= amount;
                
                document.getElementById('expenseAmount').value = '';
                document.getElementById('expenseCategory').value = '';
                
                saveUserData();
                updateFinanceDisplay();
                showNotification(`Expense of $${amount} added for ${category}`);
            } else {
                alert('Please enter both amount and category');
            }
        });
    }
}

// Update finance display
function updateFinanceDisplay() {
    const todayBalance = document.getElementById('todayBalance');
    const weeklyBalance = document.getElementById('weeklyBalance');
    const monthlyBalance = document.getElementById('monthlyBalance');
    
    if (todayBalance) todayBalance.textContent = `$${appState.data.finance.balance.toFixed(2)}`;
    if (weeklyBalance) weeklyBalance.textContent = `$${(appState.data.finance.balance * 7).toFixed(2)}`;
    if (monthlyBalance) monthlyBalance.textContent = `$${(appState.data.finance.balance * 30).toFixed(2)}`;
}

// Initialize Study Tracker (simplified)
function initializeStudyTracker() {
    let studyTimer = null;
    let studySeconds = 0;
    
    const startBtn = document.getElementById('startTimer');
    const pauseBtn = document.getElementById('pauseTimer');
    const stopBtn = document.getElementById('stopTimer');
    const timerDisplay = document.getElementById('studyTimer');
    const setTargetBtn = document.getElementById('setTarget');
    
    if (startBtn) {
        startBtn.addEventListener('click', function() {
            if (!studyTimer) {
                studyTimer = setInterval(() => {
                    studySeconds++;
                    if (timerDisplay) {
                        const hours = Math.floor(studySeconds / 3600);
                        const minutes = Math.floor((studySeconds % 3600) / 60);
                        const seconds = studySeconds % 60;
                        timerDisplay.textContent = 
                            `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
                    }
                }, 1000);
            }
        });
    }
    
    if (pauseBtn) {
        pauseBtn.addEventListener('click', function() {
            if (studyTimer) {
                clearInterval(studyTimer);
                studyTimer = null;
            }
        });
    }
    
    if (stopBtn) {
        stopBtn.addEventListener('click', function() {
            if (studyTimer) {
                clearInterval(studyTimer);
                studyTimer = null;
            }
            
            // Save study session
            const hours = studySeconds / 3600;
            appState.data.study.totalTime += Math.round(hours * 60); // Convert to minutes
            
            appState.data.study.sessions.push({
                duration: studySeconds,
                date: new Date().toISOString()
            });
            
            studySeconds = 0;
            if (timerDisplay) timerDisplay.textContent = '00:00:00';
            
            saveUserData();
            updateStudyDisplay();
            showNotification(`Study session saved: ${hours.toFixed(2)} hours`);
        });
    }
    
    if (setTargetBtn) {
        setTargetBtn.addEventListener('click', function() {
            const target = parseInt(document.getElementById('dailyTarget').value);
            if (target && target > 0) {
                appState.data.study.target = target;
                saveUserData();
                updateStudyDisplay();
                showNotification(`Daily study target set to ${target} hours`);
            }
        });
    }
}

// Update study display
function updateStudyDisplay() {
    const totalStudied = document.getElementById('totalStudied');
    const currentTarget = document.getElementById('currentTarget');
    const targetProgress = document.getElementById('targetProgress');
    const targetProgressBar = document.getElementById('targetProgressBar');
    
    if (totalStudied) {
        const hours = Math.floor(appState.data.study.totalTime / 60);
        const minutes = appState.data.study.totalTime % 60;
        totalStudied.textContent = `${hours}h ${minutes}m`;
    }
    
    if (currentTarget) {
        currentTarget.textContent = `${appState.data.study.target} hours`;
    }
    
    if (targetProgress && targetProgressBar) {
        const progress = appState.data.study.totalTime / (appState.data.study.target * 60);
        const percentage = Math.min(Math.round(progress * 100), 100);
        
        targetProgress.textContent = `${percentage}%`;
        targetProgressBar.style.width = `${percentage}%`;
    }
}

// Initialize IELTS Corner (simplified)
function initializeIELTS() {
    // Setup module timers
    document.querySelectorAll('.module-start').forEach(btn => {
        btn.addEventListener('click', function() {
            const module = this.closest('.ielts-module').getAttribute('data-module');
            showNotification(`${module.charAt(0).toUpperCase() + module.slice(1)} session started!`);
            
            // Simple timer simulation
            setTimeout(() => {
                appState.data.ielts[module] += 0.5; // Add 0.5 hours
                saveUserData();
                updateIELTSDisplay();
                showNotification(`${module} session completed! Added 30 minutes.`);
            }, 2000); // Simulate 2-second session for demo
        });
    });
}

// Update IELTS display
function updateIELTSDisplay() {
    // Update module times
    ['listening', 'reading', 'writing', 'speaking'].forEach(module => {
        const todayElement = document.getElementById(`${module}Today`);
        const weeklyElement = document.getElementById(`${module}Weekly`);
        
        if (todayElement) todayElement.textContent = `${appState.data.ielts[module]}h`;
        if (weeklyElement) weeklyElement.textContent = `${appState.data.ielts[module] * 7}h`;
    });
}

// Initialize Vocabulary Corner
function initializeVocabulary() {
    const addWordsBtn = document.getElementById('addWords');
    
    if (addWordsBtn) {
        addWordsBtn.addEventListener('click', function() {
            const count = parseInt(document.getElementById('newWordsCount').value);
            if (count && count > 0) {
                appState.data.vocabulary.words += count;
                appState.data.vocabulary.history.push({
                    count: count,
                    date: new Date().toISOString()
                });
                
                document.getElementById('newWordsCount').value = '';
                saveUserData();
                updateVocabularyDisplay();
                showNotification(`${count} new words added to vocabulary!`);
            }
        });
    }
    
    // Quick action buttons
    document.getElementById('add10Words')?.addEventListener('click', () => addQuickWords(10));
    document.getElementById('add20Words')?.addEventListener('click', () => addQuickWords(20));
    document.getElementById('add50Words')?.addEventListener('click', () => addQuickWords(50));
}

function addQuickWords(count) {
    appState.data.vocabulary.words += count;
    appState.data.vocabulary.history.push({
        count: count,
        date: new Date().toISOString()
    });
    
    saveUserData();
    updateVocabularyDisplay();
    showNotification(`${count} words added!`);
}

// Update vocabulary display
function updateVocabularyDisplay() {
    const wordsToday = document.getElementById('wordsToday');
    const wordsWeek = document.getElementById('wordsWeek');
    const wordsTotal = document.getElementById('wordsTotal');
    
    if (wordsToday) wordsToday.textContent = `${appState.data.vocabulary.history.slice(-1)[0]?.count || 0} words`;
    if (wordsWeek) wordsWeek.textContent = `${appState.data.vocabulary.words} words`;
    if (wordsTotal) wordsTotal.textContent = `${appState.data.vocabulary.words} words`;
}

// Initialize Goals Corner
function initializeGoals() {
    const addGoalBtn = document.getElementById('addGoal');
    
    if (addGoalBtn) {
        addGoalBtn.addEventListener('click', function() {
            const text = document.getElementById('newGoal').value.trim();
            const category = document.getElementById('goalCategory').value;
            
            if (text) {
                const newGoal = {
                    id: Date.now(),
                    text: text,
                    category: category,
                    completed: false,
                    date: new Date().toISOString()
                };
                
                appState.data.goals.push(newGoal);
                document.getElementById('newGoal').value = '';
                
                saveUserData();
                updateGoalsDisplay();
                showNotification('New goal added!');
            }
        });
    }
}

// Update goals display
function updateGoalsDisplay() {
    const goalsContainer = document.getElementById('goalsContainer');
    const completionRate = document.getElementById('completionRate');
    const totalGoals = document.getElementById('totalGoals');
    const completedGoals = document.getElementById('completedGoals');
    
    if (goalsContainer) {
        goalsContainer.innerHTML = '';
        
        appState.data.goals.forEach(goal => {
            const goalElement = document.createElement('div');
            goalElement.className = `goal-item ${goal.completed ? 'completed' : ''}`;
            goalElement.innerHTML = `
                <div class="goal-text">${goal.text}</div>
                <div class="goal-actions">
                    <button class="goal-toggle" data-id="${goal.id}">
                        <i class="fas fa-${goal.completed ? 'undo' : 'check'}"></i>
                    </button>
                    <button class="goal-delete" data-id="${goal.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            
            goalsContainer.appendChild(goalElement);
        });
        
        // Add event listeners for new buttons
        document.querySelectorAll('.goal-toggle').forEach(btn => {
            btn.addEventListener('click', function() {
                const goalId = parseInt(this.getAttribute('data-id'));
                const goal = appState.data.goals.find(g => g.id === goalId);
                if (goal) {
                    goal.completed = !goal.completed;
                    saveUserData();
                    updateGoalsDisplay();
                    updateDashboard();
                }
            });
        });
        
        document.querySelectorAll('.goal-delete').forEach(btn => {
            btn.addEventListener('click', function() {
                const goalId = parseInt(this.getAttribute('data-id'));
                appState.data.goals = appState.data.goals.filter(g => g.id !== goalId);
                saveUserData();
                updateGoalsDisplay();
                updateDashboard();
            });
        });
    }
    
    // Update summary
    if (totalGoals) totalGoals.textContent = appState.data.goals.length;
    const completedCount = appState.data.goals.filter(g => g.completed).length;
    if (completedGoals) completedGoals.textContent = completedCount;
    if (completionRate) {
        const rate = appState.data.goals.length > 0 ? 
            Math.round((completedCount / appState.data.goals.length) * 100) : 0;
        completionRate.textContent = `${rate}%`;
    }
}

// Initialize Notes Corner
function initializeNotes() {
    const saveNoteBtn = document.getElementById('saveNote');
    
    if (saveNoteBtn) {
        saveNoteBtn.addEventListener('click', function() {
            const title = document.getElementById('noteTitle').value.trim();
            const content = document.getElementById('noteContent').value.trim();
            
            if (title && content) {
                const newNote = {
                    id: Date.now(),
                    title: title,
                    content: content,
                    date: new Date().toISOString(),
                    files: []
                };
                
                appState.data.notes.push(newNote);
                
                document.getElementById('noteTitle').value = '';
                document.getElementById('noteContent').value = '';
                
                saveUserData();
                updateNotesDisplay();
                showNotification('Note saved successfully!');
            }
        });
    }
}

// Update notes display
function updateNotesDisplay() {
    const notesContainer = document.getElementById('notesContainer');
    
    if (notesContainer) {
        notesContainer.innerHTML = '';
        
        appState.data.notes.slice(-5).reverse().forEach(note => {
            const noteElement = document.createElement('div');
            noteElement.className = 'note-item';
            noteElement.innerHTML = `
                <div class="note-title">${note.title}</div>
                <div class="note-content">${note.content.substring(0, 100)}${note.content.length > 100 ? '...' : ''}</div>
                <div class="note-date">${new Date(note.date).toLocaleDateString()}</div>
            `;
            
            notesContainer.appendChild(noteElement);
        });
    }
}

// Initialize Reminders Corner
function initializeReminders() {
    const setReminderBtn = document.getElementById('setReminder');
    
    if (setReminderBtn) {
        setReminderBtn.addEventListener('click', function() {
            const text = document.getElementById('reminderText').value.trim();
            const time = document.getElementById('reminderTime').value;
            const dailyRepeat = document.getElementById('dailyRepeat').checked;
            const notificationEnabled = document.getElementById('notificationEnabled').checked;
            
            if (text) {
                const reminder = {
                    id: Date.now(),
                    text: text,
                    time: time,
                    dailyRepeat: dailyRepeat,
                    enabled: notificationEnabled,
                    date: new Date().toISOString()
                };
                
                appState.reminders.push(reminder);
                
                document.getElementById('reminderText').value = '';
                
                saveUserData();
                updateRemindersDisplay();
                showNotification('Reminder set successfully!');
                
                // Schedule notification
                if (notificationEnabled) {
                    scheduleReminder(reminder);
                }
            }
        });
    }
    
    // Test notification button
    document.getElementById('testNotification')?.addEventListener('click', function() {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('Productivity Pro', {
                body: 'This is a test notification!',
                icon: 'https://productivitytracker9093.vercel.app/favicon.ico'
            });
        } else {
            alert('Please enable notifications in your browser settings');
        }
    });
}

// Update reminders display
function updateRemindersDisplay() {
    const remindersContainer = document.getElementById('remindersContainer');
    
    if (remindersContainer) {
        remindersContainer.innerHTML = '';
        
        appState.reminders.forEach(reminder => {
            const reminderElement = document.createElement('div');
            reminderElement.className = 'reminder-item';
            reminderElement.innerHTML = `
                <div class="reminder-text">${reminder.text}</div>
                <div class="reminder-time">${reminder.time} ${reminder.dailyRepeat ? '(Daily)' : ''}</div>
            `;
            
            remindersContainer.appendChild(reminderElement);
        });
    }
}

// Schedule reminder
function scheduleReminder(reminder) {
    // Request notification permission
    if ('Notification' in window) {
        if (Notification.permission === 'default') {
            Notification.requestPermission();
        }
    }
    
    // Simple reminder logic
    const [hours, minutes] = reminder.time.split(':').map(Number);
    const now = new Date();
    const reminderTime = new Date();
    reminderTime.setHours(hours, minutes, 0, 0);
    
    if (reminderTime < now) {
        reminderTime.setDate(reminderTime.getDate() + 1);
    }
    
    const timeout = reminderTime.getTime() - now.getTime();
    
    setTimeout(() => {
        showNotification(`Reminder: ${reminder.text}`);
        
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('Productivity Pro Reminder', {
                body: reminder.text,
                icon: 'https://productivitytracker9093.vercel.app/favicon.ico'
            });
        }
    }, timeout);
}

// Initialize everything when page loads
console.log('Productivity Pro App Loading...');

// CSS for dynamic elements
const style = document.createElement('style');
style.textContent = `
    .dashboard-card {
        background: white;
        padding: 1.5rem;
        border-radius: 15px;
        text-align: center;
        box-shadow: 0 5px 15px rgba(0,0,0,0.1);
    }
    
    .dark-theme .dashboard-card {
        background: #2c3e50;
    }
    
    .progress-circle {
        width: 80px;
        height: 80px;
        border-radius: 50%;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.5rem;
        font-weight: bold;
        margin: 1rem auto;
    }
    
    .big-number {
        font-size: 2.5rem;
        font-weight: bold;
        color: #667eea;
        margin: 1rem 0;
    }
    
    .dark-theme .big-number {
        color: #64b5f6;
    }
    
    .syncing {
        animation: spin 1s linear infinite;
    }
    
    @keyframes spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
    }
`;
document.head.appendChild(style);

// Request notification permission on load
if ('Notification' in window && Notification.permission === 'default') {
    setTimeout(() => {
        Notification.requestPermission();
    }, 2000);
}
