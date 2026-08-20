/**
 * TM Nexus - 31-Day Pro Habit Tracker Matrix System
 * Directly ported and enhanced from http://localhost/tracker/tracker.html
 * 
 * Features:
 * - 31-Day Interactive Habit Matrix Grid with sticky habit names & 31 checkboxes
 * - Top Visual Progress Charts: Daily Progress (31 bars) & Weekly Progress (5 weeks)
 * - Detailed Performance Analysis Table (Goal, Actual, Left, % Progress)
 * - Circular SVG / Conic Gradient Overall Progress Gauge
 * - Top Habits Leaderboard & Ranking
 * - Overall Wellness & Mood Tracker (Days 1 - 31)
 * - Add, Edit, Delete habits with localStorage persistence ('userCustomHabits', 'proTrackerData', 'proMoodData')
 * - Full Gamification Integration (XP rewards, Streak boost, Audio chimes)
 */

class HabitTrackerMatrix {
  constructor() {
    this.defaultHabits = [
      "Wake Up at 4.00 am ⏰",
      "Making the bed 🛏️",
      "Gym 💪",
      "Cold shower 🚿",
      "Stretching 🧘‍♂️",
      "Day Planning(Today) 📝",
      "reading book 📖",
      "Social media detox 🌿",
      "Drinking a healthy drink 🍵",
      "Day Planning(Tomorrow) 📋"
    ];

    this.daysInMonth = 31;
    this.habits = [];
  }

  init() {
    this.loadHabits();
    this.renderSystem();
  }

  loadHabits() {
    const habitVersion = localStorage.getItem('tm_habits_version');
    const CURRENT_VERSION = 'v4_user_10_habits_icons';
    const savedHabits = localStorage.getItem('userCustomHabits');

    if (savedHabits && habitVersion === CURRENT_VERSION) {
      try {
        this.habits = JSON.parse(savedHabits);
      } catch (e) {
        this.habits = [...this.defaultHabits];
      }
    } else {
      this.habits = [...this.defaultHabits];
      localStorage.setItem('userCustomHabits', JSON.stringify(this.habits));
      localStorage.setItem('tm_habits_version', CURRENT_VERSION);
    }
  }

  saveHabits() {
    localStorage.setItem('userCustomHabits', JSON.stringify(this.habits));
  }

  renderSystem() {
    this.renderGrid();
    this.loadSavedData();
    this.calculateStats();
  }

