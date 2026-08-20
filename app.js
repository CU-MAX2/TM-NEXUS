/**
 * Main Application State & View Orchestrator
 * Coordinates:
 * 1. Box-Grid Calendar & Day Tasks Modal (Custom Colors, Day Highlights, 1-Click Inspection)
 * 2. Daily Routine Planner (🌙 Night-Before Planning & 🌅 Morning Time Allocation)
 * 3. Daily Time-Blocking Planner & Focus Timer
 * 4. Daily Habits (31-Day Pro Matrix Tracker & Instant Checklist)
 * 5. Analytics & Progress Growth Dashboard
 */

class AppState {
  constructor() {
    this.theme = 'dark';
    this.language = 'en'; // 'en' or 'si'
    this.activeTab = 'calendar';
    const localToday = this.getTodayDateStr();
    this.selectedDayDate = localToday;
    this.habitViewTab = 'matrix'; // 'matrix' or 'checklist'

    this.tasks = [];

    this.habits = [
      { id: 'h1', title: 'Wake Up at 4.00 am ⏰', category: 'mental', completedToday: false, streak: 0, subTasks: ['Wake Up Early'] },
      { id: 'h2', title: 'Making the bed 🛏️', category: 'mental', completedToday: false, streak: 0, subTasks: ['Morning Discipline'] },
      { id: 'h3', title: 'Gym 💪', category: 'physical', completedToday: false, streak: 0, subTasks: ['Workout / Calisthenics'] },
      { id: 'h4', title: 'Cold shower 🚿', category: 'health', completedToday: false, streak: 0, subTasks: ['Refresh & Energy'] },
      { id: 'h5', title: 'Stretching 🧘‍♂️', category: 'mental', completedToday: false, streak: 0, subTasks: ['Body Flexibility'] },
      { id: 'h6', title: 'Day Planning(Today) 📝', category: 'mental', completedToday: false, streak: 0, subTasks: ['Organize Priorities'] },
      { id: 'h7', title: 'reading book 📖', category: 'mental', completedToday: false, streak: 0, subTasks: ['15-30m Reading'] },
      { id: 'h8', title: 'Social media detox 🌿', category: 'mental', completedToday: false, streak: 0, subTasks: ['Clean Focus'] },
      { id: 'h9', title: 'Drinking a healthy drink 🍵', category: 'health', completedToday: false, streak: 0, subTasks: ['Hydration & Vitamins'] },
      { id: 'h10', title: 'Day Planning(Tomorrow) 📋', category: 'mental', completedToday: false, streak: 0, subTasks: ['Night Alignment'] }
    ];

    this.quotes = [
      { text: "Discipline is choosing between what you want now and what you want most.", author: "Abraham Lincoln" },
      { text: "සාර්ථකත්වය යනු ඔබ සෑම දිනකම පුරුද්දක් ලෙස කරන කුඩා දේවල් වල එකතුවයි.", author: "සිංහල ධර්මෝපදේශය" },
      { text: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.", author: "Will Durant / Aristotle" },
      { text: "ඔබගේ සිත එකඟ කරගෙන වැඩ කරන සෑම මොහොතක්ම අනාගත ජයග්‍රහණයේ පදනමයි.", author: "භාවනා උපදේශය" },
      { text: "Small daily improvements over time lead to stunning results.", author: "Robin Sharma" },
      { text: "You do not rise to the level of your goals. You fall to the level of your systems.", author: "James Clear (Atomic Habits)" },
      { text: "අද ඔබ කරන කැපකිරීම් හෙට දවසේ ඔබේ ජයග්‍රහණය තීරණය කරයි.", author: "ප්‍රඥා සංකල්පය" },
      { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
      { text: "Don't count the days, make the days count.", author: "Muhammad Ali" },
      { text: "සෑම උදෑසනක්ම නව ආරම්භයකි. ඊයේ අතපසු වූ දේ අද නිවැරදි කරගන්න.", author: "දිනචර්යා උපදේශය" },
      { text: "It is not that we have a short time to live, but that we waste a lot of it.", author: "Seneca" },
      { text: "Mastering others is strength. Mastering yourself is true power.", author: "Lao Tzu" },
      { text: "ඔබේ කාලය කළමනාකරණය කරගැනීම යනු ඔබේ ජීවිතය ජයගැනීමයි.", author: "කාල කළමනාකරණ උපදේශය" },
      { text: "Success is nothing more than a few simple disciplines, practiced every day.", author: "Jim Rohn" },
      { text: "Focus is a muscle. The more you train it without distraction, the stronger you become.", author: "Cal Newport (Deep Work)" },
      { text: "The mind is everything. What you think you become.", author: "Buddha" },
      { text: "Win the morning, win the day.", author: "Tim Ferriss" },
      { text: "ක්‍රියාවෙන් තොර සැලැස්ම සිහිනයක් පමණි. අදම ඔබේ පළමු පියවර තබන්න.", author: "නායකත්ව උපදේශය" },
      { text: "The only limit to our realization of tomorrow will be our doubts of today.", author: "Franklin D. Roosevelt" },
      { text: "Action cures fear. Inaction creates doubt and hesitation.", author: "David Schwartz" }
    ];

    this.timeBlocks = [];
  }

  getTodayDateStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  init() {
    const CURRENT_SYSTEM_VERSION = 'v70_fresh_start_tomorrow';
    const savedSysVersion = localStorage.getItem('tm_system_version');

    if (savedSysVersion !== CURRENT_SYSTEM_VERSION) {
      localStorage.setItem('tm_system_version', CURRENT_SYSTEM_VERSION);
      this.startFreshToday();
    } else {
      try {
        this.load();
      } catch (e) {
        console.error('Error loading state:', e);
      }
    }

    try { this.setupTheme(); } catch(e) { console.error(e); }
    try { this.setupLanguage(); } catch(e) { console.error(e); }
    try { this.bindNavigation(); } catch(e) { console.error(e); }
    try { this.bindModals(); } catch(e) { console.error(e); }
    try { this.bindColorPickers(); } catch(e) { console.error(e); }
    try { this.bindHabitViewTabs(); } catch(e) { console.error(e); }
    try { this.renderQuotes(); } catch(e) { console.error(e); }
    try { this.renderHabits(); } catch(e) { console.error(e); }
    try { this.renderTimeBlocks(); } catch(e) { console.error(e); }
    try { this.renderBadges(); } catch(e) { console.error(e); }
    try { this.updateStats(); } catch(e) { console.error(e); }

    // Initialize Calendar
    try {
      if (window.calendarManager) {
        window.calendarManager.init(this.tasks);
      }
    } catch (e) {
      console.error('Error initializing calendarManager:', e);
    }

    // Initialize Daily Routine Planner
    try {
      if (window.dailyPlannerManager) {
        window.dailyPlannerManager.init();
      }
    } catch (e) {
      console.error('Error initializing dailyPlannerManager:', e);
    }

    // Render TimeBlocks and Unscheduled tasks
    try {
      this.renderTimeBlocks();
      this.renderTodayUnscheduledTasks();
    } catch (e) {
      console.error(e);
    }

    // Initialize 31-Day Habit Tracker Matrix
    try {
      if (window.habitTrackerMatrix) {
        window.habitTrackerMatrix.init();
      }
    } catch (e) {
      console.error('Error initializing habitTrackerMatrix:', e);
    }

    // Initialize Timer
    try {
      if (window.timerManager) {
        window.timerManager.init();
      }
    } catch (e) {
      console.error('Error initializing timerManager:', e);
    }

    // Initialize Analytics
    try {
      if (window.analyticsManager) {
        window.analyticsManager.init();
      }
    } catch (e) {
      console.error('Error initializing analyticsManager:', e);
    }

    // Initialize 5D Hologram Manager
    try {
      if (window.hologramManager) {
        window.hologramManager.init();
      }
    } catch (e) {
      console.error('Error initializing hologramManager:', e);
    }

    // Force render initial active tab (Calendar)
    try {
      this.switchTab('calendar');
    } catch (e) {
      console.error('Error switching tab to calendar:', e);
    }

    // Trigger Morning Motivation Kickoff Modal ONLY on first visit after 4:00 AM
    this.checkAndTriggerKickoffModal();
  }

  load() {
    const saved = localStorage.getItem('tm_app_state');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        if (data.tasks) {
          const demoIds = ['t_m1', 't_m2', 't_m3', 't_m4', 't_m5', 't_m6', 't_m7', 't1', 't2', 't_past1', 't_past2', 't_past3', 't_tom1', 't_tom2', 'tb1', 'tb2', 'tb3', 'tb4', 'tb5', 't_tm1', 't_tm2', 't_tm3', 't_tm4', 't_prev1', 't_prev2', 't_prev3'];
          this.tasks = data.tasks.filter(t => !demoIds.includes(t.id));
        }
        if (data.habits) this.habits = data.habits;
        if (data.quotes) this.quotes = data.quotes;
        if (data.theme) this.theme = data.theme;
        if (data.language) this.language = data.language;
        if (data.gamification && window.gamificationEngine) {
          window.gamificationEngine.loadState(data.gamification);
        }
        if (data.analytics && window.analyticsManager) {
          window.analyticsManager.loadState(data.analytics);
        }
      } catch (e) {
        console.error('Error loading saved state', e);
      }
    }
    this.timeBlocks = [];
  }

