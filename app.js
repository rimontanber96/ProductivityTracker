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

// Mock Database (Replace with