  renderGrid() {
    const habitNamesContainer = document.getElementById('matrix-habit-names');
    const gridContent = document.getElementById('matrix-grid-content');
    const dailyChart = document.getElementById('matrix-daily-chart');
    const weeklyChart = document.getElementById('matrix-weekly-chart');
    const analysisBody = document.getElementById('matrix-analysis-body');

    if (!habitNamesContainer || !gridContent) return;

    habitNamesContainer.innerHTML = `
      <div class="matrix-row matrix-header-row">
        <div class="matrix-habit-name matrix-habit-header-title">
          🎯 Habits List (${this.habits.length})
        </div>
      </div>
    `;

    // Reset gridContent and ensure matrix-date-headers row exists at the top to match left panel header
    gridContent.innerHTML = `<div class="matrix-row matrix-header-row" id="matrix-date-headers"></div>`;
    const dateHeaders = document.getElementById('matrix-date-headers');

    if (dailyChart) dailyChart.innerHTML = '';
    if (weeklyChart) weeklyChart.innerHTML = '';
    if (analysisBody) analysisBody.innerHTML = '';

    // Headers & Top Daily Bars
    let weeksHTML = '<div class="matrix-weeks">';
    let daysHTML = '<div class="matrix-days">';
    let datesHTML = '<div class="matrix-dates">';
    const dayNames = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

    const todayDateNumber = new Date().getDate();

    for (let i = 1; i <= this.daysInMonth; i++) {
      if (i % 7 === 1) {
        let weekNum = Math.ceil(i / 7);
        let daysInWeek = Math.min(7, this.daysInMonth - i + 1);
        let width = daysInWeek * 30;
        weeksHTML += `<div style="min-width: ${width}px; max-width: ${width}px; border-bottom: 1px solid var(--border-subtle);">Week ${weekNum}</div>`;
      }
      const isToday = i === todayDateNumber;
      daysHTML += `<div class="${isToday ? 'today-col' : ''}">${dayNames[(i - 1) % 7]}</div>`;
      datesHTML += `<div class="${isToday ? 'today-col' : ''}">${i}</div>`;

      if (dailyChart) {
        dailyChart.innerHTML += `
          <div class="matrix-bar-wrapper">
            <div class="matrix-bar">
              <div class="matrix-bar-fill" id="matrix-bar-${i}" style="height: 0%;"></div>
            </div>
            <span style="font-size: 9px; color: var(--text-muted); margin-top: 3px;">${i}</span>
          </div>
        `;
      }
    }
    weeksHTML += '</div>';
    daysHTML += '</div>';
    datesHTML += '</div>';
    dateHeaders.innerHTML = weeksHTML + daysHTML + datesHTML;

    // Weekly Chart 5 Weeks
    if (weeklyChart) {
      for (let w = 1; w <= 5; w++) {
        weeklyChart.innerHTML += `
          <div class="matrix-bar-wrapper" style="margin: 0 4px;">
            <div class="matrix-bar">
              <div class="matrix-bar-fill week-fill" id="matrix-week-bar-${w}" style="height: 0%;"></div>
            </div>
            <div class="matrix-week-label">W${w}</div>
          </div>
        `;
      }
    }

    // Habit Rows
    this.habits.forEach((habit, habitIndex) => {
      habitNamesContainer.innerHTML += `
        <div class="matrix-row">
          <div class="matrix-habit-name">
            <span class="matrix-habit-title" title="${habit}">${habit}</span>
            <div style="display: flex; gap: 4px; align-items: center; flex-shrink: 0;">
              <span class="matrix-edit-btn" onclick="window.habitTrackerMatrix.editHabit(${habitIndex})" title="Edit Habit">✏️</span>
              <span class="matrix-edit-btn" onclick="window.habitTrackerMatrix.deleteHabit(${habitIndex})" title="Delete Habit" style="color: var(--accent-danger);">✕</span>
            </div>
          </div>
        </div>
      `;

      let rowDiv = document.createElement('div');
      rowDiv.className = 'matrix-row';
      for (let d = 1; d <= this.daysInMonth; d++) {
        let cell = document.createElement('div');
        cell.className = `matrix-cell ${d === todayDateNumber ? 'today-col-cell' : ''}`;
        cell.innerHTML = `<input type="checkbox" data-habit="${habitIndex}" data-day="${d}" onchange="window.habitTrackerMatrix.updateSystem(${habitIndex}, ${d}, this.checked)">`;
        rowDiv.appendChild(cell);
      }
      gridContent.appendChild(rowDiv);

      if (analysisBody) {
        analysisBody.innerHTML += `
          <tr id="matrix-analysis-row-${habitIndex}">
            <td style="text-align: left; font-weight: 600;">${habit}</td>
            <td>31</td>
            <td class="a-actual" style="color: var(--accent-success); font-weight: 700;">0</td>
            <td class="a-left" style="color: var(--text-muted);">31</td>
            <td class="a-progress" style="color: var(--accent-gold); font-weight: 700;">0%</td>
          </tr>
        `;
      }
    });

    // Overall Wellness & Mood Tracker Rows
    habitNamesContainer.innerHTML += `
      <div class="matrix-row"><div class="matrix-habit-name matrix-wellness-header">Overall Wellness</div></div>
      <div class="matrix-row"><div class="matrix-habit-name" style="color: #94a3b8; font-size: 12px;">Daily Mood 🎭</div></div>
    `;

    let emptyRow = document.createElement('div');
    emptyRow.className = 'matrix-row';
    emptyRow.innerHTML = `<div style="width: 100%; background: rgba(255,255,255,0.03); height: 100%;"></div>`;
    gridContent.appendChild(emptyRow);

    let moodRow = document.createElement('div');
    moodRow.className = 'matrix-row';
    for (let d = 1; d <= this.daysInMonth; d++) {
      let cell = document.createElement('div');
      cell.className = `matrix-cell ${d === todayDateNumber ? 'today-col-cell' : ''}`;
      cell.innerHTML = `<input type="text" data-mood="${d}" style="width: 24px; background: transparent; border: none; color: var(--text-primary); text-align: center; font-size: 11px;" placeholder="-" onchange="window.habitTrackerMatrix.saveMood()">`;
      moodRow.appendChild(cell);
    }
    gridContent.appendChild(moodRow);
  }

  getHabitCategory(habitName) {
    if (!habitName) return 'mental';
    const text = habitName.toLowerCase();
    if (text.includes('gym')) return 'physical';
    if (text.includes('cold shower') || text.includes('healthy drink') || text.includes('drink')) return 'health';
    if (text.includes('wake up') || text.includes('bed') || text.includes('stretching') ||
        text.includes('planning') || text.includes('reading') || text.includes('book') ||
        text.includes('detox')) {
      return 'mental';
    }
    if (window.gamificationEngine) {
      return window.gamificationEngine.detectCategory(habitName);
    }
    return 'mental';
  }