  populateTestingData() {
    this.startFreshToday();
  }

  save() {
    const data = {
      tasks: this.tasks,
      habits: this.habits,
      quotes: this.quotes,
      theme: this.theme,
      language: this.language,
      gamification: window.gamificationEngine ? window.gamificationEngine.exportState() : null,
      analytics: window.analyticsManager ? window.analyticsManager.exportState() : null
    };
    localStorage.setItem('tm_app_state', JSON.stringify(data));
  }

  setupTheme() {
    document.documentElement.setAttribute('data-theme', this.theme);
    const themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn) {
      themeBtn.innerHTML = this.theme === 'dark' ? '☀️' : '🌙';
      themeBtn.addEventListener('click', () => {
        this.theme = this.theme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', this.theme);
        themeBtn.innerHTML = this.theme === 'dark' ? '☀️' : '🌙';
        this.save();
        if (window.analyticsManager && window.analyticsManager.updateChartTheme) {
          window.analyticsManager.updateChartTheme(this.theme);
        }
      });
    }
  }

  setupLanguage() {
    const langBtn = document.getElementById('lang-toggle-btn');
    if (langBtn) {
      langBtn.textContent = this.language === 'en' ? 'සිංහල' : 'English';
      langBtn.addEventListener('click', () => {
        this.language = this.language === 'en' ? 'si' : 'en';
        document.documentElement.setAttribute('data-lang', this.language);
        langBtn.textContent = this.language === 'en' ? 'සිංහල' : 'English';
        this.applyLanguage();
        this.save();
      });
    }
    document.documentElement.setAttribute('data-lang', this.language);
    this.applyLanguage();
  }

  applyLanguage() {
    const isSi = this.language === 'si';
    document.querySelectorAll('[data-en]').forEach(el => {
      el.textContent = isSi ? el.getAttribute('data-si') || el.getAttribute('data-en') : el.getAttribute('data-en');
    });

    this.renderBadges();
    this.renderTimeBlocks();
    this.renderTodayUnscheduledTasks();
    if (window.dailyPlannerManager) window.dailyPlannerManager.render();
  }

  bindNavigation() {
    document.querySelectorAll('.nav-item').forEach(item => {
      item.addEventListener('click', () => {
        const tab = item.dataset.tab;
        if (tab) this.switchTab(tab);
      });
    });
  }

  switchTab(tab) {
    if (!tab) return;
    document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
    const targetNav = document.querySelector(`.nav-item[data-tab="${tab}"]`);
    if (targetNav) targetNav.classList.add('active');

    document.querySelectorAll('.view-section').forEach(view => {
      view.classList.toggle('active', view.id === `view-${tab}`);
    });

    this.activeTab = tab;
    if (tab === 'calendar' && window.calendarManager) {
      window.calendarManager.render();
    } else if ((tab === 'planner' || tab === 'morning') && window.dailyPlannerManager) {
      window.dailyPlannerManager.render();
    } else if (tab === 'timer') {
      this.renderTimeBlocks();
      this.renderTodayUnscheduledTasks();
    } else if (tab === 'habits' && window.habitTrackerMatrix) {
      window.habitTrackerMatrix.renderSystem();
    } else if (tab === 'hologram' && window.hologramManager) {
      window.hologramManager.syncWithGamificationAndHabits();
      window.hologramManager.render();
    } else if (tab === 'analytics' && window.analyticsManager) {
      window.analyticsManager.renderPeakHours();
      window.analyticsManager.updateCharts();
    }
  }

  bindHabitViewTabs() {
    const btnMatrix = document.getElementById('habit-tab-matrix');
    const btnChecklist = document.getElementById('habit-tab-checklist');
    const matrixSection = document.getElementById('habit-matrix-section');
    const checklistSection = document.getElementById('habit-checklist-section');

    if (btnMatrix && btnChecklist) {
      btnMatrix.addEventListener('click', () => {
        btnMatrix.classList.add('active');
        btnChecklist.classList.remove('active');
        if (matrixSection) matrixSection.style.display = 'block';
        if (checklistSection) checklistSection.style.display = 'none';
        if (window.habitTrackerMatrix) window.habitTrackerMatrix.renderSystem();
      });

      btnChecklist.addEventListener('click', () => {
        btnChecklist.classList.add('active');
        btnMatrix.classList.remove('active');
        if (matrixSection) matrixSection.style.display = 'none';
        if (checklistSection) checklistSection.style.display = 'block';
      });
    }
  }

  bindColorPickers() {
    // Color swatches in Task Modal
    document.querySelectorAll('.color-swatch-opt').forEach(swatch => {
      swatch.addEventListener('click', () => {
        document.querySelectorAll('.color-swatch-opt').forEach(s => s.classList.remove('selected'));
        swatch.classList.add('selected');
        const color = swatch.dataset.color;
        const colorInput = document.getElementById('task-input-color');
        if (colorInput) colorInput.value = color;
      });
    });

    // Color swatches in Day Note Modal
    document.querySelectorAll('.day-color-swatch').forEach(swatch => {
      swatch.addEventListener('click', () => {
        document.querySelectorAll('.day-color-swatch').forEach(s => s.classList.remove('selected'));
        swatch.classList.add('selected');
        const color = swatch.dataset.color;
        const colorInput = document.getElementById('day-modal-highlight-color');
        if (colorInput) colorInput.value = color;
      });
    });
  }

  bindModals() {
    // Task Modal
    const addTaskBtn = document.getElementById('add-task-btn');
    const taskModal = document.getElementById('task-modal');
    const closeTaskModal = document.getElementById('close-task-modal');
    const taskForm = document.getElementById('task-form');

    if (addTaskBtn) addTaskBtn.addEventListener('click', () => this.openNewTaskModal());
    if (closeTaskModal) closeTaskModal.addEventListener('click', () => taskModal.classList.remove('active'));

    if (taskForm) {
      taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const titleInput = document.getElementById('task-input-title');
        const title = titleInput ? titleInput.value.trim() : '';
        if (!title) {
          if (window.gamificationEngine) {
            window.gamificationEngine.showToast('⚠️ Please enter a task title!', 'warning');
          }
          if (titleInput) titleInput.focus();
          return;
        }

        const categoryElem = document.getElementById('task-input-category');
        let category = categoryElem ? categoryElem.value : 'work';
        if (!category || category === 'work') {
          category = window.gamificationEngine ? window.gamificationEngine.detectCategory(title) : 'work';
        }
        const dateInput = document.getElementById('task-input-date');
        const date = (dateInput && dateInput.value) ? dateInput.value : (this.selectedDayDate || this.getTodayDateStr());
        const timeElem = document.getElementById('task-input-time');
        const time = timeElem ? timeElem.value : '';
        const colorInput = document.getElementById('task-input-color');
        const color = colorInput ? colorInput.value : '#6366f1';

        this.tasks.push({
          id: 't_' + Date.now(),
          title,
          category,
          date,
          time,
          color,
          completed: false,
          xp: 40
        });

        this.save();
        if (window.calendarManager) {
          window.calendarManager.setTasks(this.tasks);
        }

        taskModal.classList.remove('active');
        taskForm.reset();

        if (window.gamificationEngine) {
          window.gamificationEngine.showToast('✅ Task Scheduled Successfully!', 'success');
        }

        this.renderDayTasksList(date);
        this.updateStats();
      });
    }

    // Quote Modal
    const addQuoteBtn = document.getElementById('add-quote-btn');
    const quoteModal = document.getElementById('quote-modal');
    const closeQuoteModal = document.getElementById('close-quote-modal');
    const quoteForm = document.getElementById('quote-form');

    if (addQuoteBtn) addQuoteBtn.addEventListener('click', () => quoteModal.classList.add('active'));
    if (closeQuoteModal) closeQuoteModal.addEventListener('click', () => quoteModal.classList.remove('active'));

    if (quoteForm) {
      quoteForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = document.getElementById('quote-input-text').value;
        const author = document.getElementById('quote-input-author').value || 'Anonymous';

        this.quotes.unshift({ text, author });
        this.save();
        this.renderQuotes();
        quoteModal.classList.remove('active');
        quoteForm.reset();
        if (window.gamificationEngine) window.gamificationEngine.showToast('✨ Custom Quote Added!', 'success');
      });
    }

    // Habit Modal (Checklist quick habit)
    const addHabitBtn = document.getElementById('add-habit-btn');
    const habitModal = document.getElementById('habit-modal');
    const closeHabitModal = document.getElementById('close-habit-modal');
    const habitForm = document.getElementById('habit-form');

    if (addHabitBtn) addHabitBtn.addEventListener('click', () => habitModal.classList.add('active'));
    if (closeHabitModal) closeHabitModal.addEventListener('click', () => habitModal.classList.remove('active'));

    if (habitForm) {
      habitForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = document.getElementById('habit-input-title').value;
        const category = document.getElementById('habit-input-category').value;

        this.habits.push({
          id: 'h_' + Date.now(),
          title,
          category,
          completedToday: false,
          streak: 1,
          subTasks: ['Daily Focus Check']
        });

        // Also add to 31-day Matrix tracker!
        if (window.habitTrackerMatrix) {
          window.habitTrackerMatrix.addNewHabit(title);
        }

        this.save();
        this.renderHabits();
        habitModal.classList.remove('active');
        habitForm.reset();
        if (window.gamificationEngine) window.gamificationEngine.showToast('🎯 New Habit Created & Added to Matrix!', 'success');
      });
    }

    // Morning Kickoff Modal
    const kickoffModal = document.getElementById('kickoff-modal');
    const kickoffBtn = document.getElementById('kickoff-start-day-btn');
    if (kickoffBtn) {
      kickoffBtn.addEventListener('click', () => this.closeMorningKickoffModal());
    }

    // Global Keydown listener: Enter / Space key closes Kickoff modal when active
    window.addEventListener('keydown', (e) => {
      if (kickoffModal && kickoffModal.classList.contains('active')) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
          e.preventDefault();
          this.closeMorningKickoffModal();
        }
      }
    });

    // Backdrop click to close any open modal
    document.querySelectorAll('.modal-overlay').forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          modal.classList.remove('active');
        }
      });
    });

    // Escape key to close any active modal or overlay
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay.active, .focus-mode-overlay.active').forEach(m => {
          m.classList.remove('active');
        });
      }
    });
  }

  openNewTaskModal(dateStr = null) {
    const taskModal = document.getElementById('task-modal');
    if (taskModal) {
      const targetDate = dateStr || this.selectedDayDate || this.getTodayDateStr();
      const dateInput = document.getElementById('task-input-date');
      if (dateInput) dateInput.value = targetDate;
      taskModal.classList.add('active');
    }
  }

  openDayTasksModal(dateStr) {
    this.selectedDayDate = dateStr;
    const dayModal = document.getElementById('day-task-modal');
    if (!dayModal) return;

    const titleEl = document.getElementById('day-modal-title');
    const subtitleEl = document.getElementById('day-modal-subtitle');
    
    const dateObj = new Date(dateStr + 'T00:00:00');
    const dateFormatted = dateObj.toLocaleDateString(this.language === 'si' ? 'si-LK' : 'en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    if (titleEl) titleEl.textContent = `📅 ${dateFormatted}`;
    if (subtitleEl) subtitleEl.textContent = this.language === 'si' ? 'එදිනට නියමිත කාර්යයන්' : 'Scheduled tasks for this day';

    this.renderDayTasksList(dateStr);
    dayModal.classList.add('active');
  }

  renderDayTasksList(dateStr) {
    const container = document.getElementById('day-modal-tasks-list');
    if (!container) return;
    container.innerHTML = '';

    const isSi = this.language === 'si';
    const dayTasks = this.tasks.filter(t => t.date === dateStr);

    if (dayTasks.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 2.5rem 1rem; color: var(--text-secondary);">
          <div style="font-size: 2.2rem; margin-bottom: 0.5rem;">📝</div>
          <h4 style="font-weight: 700; color: var(--text-primary); font-size: 1rem;">No tasks scheduled for this day</h4>
          <p style="font-size: 0.82rem; margin-top: 0.35rem; color: var(--text-muted);">Use the '+' button on the calendar cell to schedule a note or task.</p>
        </div>
      `;
      return;
    }

    const isTodayTask = (t) => t.id && (t.id.startsWith('np_') || t.id.startsWith('m_') || t.source === 'routine');
    const calendarTasks = dayTasks.filter(t => !isTodayTask(t));
    const todayTasks = dayTasks.filter(t => isTodayTask(t));

    const createTaskCard = (task) => {
      const card = document.createElement('div');
      card.className = `day-modal-task-item ${task.completed ? 'completed' : ''}`;
      const taskColor = task.color || '#6366f1';
      card.style.borderLeft = `4px solid ${taskColor}`;

      card.innerHTML = `
        <div style="display: flex; align-items: center; gap: 0.65rem; flex-grow: 1; min-width: 0;">
          <span style="font-size: 1.05rem;">📌</span>
          <div style="flex-grow: 1; min-width: 0;">
            <div style="font-weight: 600; font-size: 0.95rem; line-height: 1.4; word-break: break-word; color: var(--text-primary);">
              ${task.title}
            </div>
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 0.5rem; flex-shrink: 0; margin-left: 0.75rem;">
          <button class="icon-btn" onclick="window.appState.deleteTask('${task.id}')" title="Delete Task" style="width: 32px; height: 32px; font-size: 0.85rem; color: var(--accent-danger);">
            ✕
          </button>
        </div>
      `;

      return card;
    };

    // 1. Scheduled Tasks & Notes Section
    const calHeader = document.createElement('div');
    calHeader.className = 'day-modal-section-title';
    calHeader.innerHTML = `<span>📅</span> <span>${isSi ? 'සැලසුම් කළ කාර්යයන් & Notes' : 'Scheduled Tasks & Notes'}</span> <span class="section-count-badge">${calendarTasks.length}</span>`;
    container.appendChild(calHeader);

    if (calendarTasks.length > 0) {
      calendarTasks.forEach(task => container.appendChild(createTaskCard(task)));
    } else {
      const emptyMsg = document.createElement('div');
      emptyMsg.className = 'day-modal-empty-subtext';
      emptyMsg.textContent = isSi ? 'මෙම දිනය සඳහා Calendar Notes නොමැත.' : 'No scheduled notes for this day.';
      container.appendChild(emptyMsg);
    }

    // 2. Today Tasks Section (Routine Planner / Night Prep Tasks)
    const todayHeader = document.createElement('div');
    todayHeader.className = 'day-modal-section-title';
    todayHeader.style.marginTop = '1.25rem';
    todayHeader.innerHTML = `<span>⚡</span> <span>${isSi ? 'අද දවසේ කාර්යයන් (Today Tasks)' : 'Today Tasks'}</span> <span class="section-count-badge" style="background: rgba(245, 158, 11, 0.2); color: #fbbf24;">${todayTasks.length}</span>`;
    container.appendChild(todayHeader);

    if (todayTasks.length > 0) {
      todayTasks.forEach(task => container.appendChild(createTaskCard(task)));
    } else {
      const emptyMsg = document.createElement('div');
      emptyMsg.className = 'day-modal-empty-subtext';
      emptyMsg.textContent = isSi ? 'Routine Planner එකෙන් එක් කළ Today Tasks නොමැත.' : 'No Today Tasks added from Routine Planner.';
      container.appendChild(emptyMsg);
    }
  }

  deleteTask(taskId) {
    this.tasks = this.tasks.filter(t => t.id !== taskId);
    this.save();
    if (window.calendarManager) window.calendarManager.setTasks(this.tasks);
    if (window.dailyPlannerManager && window.dailyPlannerManager.nightPlan && window.dailyPlannerManager.nightPlan.tasks) {
      window.dailyPlannerManager.nightPlan.tasks = window.dailyPlannerManager.nightPlan.tasks.filter(t => t.id !== taskId);
      window.dailyPlannerManager.saveNightPlan();
      window.dailyPlannerManager.render();
    }
    this.renderDayTasksList(this.selectedDayDate);
    this.updateStats();
    if (window.gamificationEngine) window.gamificationEngine.showToast('🗑️ Task Deleted', 'info');
  }

  openMorningKickoffModal() {
    const kickoffModal = document.getElementById('kickoff-modal');
    if (!kickoffModal) return;

    const quoteEl = document.getElementById('kickoff-quote-text');
    const authorEl = document.getElementById('kickoff-quote-author');
    if (this.quotes && this.quotes.length > 0) {
      // Pick a rotating/fresh quote each session & each day
      const dayOfYear = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24));
      const randomIndex = Math.floor(Math.random() * this.quotes.length);
      const qIndex = (dayOfYear + randomIndex) % this.quotes.length;
      const q = this.quotes[qIndex] || this.quotes[0];
      if (quoteEl) quoteEl.textContent = `"${q.text}"`;
      if (authorEl) authorEl.textContent = `— ${q.author}`;
    }

    kickoffModal.classList.add('active');
  }

  closeMorningKickoffModal() {
    const kickoffModal = document.getElementById('kickoff-modal');
    if (kickoffModal && kickoffModal.classList.contains('active')) {
      kickoffModal.classList.remove('active');
      if (window.soundManager) window.soundManager.playTaskComplete();
      if (typeof confetti === 'function') {
        confetti({
          particleCount: 45,
          spread: 70,
          origin: { y: 0.6 }
        });
      }
      if (window.gamificationEngine) {
        window.gamificationEngine.showToast("🚀 Let's conquer today!", 'gold');
      }
    }
  }

  checkAndTriggerKickoffModal() {
    try {
      const now = new Date();
      const currentHour = now.getHours(); // 0 - 23 (4 = 4:00 AM)

      // Only trigger if visited after 4:00 AM
      if (currentHour >= 4) {
        const todayStr = this.getTodayDateStr(); // YYYY-MM-DD
        const lastTriggered = localStorage.getItem('tm_last_kickoff_date');

        if (lastTriggered !== todayStr) {
          localStorage.setItem('tm_last_kickoff_date', todayStr);
          setTimeout(() => {
            this.openMorningKickoffModal();
          }, 450);
        }
      }
    } catch(e) {
      console.error('Error checking kickoff trigger:', e);
    }
  }

  parseTimeToMinutes(timeStr) {
    if (!timeStr) return 9999;
    const firstPart = timeStr.split('-')[0].trim();
    const isPM = /pm/i.test(firstPart);
    const isAM = /am/i.test(firstPart);
    const clean = firstPart.replace(/[^0-9:]/g, '');
    const parts = clean.split(':');
    if (parts.length === 0 || !parts[0]) return 9999;
    let h = parseInt(parts[0], 10);
    const m = parts[1] ? parseInt(parts[1], 10) : 0;
    if (isPM && h < 12) h += 12;
    if (isAM && h === 12) h = 0;
    return h * 60 + m;
  }

  getTodayTimeBlocks() {
    const localToday = this.getTodayDateStr();
    const blocks = [];
    const seenTitles = new Set();

    // 1. Sourced from 24-Hour Daily Time-Frame Scheduler (morningSchedule) for TODAY ONLY
    if (window.dailyPlannerManager && window.dailyPlannerManager.morningSchedule && window.dailyPlannerManager.morningSchedule.timeSlots) {
      if (!window.dailyPlannerManager.morningSchedule.date || window.dailyPlannerManager.morningSchedule.date === localToday) {
        window.dailyPlannerManager.morningSchedule.timeSlots.forEach(slot => {
          if (slot.time && slot.time !== 'Unscheduled') {
            blocks.push({
              id: slot.id,
              title: slot.title,
              category: slot.category || 'work',
              duration: slot.duration || 60,
              timeRange: slot.timeRange || slot.time,
              startTime: slot.startTime,
              endTime: slot.endTime,
              color: slot.color || '#38bdf8',
              completed: slot.completed || false
            });
            seenTitles.add(slot.title.toLowerCase());
          }
        });
      }
    }

    // 2. Sourced strictly from today's tasks with time frames (t.date === localToday)
    this.tasks.filter(t => t.date === localToday && t.time && t.time !== 'Unscheduled').forEach(t => {
      if (!seenTitles.has(t.title.toLowerCase())) {
        blocks.push({
          id: t.id,
          title: t.title,
          category: t.category || 'work',
          duration: t.durationMinutes || 60,
          timeRange: t.time,
          startTime: t.startTime,
          endTime: t.endTime,
          color: t.color || '#6366f1',
          completed: t.completed || false
        });
        seenTitles.add(t.title.toLowerCase());
      }
    });

    // 3. Sort chronologically in perfect order (ascending by time)
    blocks.sort((a, b) => {
      const timeA = this.parseTimeToMinutes(a.startTime || a.timeRange || a.time);
      const timeB = this.parseTimeToMinutes(b.startTime || b.timeRange || b.time);
      return timeA - timeB;
    });

    return blocks;
  }

  launchTimerForTask(taskObj) {
    if (!taskObj) return;
    const duration = taskObj.durationMinutes || taskObj.duration || 60;
    if (window.timerManager) {
      window.timerManager.setCustomMinutes(duration, taskObj, true);
    }
    // Navigate to timer view
    const timerTabBtn = document.querySelector('.nav-item[data-tab="timer"]');
    if (timerTabBtn && !timerTabBtn.classList.contains('active')) {
      timerTabBtn.click();
    }
    const timerCard = document.querySelector('.timer-main-card');
    if (timerCard) {
      timerCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    if (window.gamificationEngine) {
      window.gamificationEngine.showToast(`⏱️ Launched ${duration}m Timer for '${taskObj.title}'!`, 'info');
    }
  }

  launchTimeBlockTimer(blockId) {
    const blocks = this.getTodayTimeBlocks();
    const block = blocks.find(b => b.id === blockId);
    if (block) {
      this.launchTimerForTask({
        id: block.id,
        title: block.title,
        category: block.category || 'work',
        durationMinutes: block.duration || 60
      });
    }
  }

  launchTimerForTaskById(taskId) {
    const cleanId = taskId ? String(taskId).replace(/^tb_/, '') : '';
    let task = this.tasks.find(t => t.id === taskId || t.id === cleanId);
    if (!task && window.dailyPlannerManager) {
      if (window.dailyPlannerManager.morningSchedule && window.dailyPlannerManager.morningSchedule.timeSlots) {
        task = window.dailyPlannerManager.morningSchedule.timeSlots.find(t => t.id === taskId || t.id === cleanId);
      }
      if (!task && window.dailyPlannerManager.nightPlan && window.dailyPlannerManager.nightPlan.tasks) {
        task = window.dailyPlannerManager.nightPlan.tasks.find(t => t.id === taskId || t.id === cleanId);
      }
    }
    if (task) {
      this.launchTimerForTask(task);
    }
  }

  renderTimeBlocks() {
    const container = document.getElementById('time-blocks-container');
    if (!container) return;
    container.innerHTML = '';

    const isSi = this.language === 'si';
    const blocks = this.getTodayTimeBlocks();

    if (blocks.length === 0) {
      container.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 2rem 1rem; background: rgba(255,255,255,0.02); border-radius: var(--radius-md); border: 1px dashed rgba(255,255,255,0.1);">
          <div style="font-size: 1.8rem; margin-bottom: 0.4rem;">⏰</div>
          <h4 style="color: var(--text-primary); font-weight: 700; font-size: 0.95rem;">${isSi ? 'අද දවස සඳහා Time Blocks සැලසුම් කර නොමැත' : 'No time blocks scheduled for today yet'}</h4>
          <p style="font-size: 0.8rem; color: var(--text-muted); margin-top: 0.25rem;">${isSi ? 'Routine Planner (24-Hour Scheduler) එකෙන් ආරම්භක හා අවසන් වේලාවන් සහිතව Tasks එක් කරන්න.' : 'Add tasks with start & end times in Routine Planner (24-Hour Scheduler).'}</p>
          <button class="action-btn action-btn-primary" onclick="document.querySelector('.nav-item[data-tab=\\'morning\\']').click()" style="margin-top: 0.75rem; padding: 0.35rem 0.9rem; font-size: 0.8rem;">
            🌅 ${isSi ? 'Morning Scheduler වෙත යන්න' : 'Go to Morning Scheduler'}
          </button>
        </div>
      `;
      this.renderTodayTasksChecklist();
      return;
    }

    blocks.forEach(tb => {
      const card = document.createElement('div');
      card.className = 'time-block-card';
      const customColor = tb.color || '#38bdf8';
      card.style.borderLeft = `4px solid ${customColor}`;

      const durMins = tb.duration || 60;
      const durText = durMins >= 60 
        ? `${Math.round(durMins / 60 * 10) / 10}h (${durMins}m)` 
        : `${durMins}m`;

      card.innerHTML = `
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.55rem; gap: 0.4rem; flex-wrap: nowrap; width: 100%;">
          <span class="time-block-range" style="color: #38bdf8; font-weight: 700; font-size: 0.8rem; white-space: nowrap !important; flex-shrink: 0; display: inline-flex; align-items: center; gap: 0.2rem;">⏰ ${tb.timeRange}</span>
          <span class="time-block-dur" style="font-size: 0.72rem; padding: 0.15rem 0.45rem; background: rgba(255,255,255,0.06); border-radius: 4px; color: var(--text-muted); white-space: nowrap !important; flex-shrink: 0;">${durText}</span>
        </div>
        <div style="font-weight: 700; font-size: 0.95rem; color: var(--text-primary); margin-bottom: 0.85rem; line-height: 1.35; ${tb.completed ? 'text-decoration: line-through; opacity: 0.6;' : ''}">
          ${tb.title}
        </div>
        <button class="action-btn action-btn-primary" onclick="window.appState.launchTimeBlockTimer('${tb.id}')" style="width: 100%; padding: 0.45rem; font-size: 0.8rem; display: flex; align-items: center; justify-content: center; gap: 0.35rem;">
          ⏱️ <span>${tb.completed ? (isSi ? 'නැවත Focus කරන්න (' + durMins + 'm)' : 'Focus Again (' + durMins + 'm)') : (isSi ? 'Start Focus Block (' + durMins + 'm)' : 'Start Focus Block (' + durMins + 'm)')}</span>
        </button>
      `;

      container.appendChild(card);
    });

    this.renderTodayTasksChecklist();
  }

  renderTodayTasksChecklist() {
    const listContainer = document.getElementById('timer-unscheduled-tasks-list');
    const countBadge = document.getElementById('timer-unscheduled-count-badge');
    if (!listContainer) return;
    listContainer.innerHTML = '';

    const isSi = this.language === 'si';
    const localToday = this.getTodayDateStr();

    // 1. Gather ONLY tasks for TODAY (strictly localToday)
    const allTodayTasks = [];
    const seenTitles = new Set();

    const addTaskToCollection = (t) => {
      if (!t || !t.title || !t.title.trim()) return;
      const lowerTitle = t.title.trim().toLowerCase();
      if (seenTitles.has(lowerTitle)) return;
      seenTitles.add(lowerTitle);

      const hasScheduledTime = !!(t.startTime || (t.time && t.time !== 'Unscheduled' && (t.time.includes('AM') || t.time.includes('PM') || t.time.includes('-'))));

      allTodayTasks.push({
        id: t.id || 't_' + Date.now() + Math.random().toString(36).substr(2, 4),
        title: t.title.trim(),
        category: t.category || 'work',
        durationMinutes: t.durationMinutes || t.duration || 60,
        time: (hasScheduledTime ? (t.timeRange || t.time) : ''),
        color: t.color || '#38bdf8',
        completed: !!t.completed,
        isScheduled: hasScheduledTime
      });
    };

    // (A) From 24-Hour Morning Schedule timeSlots for TODAY ONLY
    if (window.dailyPlannerManager && window.dailyPlannerManager.morningSchedule && window.dailyPlannerManager.morningSchedule.timeSlots) {
      if (!window.dailyPlannerManager.morningSchedule.date || window.dailyPlannerManager.morningSchedule.date === localToday) {
        window.dailyPlannerManager.morningSchedule.timeSlots.forEach(slot => addTaskToCollection(slot));
      }
    }

    // (B) From AppState.tasks for TODAY ONLY (strictly t.date === localToday)
    this.tasks.forEach(t => {
      if (t.date === localToday) {
        addTaskToCollection(t);
      }
    });

    if (countBadge) {
      const completedCount = allTodayTasks.filter(t => t.completed).length;
      countBadge.textContent = `${completedCount}/${allTodayTasks.length}`;
    }

    if (allTodayTasks.length === 0) {
      listContainer.innerHTML = `
        <div style="text-align: center; padding: 2.5rem 1rem; color: var(--text-muted); font-size: 0.85rem;">
          <div style="font-size: 1.8rem; margin-bottom: 0.4rem;">📝</div>
          <div style="font-weight: 600; color: var(--text-secondary);">${isSi ? 'අද දවස සඳහා Tasks නොමැත' : 'No tasks for today yet'}</div>
          <p style="font-size: 0.78rem; margin-top: 0.25rem; color: var(--text-muted);">${isSi ? 'Routine Planner හෝ Calendar එකෙන් Tasks එක් කරන්න.' : 'Add tasks in Routine Planner or Calendar.'}</p>
        </div>
      `;
      return;
    }

    allTodayTasks.forEach(task => {
      const item = document.createElement('div');
      item.className = 'timer-unscheduled-task-item';
      const customColor = task.color || '#6366f1';
      item.style.borderLeft = `3px solid ${customColor}`;

      const timeBadge = (task.isScheduled && task.time)
        ? `<span style="font-size: 0.72rem; color: #38bdf8; font-weight: 700; background: rgba(56, 189, 248, 0.12); padding: 0.12rem 0.45rem; border-radius: 4px; white-space: nowrap;">⏰ ${task.time}</span>`
        : `<span style="font-size: 0.72rem; color: var(--text-muted); white-space: nowrap;">⏱️ ${task.durationMinutes || 60}m • ${task.category || 'work'}</span>`;

      item.innerHTML = `
        <div style="display: flex; align-items: center; gap: 0.7rem; flex-grow: 1; min-width: 0;">
          <input type="checkbox" class="task-check-input" ${task.completed ? 'checked' : ''} style="cursor: pointer; width: 20px; height: 20px; accent-color: var(--accent-success); flex-shrink: 0;">
          <div style="min-width: 0; flex-grow: 1;">
            <div style="font-weight: 600; font-size: 0.92rem; color: var(--text-primary); line-height: 1.35; ${task.completed ? 'text-decoration: line-through; opacity: 0.55;' : ''}">${task.title}</div>
            <div style="display: flex; align-items: center; gap: 0.4rem; margin-top: 0.25rem;">
              ${timeBadge}
            </div>
          </div>
        </div>
        <button class="action-btn" onclick="window.appState.launchTimerForTaskById('${task.id}')" style="padding: 0.28rem 0.65rem; font-size: 0.75rem; background: rgba(99, 102, 241, 0.2); color: #a5b4fc; flex-shrink: 0;">
          ⏱️ Focus
        </button>
      `;

      item.querySelector('.task-check-input').addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleTaskCompleted(task.id);
      });

      listContainer.appendChild(item);
    });
  }

  renderTodayUnscheduledTasks() {
    this.renderTodayTasksChecklist();
  }

  moveTask(taskId, targetDate, targetTime = null) {
    const task = this.tasks.find(t => t.id === taskId);
    if (task) {
      task.date = targetDate;
      if (targetTime) task.time = targetTime;
      this.save();
      if (window.calendarManager) window.calendarManager.render();
      if (window.gamificationEngine) window.gamificationEngine.showToast(`📅 Task rescheduled to ${targetDate}!`, 'info');
    }
  }

  toggleTaskCompleted(taskId, forceState = null) {
    const cleanId = taskId ? String(taskId).replace(/^tb_/, '') : '';
    let task = this.tasks.find(t => t.id === taskId || t.id === cleanId);
    let msTask = null;
    let npTask = null;

    if (window.dailyPlannerManager) {
      if (window.dailyPlannerManager.morningSchedule && window.dailyPlannerManager.morningSchedule.timeSlots) {
        msTask = window.dailyPlannerManager.morningSchedule.timeSlots.find(t => t.id === taskId || t.id === cleanId || (task && t.title.toLowerCase() === task.title.toLowerCase()));
      }
      if (window.dailyPlannerManager.nightPlan && window.dailyPlannerManager.nightPlan.tasks) {
        npTask = window.dailyPlannerManager.nightPlan.tasks.find(t => t.id === taskId || t.id === cleanId || (task && t.title.toLowerCase() === task.title.toLowerCase()));
      }
      if (!task) {
        const titleToFind = (msTask ? msTask.title : (npTask ? npTask.title : '')).toLowerCase();
        if (titleToFind) {
          task = this.tasks.find(t => t.title.toLowerCase() === titleToFind);
        }
      }
    }

    const currentCompleted = task ? task.completed : (msTask ? msTask.completed : (npTask ? npTask.completed : false));
    const nextState = forceState !== null ? forceState : !currentCompleted;

    if (task) {
      task.completed = nextState;
      if (task.completed && forceState === null) {
        if (window.soundManager) window.soundManager.playTaskComplete();
        const detectedCat = (task.category && task.category !== 'work') ? task.category : (window.gamificationEngine ? window.gamificationEngine.detectCategory(task.title) : 'work');
        if (window.gamificationEngine) window.gamificationEngine.addXP(detectedCat, task.xp || 40, task.title);
        if (window.analyticsManager) window.analyticsManager.updateCharts();
      }
      this.save();
    }

    if (msTask) {
      msTask.completed = nextState;
      window.dailyPlannerManager.saveMorningSchedule();
      if (this.activeTab === 'planner' || this.activeTab === 'morning') window.dailyPlannerManager.render();
      if (msTask.completed && window.analyticsManager) window.analyticsManager.updateCharts();
    }

    if (npTask) {
      npTask.completed = nextState;
      window.dailyPlannerManager.saveNightPlan();
      if (this.activeTab === 'planner' || this.activeTab === 'morning') window.dailyPlannerManager.render();
      if (npTask.completed && window.analyticsManager) window.analyticsManager.updateCharts();
    }

    if (this.activeTab === 'calendar' && window.calendarManager) {
      window.calendarManager.render();
    }

    this.renderTimeBlocks();

    const dayModal = document.getElementById('day-modal');
    if (dayModal && dayModal.classList.contains('active') && this.selectedDayDate) {
      this.renderDayTasksList(this.selectedDayDate);
    }

    this.updateStats();
    if (window.analyticsManager) window.analyticsManager.updateCharts();
  }

  toggleHabitCompleted(habitId) {
    const habit = this.habits.find(h => h.id === habitId);
    if (habit) {
      habit.completedToday = !habit.completedToday;
      if (habit.completedToday) {
        habit.streak += 1;
        if (window.soundManager) window.soundManager.playTaskComplete();
        const detectedCat = window.gamificationEngine ? window.gamificationEngine.detectCategory(habit.title) : (habit.category || 'health');
        if (window.gamificationEngine) window.gamificationEngine.addXP(detectedCat, 40, habit.title);
        if (window.gamificationEngine) window.gamificationEngine.showToast(`🔥 Habit Done! ${habit.streak} Days Streak!`, 'gold');
        if (window.analyticsManager) window.analyticsManager.updateCharts();
      } else {
        habit.streak = Math.max(1, habit.streak - 1);
      }
      this.save();
      this.renderHabits();
      this.updateStats();
      if (window.analyticsManager) window.analyticsManager.updateCharts();
    }
  }

  renderHabits() {
    const container = document.getElementById('habits-list-container');
    if (!container) return;
    container.innerHTML = '';

    const categoryIcons = {
      work: '💼',
      learning: '📚',
      mental: '🧠',
      physical: '⚡',
      health: '🥗'
    };

    this.habits.forEach(h => {
      const item = document.createElement('div');
      item.className = `habit-item ${h.completedToday ? 'completed' : ''}`;
      
      const subtasksHtml = h.subTasks && h.subTasks.length > 0 
        ? `<div class="habit-subtasks-row">${h.subTasks.map(st => `<span class="habit-subtask-tag">• ${st}</span>`).join('')}</div>`
        : '';

      item.innerHTML = `
        <div style="display: flex; align-items: flex-start; gap: 0.85rem; flex-grow: 1;">
          <input type="checkbox" class="habit-checkbox" ${h.completedToday ? 'checked' : ''} style="margin-top: 4px; cursor: pointer; width: 18px; height: 18px; accent-color: var(--accent-success);">
          <div>
            <div style="font-weight: 700; font-size: 0.95rem; display: flex; align-items: center; gap: 0.4rem;">
              <span>${categoryIcons[h.category] || '📌'}</span>
              <span>${h.title}</span>
            </div>
            ${subtasksHtml}
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 0.5rem;">
          <div class="habit-streak-badge">🔥 ${h.streak}d</div>
        </div>
      `;

      item.querySelector('.habit-checkbox').addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleHabitCompleted(h.id);
      });

      container.appendChild(item);
    });
  }

  renderQuotes() {
    const tickerText = document.getElementById('quote-ticker-text');
    const tickerContainer = document.getElementById('top-quote-ticker');
    const container = document.getElementById('quotes-list-container');

    if (this.quotes && this.quotes.length > 0 && tickerText) {
      let currentQuoteIndex = 0;
      const updateTicker = () => {
        const q = this.quotes[currentQuoteIndex % this.quotes.length];
        tickerText.style.opacity = '0';
        setTimeout(() => {
          const fullText = `"${q.text}" — ${q.author}`;
          tickerText.textContent = fullText;
          if (tickerContainer) tickerContainer.title = `${fullText} (Click to open Morning Motivation)`;
          tickerText.style.opacity = '1';
        }, 250);
      };

      updateTicker();

      if (this.quoteInterval) clearInterval(this.quoteInterval);
      this.quoteInterval = setInterval(() => {
        currentQuoteIndex++;
        updateTicker();
      }, 10000);
    }

    if (container) {
      container.innerHTML = '';
      this.quotes.forEach(q => {
        const qCard = document.createElement('div');
        qCard.className = 'quote-item-card';
        qCard.innerHTML = `
          <div style="font-size: 0.9rem; font-style: italic; color: var(--text-primary);">"${q.text}"</div>
          <div style="font-size: 0.78rem; font-weight: 700; color: var(--accent-gold); margin-top: 0.4rem; text-align: right;">— ${q.author}</div>
        `;
        container.appendChild(qCard);
      });
    }
  }

  renderBadges() {
    const container = document.getElementById('badges-grid-container');
    if (!container || !window.gamificationEngine) return;
    container.innerHTML = '';

    const isSi = this.language === 'si';

    window.gamificationEngine.badges.forEach(b => {
      const badgeEl = document.createElement('div');
      badgeEl.className = `badge-item-card ${b.unlocked ? 'unlocked' : 'locked'}`;
      badgeEl.innerHTML = `
        <div class="badge-card-icon">${b.icon}</div>
        <div class="badge-card-name">${isSi ? b.nameSi : b.nameEn}</div>
        <div class="badge-card-desc">${isSi ? b.descSi : b.descEn}</div>
        <div class="badge-status-tag">${b.unlocked ? '🏆 UNLOCKED' : '🔒 LOCKED'}</div>
      `;
      container.appendChild(badgeEl);
    });
  }

  updateStats() {
    const todayStr = new Date().toISOString().split('T')[0];
    const doneToday = this.tasks.filter(t => t.date === todayStr && t.completed).length;
    const totalXP = window.gamificationEngine ? window.gamificationEngine.getTotalXP() : 0;
    const streak = window.gamificationEngine ? window.gamificationEngine.streakCount : 0;
    const overall = window.gamificationEngine ? window.gamificationEngine.getOverallLevel() : 2;

    const statDone = document.getElementById('stat-today-done');
    const statXP = document.getElementById('stat-total-xp');
    const topStreak = document.getElementById('top-streak-count');
    const sidebarLvl = document.getElementById('sidebar-player-level');
    const overallXpFill = document.getElementById('player-xp-fill');

    if (statDone) statDone.textContent = doneToday;
    if (statXP) statXP.textContent = `${totalXP} XP`;
    if (topStreak) topStreak.textContent = `${streak} Days`;
    if (sidebarLvl) sidebarLvl.textContent = `LVL ${overall}`;

    if (overallXpFill && window.gamificationEngine) {
      const currentLevelBaseXP = overall * (window.gamificationEngine.xpPerLevel * 1.5);
      const nextLevelXP = (overall + 1) * (window.gamificationEngine.xpPerLevel * 1.5);
      const progress = Math.min(((totalXP - currentLevelBaseXP) / (nextLevelXP - currentLevelBaseXP || 100)) * 100, 100);
      overallXpFill.style.width = `${Math.max(progress, 5)}%`;
    }
  }

  startFreshToday() {
    const localToday = this.getTodayDateStr();

    // 1. Reset tasks and timeblocks
    this.tasks = [];
    this.timeBlocks = [];

    // 2. Configure 10 user habits
    const default10 = [
      'Wake Up at 4.00 am ⏰',
      'Making the bed 🛏️',
      'Gym 💪',
      'Cold shower 🚿',
      'Stretching 🧘‍♂️',
      'Day Planning(Today) 📝',
      'reading book 📖',
      'Social media detox 🌿',
      'Drinking a healthy drink 🍵',
      'Day Planning(Tomorrow) 📋'
    ];
    localStorage.setItem('userCustomHabits', JSON.stringify(default10));

    // 3. Reset 31-day Matrix checked data
    localStorage.setItem('proTrackerData', JSON.stringify({}));

    // 4. Reset gamification levels to clean level 1 (0 XP)
    if (window.gamificationEngine) {
      window.gamificationEngine.categories = {
        mental: { level: 1, xp: 0 },
        learning: { level: 1, xp: 0 },
        physical: { level: 1, xp: 0 },
        health: { level: 1, xp: 0 },
        work: { level: 1, xp: 0 }
      };
      window.gamificationEngine.streakCount = 0;
      window.gamificationEngine.save();
    }

    // 5. Reset Planner, Time-blocks and Kickoff Date for tomorrow
    localStorage.removeItem('tm_daily_routine_planner');
    localStorage.removeItem('tm_daily_schedule_night_plan');
    localStorage.removeItem('tm_last_kickoff_date');
    try {
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && (k.startsWith('tm_morning_schedule_') || k.startsWith('tm_night_plan_') || k.startsWith('tm_day_notes'))) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach(k => localStorage.removeItem(k));
    } catch(e) {}

    // 6. Save clean app state
    this.save();

    // 7. Refresh all modules in real-time
    if (window.calendarManager) window.calendarManager.init(this.tasks);
    if (window.habitTrackerMatrix) window.habitTrackerMatrix.init();
    if (window.hologramManager) {
      window.hologramManager.syncWithGamificationAndHabits();
      window.hologramManager.render();
    }
    if (window.dailyPlannerManager) window.dailyPlannerManager.init();
    if (window.analyticsManager) window.analyticsManager.init();
    try { this.renderDayTasksList(localToday); } catch(e) { console.error(e); }
    this.renderTimeBlocks();
    this.renderTodayUnscheduledTasks();
    this.updateStats();

    if (window.soundManager) window.soundManager.playLevelUp();
    if (typeof confetti === 'function') {
      confetti({ particleCount: 50, spread: 70, origin: { y: 0.6 } });
    }
    if (window.gamificationEngine) {
      window.gamificationEngine.showToast('🚀 System 100% Fresh & Ready for Tomorrow!', 'gold');
    }
  }
}

window.appState = new AppState();
document.addEventListener('DOMContentLoaded', () => {
  window.appState.init();
});
