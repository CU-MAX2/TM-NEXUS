/**
 * Pomodoro Timer & Fullscreen Deep Work Focus Mode
 * Enhanced with Dynamic Time-Block Durations (e.g. 120m for 5:00 AM - 7:00 AM),
 * Custom Minutes Presets, Sound Chimes, and Instant Task XP Rewards!
 */

class TimerManager {
  constructor() {
    this.mode = 'pomodoro'; // 'pomodoro', 'shortBreak', 'longBreak', 'custom'
    this.durations = {
      pomodoro: 25 * 60,
      shortBreak: 5 * 60,
      longBreak: 15 * 60,
      custom: 60 * 60
    };
    this.timeLeft = this.durations.pomodoro;
    this.currentTotalDuration = this.durations.pomodoro;
    this.isRunning = false;
    this.timerInterval = null;
    this.activeTask = null;
    this.totalFocusSessions = 0;
    this.circumference = 2 * Math.PI * 120; // Radius = 120
  }

  init() {
    this.bindEvents();
    this.updateDisplay();
    this.requestNotificationPermission();
  }

  bindEvents() {
    // Mode Buttons
    const pomoBtn = document.getElementById('mode-pomo-btn');
    const shortBtn = document.getElementById('mode-short-btn');
    const longBtn = document.getElementById('mode-long-btn');

    if (pomoBtn) pomoBtn.addEventListener('click', () => this.switchMode('pomodoro'));
    if (shortBtn) shortBtn.addEventListener('click', () => this.switchMode('shortBreak'));
    if (longBtn) longBtn.addEventListener('click', () => this.switchMode('longBreak'));

    // Timer Controls
    const playBtn = document.getElementById('timer-toggle-btn');
    const resetBtn = document.getElementById('timer-reset-btn');
    const focusBtn = document.getElementById('enter-focus-mode-btn');
    const exitFocusBtn = document.getElementById('exit-focus-mode-btn');

    if (playBtn) playBtn.addEventListener('click', () => this.toggleTimer());
    if (resetBtn) resetBtn.addEventListener('click', () => this.resetTimer());
    if (focusBtn) focusBtn.addEventListener('click', () => this.openFocusMode());
    if (exitFocusBtn) exitFocusBtn.addEventListener('click', () => this.closeFocusMode());

    // Deep Focus overlay controls
    const focusToggleBtn = document.getElementById('focus-toggle-btn');
    if (focusToggleBtn) focusToggleBtn.addEventListener('click', () => this.toggleTimer());
  }

  requestNotificationPermission() {
    if ('Notification' in window && Notification.permission !== 'granted' && Notification.permission !== 'denied') {
      Notification.requestPermission();
    }
  }

  switchMode(newMode) {
    this.pauseTimer();
    this.mode = newMode;
    this.timeLeft = this.durations[newMode] || 25 * 60;
    this.currentTotalDuration = this.timeLeft;

    document.querySelectorAll('.timer-mode-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mode === newMode);
    });
    document.querySelectorAll('.timer-preset-btn').forEach(btn => btn.classList.remove('active'));

    const modeLabels = {
      pomodoro: 'Deep Focus Session (25 min)',
      shortBreak: 'Short Rest & Recharge (5 min)',
      longBreak: 'Long Break (15 min)',
      custom: 'Scheduled Time Block Session'
    };

    const labelEl = document.getElementById('timer-mode-label');
    if (labelEl) labelEl.textContent = modeLabels[newMode] || 'Deep Focus Session';

    const focusModeLabel = document.getElementById('focus-mode-label');
    if (focusModeLabel) focusModeLabel.textContent = modeLabels[newMode] || 'Deep Focus Session';