  updateSystem(habitIndex, day, isChecked) {
    this.saveCheckboxes();
    this.calculateStats();

    if (isChecked) {
      if (window.soundManager) window.soundManager.playTaskComplete();
      if (window.gamificationEngine) {
        const habitName = this.habits[habitIndex] || 'Habit';
        const category = this.getHabitCategory(habitName);
        window.gamificationEngine.addXP(category, 35, `${habitName} (Day ${day})`);
        window.gamificationEngine.showToast(`🔥 Checked off '${habitName}' (+35 ${category.toUpperCase()} XP)!`, 'gold');
        if (window.analyticsManager) {
          window.analyticsManager.updateCharts();
        }
      }
    }
  }

  saveCheckboxes() {
    const checkboxes = document.querySelectorAll('input[type="checkbox"][data-habit]');
    let savedData = {};
    checkboxes.forEach(cb => {
      savedData[`${cb.dataset.habit}-${cb.dataset.day}`] = cb.checked;
    });
    localStorage.setItem('proTrackerData', JSON.stringify(savedData));
  }

  saveMood() {
    const moodInputs = document.querySelectorAll('input[data-mood]');
    let moodData = {};
    moodInputs.forEach(input => {
      moodData[input.dataset.mood] = input.value;
    });
    localStorage.setItem('proMoodData', JSON.stringify(moodData));
    if (window.gamificationEngine) {
      window.gamificationEngine.showToast('🎭 Mood rating saved!', 'info');
    }
  }

  loadSavedData() {
    let savedData = JSON.parse(localStorage.getItem('proTrackerData'));
    if (savedData) {
      const checkboxes = document.querySelectorAll('input[type="checkbox"][data-habit]');
      checkboxes.forEach(cb => {
        if (savedData[`${cb.dataset.habit}-${cb.dataset.day}`]) {
          cb.checked = true;
        }
      });
    }

    let moodData = JSON.parse(localStorage.getItem('proMoodData'));
    if (moodData) {
      const moodInputs = document.querySelectorAll('input[data-mood]');
      moodInputs.forEach(input => {
        if (moodData[input.dataset.mood]) {
          input.value = moodData[input.dataset.mood];
        }
      });
    }
  }

  calculateStats() {
    if (this.habits.length === 0) return;

    const totalPossibleChecks = this.habits.length * this.daysInMonth;
    let totalActual = 0;
    let habitScores = [];

    let weeklyTotals = [0, 0, 0, 0, 0];
    let weeklyPossible = [
      this.habits.length * 7,
      this.habits.length * 7,
      this.habits.length * 7,
      this.habits.length * 7,
      this.habits.length * 3
    ];

    for (let d = 1; d <= this.daysInMonth; d++) {
      let dayChecks = document.querySelectorAll(`input[type="checkbox"][data-day="${d}"]:checked`).length;
      let dayPercent = (dayChecks / this.habits.length) * 100;
      
      const bar = document.getElementById(`matrix-bar-${d}`);
      if (bar) {
        bar.style.height = `${dayPercent}%`;
        if (dayPercent === 100) {
          bar.style.background = 'linear-gradient(to top, #10b981, #34d399)';
        } else if (dayPercent >= 50) {
          bar.style.background = 'linear-gradient(to top, #6366f1, #38bdf8)';
        } else {
          bar.style.background = 'linear-gradient(to top, #475569, #94a3b8)';
        }
      }

      let weekIndex = Math.ceil(d / 7) - 1;
      if (weekIndex >= 0 && weekIndex < 5) {
        weeklyTotals[weekIndex] += dayChecks;
      }
    }

    for (let w = 0; w < 5; w++) {
      let weekPercent = weeklyPossible[w] > 0 ? (weeklyTotals[w] / weeklyPossible[w]) * 100 : 0;
      const weekBar = document.getElementById(`matrix-week-bar-${w + 1}`);
      if (weekBar) {
        weekBar.style.height = `${weekPercent}%`;
      }
    }

    this.habits.forEach((habit, index) => {
      let habitChecks = document.querySelectorAll(`input[type="checkbox"][data-habit="${index}"]:checked`).length;
      totalActual += habitChecks;
      let progressPercent = Math.round((habitChecks / this.daysInMonth) * 100);

      let row = document.getElementById(`matrix-analysis-row-${index}`);
      if (row) {
        const actualEl = row.querySelector('.a-actual');
        const leftEl = row.querySelector('.a-left');
        const progEl = row.querySelector('.a-progress');

        if (actualEl) actualEl.innerText = habitChecks;
        if (leftEl) leftEl.innerText = this.daysInMonth - habitChecks;
        if (progEl) progEl.innerText = progressPercent + '%';
      }

      habitScores.push({ name: habit, score: progressPercent });
    });

    const totalGoalEl = document.getElementById('matrix-total-goal');
    const totalActualEl = document.getElementById('matrix-total-actual');
    const totalLeftEl = document.getElementById('matrix-total-left');
    const circleValEl = document.getElementById('matrix-circle-val');
    const circleBarEl = document.getElementById('matrix-circle-bar');

    if (totalGoalEl) totalGoalEl.innerText = totalPossibleChecks;
    if (totalActualEl) totalActualEl.innerText = totalActual;
    if (totalLeftEl) totalLeftEl.innerText = Math.max(0, totalPossibleChecks - totalActual);

    let overallPercent = Math.round((totalActual / totalPossibleChecks) * 100) || 0;
    if (circleValEl) circleValEl.innerText = overallPercent + '%';
    if (circleBarEl) {
      circleBarEl.style.background = `conic-gradient(#6366f1 0%, #38bdf8 ${overallPercent}%, rgba(255,255,255,0.08) ${overallPercent}%)`;
    }

    // Sync Habit completion stats directly into Gamification / Life Balance (5 Dimensions)
    if (window.gamificationEngine) {
      const categoryChecks = { mental: 0, learning: 0, physical: 0, health: 0, work: 0 };

      this.habits.forEach((habit, index) => {
        const cat = this.getHabitCategory(habit) || 'mental';
        const checks = document.querySelectorAll(`input[type="checkbox"][data-habit="${index}"]:checked`).length;
        categoryChecks[cat] = (categoryChecks[cat] || 0) + checks;
      });

      Object.keys(categoryChecks).forEach(cat => {
        if (window.gamificationEngine.categories[cat]) {
          const checks = categoryChecks[cat];
          const catXP = Math.max(window.gamificationEngine.categories[cat].xp, checks * 35);
          window.gamificationEngine.categories[cat].xp = catXP;
          window.gamificationEngine.categories[cat].level = Math.min(Math.floor(catXP / window.gamificationEngine.xpPerLevel), window.gamificationEngine.maxLevel);
        }
      });

      if (window.analyticsManager) {
        window.analyticsManager.updateCharts();
      }
    }
  }

  addNewHabit(habitName) {
    if (habitName && habitName.trim() !== '') {
      this.habits.push(habitName.trim());
      this.saveHabits();
      this.renderSystem();
      if (window.gamificationEngine) {
        window.gamificationEngine.showToast(`✨ Added new Habit '${habitName}' to 31-Day Matrix!`, 'success');
      }
    }
  }

  editHabit(index) {
    const isSi = window.appState ? window.appState.language === 'si' : false;
    let currentHabit = this.habits[index];
    let newHabit = prompt(isSi ? "නව habit නම සහ emoji ඇතුළත් කරන්න:" : "Enter habit name & emoji:", currentHabit);

    if (newHabit !== null && newHabit.trim() !== "") {
      this.habits[index] = newHabit.trim();
      this.saveHabits();
      this.renderSystem();
      if (window.gamificationEngine) {
        window.gamificationEngine.showToast('✏️ Habit Updated!', 'info');
      }
    }
  }

  deleteHabit(index) {
    const isSi = window.appState ? window.appState.language === 'si' : false;
    if (confirm(isSi ? `මෙම පුරුද්ද ඉවත් කිරීමට අවශ්‍ය බව තහවුරු කරන්නද?` : `Are you sure you want to delete '${this.habits[index]}'?`)) {
      this.habits.splice(index, 1);
      this.saveHabits();
      this.renderSystem();
      if (window.gamificationEngine) {
        window.gamificationEngine.showToast('🗑️ Habit Removed', 'info');
      }
    }
  }

  resetMonthCheckboxes() {
    const isSi = window.appState ? window.appState.language === 'si' : false;
    if (confirm(isSi ? "මෙම මාසයේ සියලුම Checkbox සලකුණු ඉවත් කිරීමට අවශ්‍ය බව තහවුරු කරන්නද?" : "Are you sure you want to clear all checkmarks for this month?")) {
      localStorage.removeItem('proTrackerData');
      this.renderSystem();
      if (window.gamificationEngine) {
        window.gamificationEngine.showToast('🔄 Monthly habit checks reset', 'info');
      }
    }
  }
}

window.habitTrackerMatrix = new HabitTrackerMatrix();