    this.updateDisplay();
  }

  setCustomMinutes(minutes, task = null, autoStart = false) {
    this.pauseTimer();
    this.mode = 'custom';
    this.durations.custom = minutes * 60;
    this.timeLeft = this.durations.custom;
    this.currentTotalDuration = this.durations.custom;

    document.querySelectorAll('.timer-mode-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.timer-preset-btn').forEach(btn => {
      btn.classList.toggle('active', parseInt(btn.dataset.minutes) === minutes);
    });

    const labelEl = document.getElementById('timer-mode-label');
    if (labelEl) labelEl.textContent = `Scheduled Session (${minutes} min)`;

    const focusModeLabel = document.getElementById('focus-mode-label');
    if (focusModeLabel) focusModeLabel.textContent = `Scheduled Session (${minutes} min)`;

    if (task) {
      this.setActiveTask(task);
    }

    this.updateDisplay();

    if (autoStart) {
      setTimeout(() => this.startTimer(), 200);
    }
  }

  toggleTimer() {
    if (this.isRunning) {
      this.pauseTimer();
    } else {
      this.startTimer();
    }
  }

  startTimer() {
    if (this.isRunning) return;
    this.isRunning = true;
    if (window.soundManager) window.soundManager.playTick();

    this.updatePlayButtons(true);

    this.timerInterval = setInterval(() => {
      if (this.timeLeft > 0) {
        this.timeLeft--;
        this.updateDisplay();
      } else {
        this.completeSession();
      }
    }, 1000);
  }

  pauseTimer() {
    this.isRunning = false;
    clearInterval(this.timerInterval);
    this.updatePlayButtons(false);
  }

  resetTimer() {
    this.pauseTimer();
    this.timeLeft = this.durations[this.mode] || this.currentTotalDuration;
    this.updateDisplay();
  }

  updatePlayButtons(isPlaying) {
    const playBtn = document.getElementById('timer-toggle-btn');
    const focusToggleBtn = document.getElementById('focus-toggle-btn');

    const pauseIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`;
    const playIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="5 3 19 12 5 21 5 3"/></svg>`;

    if (playBtn) playBtn.innerHTML = isPlaying ? pauseIcon : playIcon;
    if (focusToggleBtn) focusToggleBtn.innerHTML = isPlaying ? pauseIcon : playIcon;
  }

  completeSession() {
    this.pauseTimer();

    // Play chime sound
    if (window.soundManager) {
      window.soundManager.playTimerFinish();
    }

    // Send Browser Notification
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('⏱️ Focus Session Finished!', {
        body: this.activeTask ? `Great job on '${this.activeTask.title}'!` : 'Focus session completed! Time for a break.',
        icon: 'https://cdn-icons-png.flaticon.com/512/3652/3652191.png'
      });
    }

    // Reward XP
    this.totalFocusSessions++;
    const taskTitle = this.activeTask ? this.activeTask.title : 'Focus Session';
    const category = (this.activeTask && this.activeTask.category && this.activeTask.category !== 'work')
      ? this.activeTask.category
      : (window.gamificationEngine ? window.gamificationEngine.detectCategory(taskTitle) : 'work');
    const xpReward = Math.max(Math.floor((this.currentTotalDuration / 60) * 2), 30);
    if (window.gamificationEngine) window.gamificationEngine.addXP(category, xpReward, taskTitle);

    if (this.activeTask && window.appState) {
      window.appState.toggleTaskCompleted(this.activeTask.id, true);
    }

    if (window.analyticsManager) {
      window.analyticsManager.recordFocusHour(new Date().getHours());
      window.analyticsManager.updateCharts();
    }

    // Auto-switch mode
    if (this.mode === 'pomodoro') {
      this.switchMode(this.totalFocusSessions % 4 === 0 ? 'longBreak' : 'shortBreak');
    } else {
      this.switchMode('pomodoro');
    }
  }

  updateDisplay() {
    const minutes = Math.floor(this.timeLeft / 60);
    const seconds = this.timeLeft % 60;
    const timeFormatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

    const digitsEl = document.getElementById('timer-digits');
    const focusDigitsEl = document.getElementById('focus-digits');
    if (digitsEl) digitsEl.textContent = timeFormatted;
    if (focusDigitsEl) focusDigitsEl.textContent = timeFormatted;

    document.title = `${timeFormatted} - TM Focus Suite`;

    // Circular progress SVG
    const circle = document.getElementById('timer-progress-circle');
    if (circle) {
      const total = this.currentTotalDuration || (25 * 60);
      const progressRatio = this.timeLeft / total;
      const offset = this.circumference * (1 - progressRatio);
      circle.style.strokeDashoffset = offset;
    }
  }

  setActiveTask(task) {
    this.activeTask = task;
    const taskNameEl = document.getElementById('timer-task-name');
    const focusTaskNameEl = document.getElementById('focus-task-name');
    if (taskNameEl) taskNameEl.textContent = task ? task.title : 'General Deep Work Session';
    if (focusTaskNameEl) focusTaskNameEl.textContent = task ? task.title : 'General Deep Work Session';
  }

  openFocusMode() {
    const overlay = document.getElementById('focus-mode-overlay');
    if (overlay) {
      overlay.classList.add('active');
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
      this.refreshFocusQuote();
    }
  }

  closeFocusMode() {
    const overlay = document.getElementById('focus-mode-overlay');
    if (overlay) {
      overlay.classList.remove('active');
      if (document.exitFullscreen && document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    }
  }

  refreshFocusQuote() {
    const quoteEl = document.getElementById('focus-quote-text');
    if (quoteEl && window.appState && window.appState.quotes.length > 0) {
      const randomQ = window.appState.quotes[Math.floor(Math.random() * window.appState.quotes.length)];
      quoteEl.textContent = `"${randomQ.text}" — ${randomQ.author}`;
    }
  }
}

window.timerManager = new TimerManager();
