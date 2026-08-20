/**
 * TM Nexus - Daily Routine Planner (Night-Before & Morning Time Scheduler)
 * 
 * Mode 1: 🌙 Night-Before Planner (නින්දට පෙර හෙට සැලැස්ම)
 *   - Set tomorrow's primary focus, wake-up goal, bedtime reflection.
 *   - Plan priority tasks for tomorrow with colors, categories, and estimated duration.
 *   - Lock plan for restful sleep.
 * 
 * Mode 2: 🌅 Morning Time Scheduler (උදෑසන අවදි වූ පසු කාලසටහන සකස් කිරීම)
 *   - Review planned tasks and assign exact time blocks (05:00 AM - 10:00 PM).
 *   - Visual day timeline & 1-click timer launching.
 *   - Auto-syncs with Calendar & Time-Blocking Focus Engine.
 */

class DailyPlannerManager {
  constructor() {
    this.activeMode = 'night'; // 'night' or 'morning'
    this.planDate = this.getTomorrowDateStr();
    this.todayDate = this.getTodayDateStr();
    this.selectedScheduleDate = this.todayDate;

    // Data model for daily routine plans
    this.nightPlan = {
      targetDate: this.planDate,
      mainFocus: '',
      wakeUpTime: '05:00 AM',
      bedtimeNote: '',
      tasks: [],
      isLocked: false
    };

    this.morningSchedule = {
      date: this.todayDate,
      timeSlots: []
    };
  }

  getTodayDateStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  getTomorrowDateStr() {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  init() {
    this.loadData();
    this.bindEvents();
    this.render();
  }

  loadData() {
    this.todayDate = this.getTodayDateStr();
    this.planDate = this.getTomorrowDateStr();
    if (!this.selectedScheduleDate) this.selectedScheduleDate = this.todayDate;

    const savedNight = localStorage.getItem('tm_night_plan_' + this.planDate);
    if (savedNight) {
      try {
        this.nightPlan = JSON.parse(savedNight);
      } catch (e) {
        console.error(e);
      }
    } else {
      this.nightPlan = {
        targetDate: this.planDate,
        tasks: [],
        isLocked: false
      };
    }

    this.loadMorningScheduleForDate(this.selectedScheduleDate);
  }

  loadMorningScheduleForDate(targetDate) {
    const dateStr = targetDate || this.todayDate;
    this.selectedScheduleDate = dateStr;

    const savedMorning = localStorage.getItem('tm_morning_schedule_' + dateStr);
    if (savedMorning) {
      try {
        this.morningSchedule = JSON.parse(savedMorning);
        this.morningSchedule.date = dateStr;
        return;
      } catch (e) {
        console.error(e);
      }
    }

    // Check if night plan was made for dateStr
    const nightPlanForDate = localStorage.getItem('tm_night_plan_' + dateStr);
    if (nightPlanForDate) {
      try {
        const parsed = JSON.parse(nightPlanForDate);
        this.morningSchedule = {
          date: dateStr,
          timeSlots: parsed.tasks || []
        };
        return;
      } catch (e) {
        console.error(e);
      }
    }

    // Fallback to appState tasks for dateStr
    const dateTasks = window.appState ? window.appState.tasks.filter(t => t.date === dateStr) : [];
    this.morningSchedule = {
      date: dateStr,
      timeSlots: dateTasks.map(t => ({
        id: t.id,
        title: t.title,
        category: t.category || 'work',
        duration: t.durationMinutes || 60,
        priority: 'high',
        color: t.color || '#6366f1',
        time: t.time || '',
        timeRange: t.time || '',
        completed: t.completed || false
      }))
    };
  }

  saveNightPlan() {
    localStorage.setItem('tm_night_plan_' + this.planDate, JSON.stringify(this.nightPlan));
  }

  saveMorningSchedule() {
    const targetDate = this.selectedScheduleDate || (this.morningSchedule && this.morningSchedule.date) || this.todayDate;
    localStorage.setItem('tm_morning_schedule_' + targetDate, JSON.stringify(this.morningSchedule));
  }

  setScheduleDate(modeOrDate) {
    if (modeOrDate === 'today') {
      this.selectedScheduleDate = this.todayDate;
    } else if (modeOrDate === 'tomorrow') {
      this.selectedScheduleDate = this.planDate;
    } else if (modeOrDate) {
      this.selectedScheduleDate = modeOrDate;
    }
    this.loadMorningScheduleForDate(this.selectedScheduleDate);
    this.render();
  }

  bindEvents() {
    // Mode Switcher Buttons (Night vs Morning)
    const nightBtn = document.getElementById('planner-tab-night');
    const morningBtn = document.getElementById('planner-tab-morning');

    if (nightBtn) {
      nightBtn.addEventListener('click', () => {
        this.activeMode = 'night';
        nightBtn.classList.add('active');
        if (morningBtn) morningBtn.classList.remove('active');
        this.render();
      });
    }

    if (morningBtn) {
      morningBtn.addEventListener('click', () => {
        this.activeMode = 'morning';
        morningBtn.classList.add('active');
        if (nightBtn) nightBtn.classList.remove('active');
        this.render();
      });
    }

    // Night inputs
    const focusInput = document.getElementById('night-main-focus');
    if (focusInput) {
      focusInput.addEventListener('input', (e) => {
        this.nightPlan.mainFocus = e.target.value;
        this.saveNightPlan();
      });
    }

    const wakeSelect = document.getElementById('night-wake-time');
    if (wakeSelect) {
      wakeSelect.addEventListener('change', (e) => {
        this.nightPlan.wakeUpTime = e.target.value;
        this.saveNightPlan();
      });
    }

    const noteInput = document.getElementById('night-bedtime-note');
    if (noteInput) {
      noteInput.addEventListener('input', (e) => {
        this.nightPlan.bedtimeNote = e.target.value;
        this.saveNightPlan();
      });
    }

    // Quick add task form in Night planner
    const nightTaskForm = document.getElementById('night-add-task-form');
    if (nightTaskForm) {
      nightTaskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const titleInput = document.getElementById('night-new-task-title');
        const catInput = document.getElementById('night-new-task-cat');
        const prioInput = document.getElementById('night-new-task-prio');
        const colorInput = document.getElementById('night-new-task-color');

        if (titleInput && titleInput.value.trim()) {
          const rawTitle = titleInput.value.trim();
          const detectedCat = window.gamificationEngine ? window.gamificationEngine.detectCategory(rawTitle) : 'work';
          const cat = (catInput && catInput.value && catInput.value !== 'work') ? catInput.value : detectedCat;
          this.addNightTask({
            id: 'np_' + Date.now(),
            title: rawTitle,
            category: cat,
            duration: 60,
            priority: prioInput ? prioInput.value : 'high',
            color: colorInput ? colorInput.value : '#6366f1',
            time: 'Unscheduled',
            completed: false
          });
          titleInput.value = '';
        }
      });
    }

    // Morning Time Frame Form (24 Hours)
    const morningForm = document.getElementById('morning-time-frame-form');
    if (morningForm) {
      morningForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const titleInput = document.getElementById('morning-tf-title');
        const startInput = document.getElementById('morning-tf-start');
        const endInput = document.getElementById('morning-tf-end');
        const colorInput = document.getElementById('morning-tf-color');

        const title = titleInput ? titleInput.value.trim() : '';
        const startTime = startInput ? startInput.value : '04:30';
        const endTime = endInput ? endInput.value : '06:30';
        const color = colorInput ? colorInput.value : '#38bdf8';

        if (title) {
          this.addTimeFrameTask(title, startTime, endTime, color);
          if (titleInput) titleInput.value = '';
        }
      });
    }
  }

  render() {
    const isSi = window.appState ? window.appState.language === 'si' : false;
    this.renderNightView(isSi);
    this.renderMorningView(isSi);
  }

  renderNightView(isSi) {
    const dateLabel = document.getElementById('night-plan-date-label');
    if (dateLabel) {
      const d = new Date(this.planDate + 'T00:00:00');
      dateLabel.textContent = d.toLocaleDateString(isSi ? 'si-LK' : 'en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    }

    const focusInput = document.getElementById('night-main-focus');
    if (focusInput && focusInput.value !== this.nightPlan.mainFocus) {
      focusInput.value = this.nightPlan.mainFocus || '';
    }

    const wakeSelect = document.getElementById('night-wake-time');
    if (wakeSelect) {
      wakeSelect.value = this.nightPlan.wakeUpTime || '05:00 AM';
    }

    const noteInput = document.getElementById('night-bedtime-note');
    if (noteInput && noteInput.value !== this.nightPlan.bedtimeNote) {
      noteInput.value = this.nightPlan.bedtimeNote || '';
    }

    // Render tomorrow task items
    const taskListContainer = document.getElementById('night-tasks-list');
    if (!taskListContainer) return;
    taskListContainer.innerHTML = '';

    if (this.nightPlan.tasks.length === 0) {
      taskListContainer.innerHTML = `
        <div style="text-align: center; padding: 2rem; color: var(--text-secondary);">
          <div style="font-size: 2rem; margin-bottom: 0.5rem;">📋</div>
          <p>${isSi ? 'හෙට දවසේ කිරීමට ඇති දේවල් පහතින් එක් කරන්න.' : 'No tasks planned for tomorrow yet. Add your priorities below!'}</p>
        </div>
      `;
    } else {
      this.nightPlan.tasks.forEach((t, idx) => {
        const item = document.createElement('div');
        item.className = 'planner-task-item';
        item.style.borderLeft = `4px solid ${t.color || '#6366f1'}`;
        
        const priorityBadge = t.priority === 'high' 
          ? `<span class="priority-pill high">${isSi ? 'ඉහළ ප්‍රමුඛතාව' : 'High Priority'}</span>` 
          : t.priority === 'medium'
          ? `<span class="priority-pill medium">${isSi ? 'සාමාන්‍ය' : 'Medium'}</span>`
          : `<span class="priority-pill low">${isSi ? 'සුළු' : 'Normal'}</span>`;

        item.innerHTML = `
          <div style="display: flex; align-items: center; gap: 0.75rem; flex-grow: 1;">
            <span style="font-size: 1.2rem;">${t.category === 'physical' ? '⚡' : t.category === 'mental' ? '🧠' : t.category === 'learning' ? '📚' : t.category === 'health' ? '🥗' : '💼'}</span>
            <div>
              <div style="font-weight: 700; font-size: 0.95rem; color: var(--text-primary);">${t.title}</div>
              <div style="font-size: 0.76rem; color: var(--text-muted); display: flex; gap: 0.75rem; margin-top: 0.25rem;">
                <span>⏱️ ${t.duration || 60} mins</span>
                <span>⏰ ${t.time || 'Unscheduled'}</span>
                ${priorityBadge}
              </div>
            </div>
          </div>
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            <button class="icon-btn" onclick="window.dailyPlannerManager.deleteNightTask(${idx})" title="Delete" style="width: 28px; height: 28px; color: var(--accent-danger); font-size: 0.8rem;">✕</button>
          </div>
        `;
        taskListContainer.appendChild(item);
      });
    }
  }

  formatTime24to12(timeStr) {
    if (!timeStr) return '';
    if (timeStr.includes('AM') || timeStr.includes('PM')) return timeStr;
    const parts = timeStr.split(':');
    if (parts.length < 2) return timeStr;
    let h = parseInt(parts[0], 10);
    const m = parts[1];
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12;
    h = h ? h : 12;
    const hStr = h < 10 ? '0' + h : String(h);
    return `${hStr}:${m} ${ampm}`;
  }

  calculateMinutesBetween(start, end) {
    if (!start || !end) return 60;
    const [h1, m1] = start.split(':').map(Number);
    const [h2, m2] = end.split(':').map(Number);
    let diff = (h2 * 60 + m2) - (h1 * 60 + m1);
    if (diff < 0) diff += 24 * 60;
    return diff || 60;
  }

  renderMorningView(isSi) {
    const activeDate = this.selectedScheduleDate || this.todayDate;
    const todayLabel = document.getElementById('morning-plan-date-label');
    if (todayLabel) {
      const d = new Date(activeDate + 'T00:00:00');
      todayLabel.textContent = d.toLocaleDateString(isSi ? 'si-LK' : 'en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    }

    // Date picker value
    const datePicker = document.getElementById('morning-schedule-date-picker');
    if (datePicker) datePicker.value = activeDate;

    // Populate Datalist for fast task/subject selection ONLY for activeDate
    const datalist = document.getElementById('morning-planned-tasks-list');
    if (datalist) {
      datalist.innerHTML = '';
      const allOptions = new Set();

      // 1. From appState tasks strictly for activeDate
      if (window.appState && window.appState.tasks) {
        window.appState.tasks
          .filter(t => t.date === activeDate)
          .forEach(t => allOptions.add(t.title));
      }

      // 2. From night plan IF activeDate === this.planDate (tomorrow)
      if (activeDate === this.planDate && this.nightPlan && this.nightPlan.tasks) {
        this.nightPlan.tasks.forEach(t => allOptions.add(t.title));
      }

      // 3. From night plan saved for this activeDate (e.g. yesterday's plan for today)
      if (activeDate === this.todayDate) {
        const savedNightForToday = localStorage.getItem('tm_night_plan_' + this.todayDate);
        if (savedNightForToday) {
          try {
            const parsed = JSON.parse(savedNightForToday);
            if (parsed && parsed.tasks) parsed.tasks.forEach(t => allOptions.add(t.title));
          } catch (e) {}
        }
      }

      allOptions.forEach(title => {
        const opt = document.createElement('option');
        opt.value = title;
        datalist.appendChild(opt);
      });
    }

    const container = document.getElementById('morning-timeline-container');
    if (!container) return;
    container.innerHTML = '';

    // 24 Hours array (00:00 to 23:00)
    const hours24 = [
      { h: 0, raw: '00:00', label: '12:00 AM (00:00)' },
      { h: 1, raw: '01:00', label: '01:00 AM (01:00)' },
      { h: 2, raw: '02:00', label: '02:00 AM (02:00)' },
      { h: 3, raw: '03:00', label: '03:00 AM (03:00)' },
      { h: 4, raw: '04:00', label: '04:00 AM (04:00)' },
      { h: 5, raw: '05:00', label: '05:00 AM (05:00)' },
      { h: 6, raw: '06:00', label: '06:00 AM (06:00)' },
      { h: 7, raw: '07:00', label: '07:00 AM (07:00)' },
      { h: 8, raw: '08:00', label: '08:00 AM (08:00)' },
      { h: 9, raw: '09:00', label: '09:00 AM (09:00)' },
      { h: 10, raw: '10:00', label: '10:00 AM (10:00)' },
      { h: 11, raw: '11:00', label: '11:00 AM (11:00)' },
      { h: 12, raw: '12:00', label: '12:00 PM (12:00)' },
      { h: 13, raw: '13:00', label: '01:00 PM (13:00)' },
      { h: 14, raw: '14:00', label: '02:00 PM (14:00)' },
      { h: 15, raw: '15:00', label: '03:00 PM (15:00)' },
      { h: 16, raw: '16:00', label: '04:00 PM (16:00)' },
      { h: 17, raw: '17:00', label: '05:00 PM (17:00)' },
      { h: 18, raw: '18:00', label: '06:00 PM (18:00)' },
      { h: 19, raw: '19:00', label: '07:00 PM (19:00)' },
      { h: 20, raw: '20:00', label: '08:00 PM (20:00)' },
      { h: 21, raw: '21:00', label: '09:00 PM (21:00)' },
      { h: 22, raw: '22:00', label: '10:00 PM (22:00)' },
      { h: 23, raw: '23:00', label: '11:00 PM (23:00)' }
    ];

    hours24.forEach(hourObj => {
      const slotRow = document.createElement('div');
      slotRow.className = 'morning-time-row';

      // Find tasks matching this hour
      const matchingTasks = this.morningSchedule.timeSlots.filter(t => {
        if (t.startTime) {
          const startHour = parseInt(t.startTime.split(':')[0], 10);
          return startHour === hourObj.h;
        }
        if (t.time) {
          const cleanTime = t.time.toLowerCase();
          const hour12Str = hourObj.label.toLowerCase().split(' ')[0]; // e.g. 04:00
          return cleanTime.includes(hour12Str) || cleanTime.includes(hourObj.raw);
        }
        return false;
      });

      const slotContentWrapper = document.createElement('div');
      slotContentWrapper.className = 'morning-slot-content';

      if (matchingTasks.length > 0) {
        matchingTasks.forEach(task => {
          const block = document.createElement('div');
          block.className = 'morning-scheduled-block';
          block.style.borderLeft = `4px solid ${task.color || '#38bdf8'}`;

          const displayTimeRange = task.timeRange || task.time || `${hourObj.raw} - ${hourObj.h + 1}:00`;

          block.innerHTML = `
            <div style="display: flex; align-items: center; gap: 0.75rem; flex-grow: 1; min-width: 0;">
              <input type="checkbox" class="task-check" ${task.completed ? 'checked' : ''} onchange="window.dailyPlannerManager.toggleMorningTask('${task.id}')" style="cursor: pointer; width: 18px; height: 18px; accent-color: var(--accent-success); flex-shrink: 0;">
              <div style="min-width: 0;">
                <div style="font-weight: 700; font-size: 0.93rem; ${task.completed ? 'text-decoration: line-through; opacity: 0.6;' : ''}">${task.title}</div>
                <div style="font-size: 0.76rem; color: #38bdf8; font-weight: 600; margin-top: 0.2rem; white-space: nowrap;">⏰ ${displayTimeRange}</div>
              </div>
            </div>
            <div style="display: flex; align-items: center; gap: 0.4rem; flex-shrink: 0;">
              <button class="action-btn" onclick="window.dailyPlannerManager.launchTimerForSlot('${task.id}')" style="padding: 0.22rem 0.6rem; font-size: 0.73rem; background: rgba(99, 102, 241, 0.2); color: #a5b4fc;">
                ⏱️ Focus
              </button>
              <button class="icon-btn" onclick="window.dailyPlannerManager.removeTaskFromSchedule('${task.id}')" title="Delete" style="width: 26px; height: 26px; font-size: 0.75rem; color: var(--accent-danger);">✕</button>
            </div>
          `;
          slotContentWrapper.appendChild(block);
        });
      } else {
        const nextHour = (hourObj.h + 1) % 24;
        const nextRaw = (nextHour < 10 ? '0' + nextHour : String(nextHour)) + ':00';
        const emptySlot = document.createElement('div');
        emptySlot.className = 'morning-empty-slot';
        emptySlot.innerHTML = `<span>+ ${isSi ? hourObj.label + ' සඳහා Time Frame එකක් එක් කරන්න' : 'Set time frame (' + hourObj.raw + ' - ' + nextRaw + ')'}</span>`;
        emptySlot.onclick = () => this.quickSetHour(hourObj.raw, nextRaw);
        slotContentWrapper.appendChild(emptySlot);
      }

      slotRow.innerHTML = `<div class="morning-hour-label">${hourObj.label}</div>`;
      slotRow.appendChild(slotContentWrapper);
      container.appendChild(slotRow);
    });

    this.renderUnscheduledTasks(isSi);
  }

  renderUnscheduledTasks(isSi) {
    const unContainer = document.getElementById('morning-unscheduled-list');
    const boxContainer = document.getElementById('morning-unscheduled-box');
    if (!unContainer) return;
    unContainer.innerHTML = '';

    const activeDate = this.selectedScheduleDate || this.todayDate;

    // Tasks that already have a scheduled time in this morningSchedule
    const scheduledTitles = new Set(
      this.morningSchedule.timeSlots
        .filter(t => t.startTime || (t.time && t.time !== 'Unscheduled'))
        .map(t => t.title.toLowerCase().trim())
    );
    
    // Check tasks planned for activeDate ONLY
    const unassignedTasks = [];
    const seenTitles = new Set();

    const addCandidate = (t) => {
      if (!t || !t.title || !t.title.trim()) return;
      const lower = t.title.toLowerCase().trim();
      if (seenTitles.has(lower) || scheduledTitles.has(lower)) return;
      seenTitles.add(lower);
      unassignedTasks.push(t);
    };

    // 1. From appState tasks for activeDate
    if (window.appState && window.appState.tasks) {
      window.appState.tasks
        .filter(t => t.date === activeDate && (!t.time || t.time === 'Unscheduled'))
        .forEach(t => addCandidate(t));
    }

    // 2. If activeDate is tomorrow, check this.nightPlan
    if (activeDate === this.planDate && this.nightPlan && this.nightPlan.tasks) {
      this.nightPlan.tasks.forEach(t => addCandidate(t));
    }

    // 3. If activeDate is today, check yesterday's night plan for today
    if (activeDate === this.todayDate) {
      const savedNightForToday = localStorage.getItem('tm_night_plan_' + this.todayDate);
      if (savedNightForToday) {
        try {
          const parsed = JSON.parse(savedNightForToday);
          if (parsed && parsed.tasks) parsed.tasks.forEach(t => addCandidate(t));
        } catch (e) {}
      }
    }

    if (unassignedTasks.length === 0) {
      if (boxContainer) boxContainer.style.display = 'none';
      return;
    }

    if (boxContainer) boxContainer.style.display = 'block';
    unassignedTasks.forEach(t => {
      const chip = document.createElement('div');
      chip.className = 'unscheduled-task-chip';
      chip.style.borderLeft = `3px solid ${t.color || '#38bdf8'}`;
      chip.style.cursor = 'pointer';
      chip.title = 'Click to schedule this task';
      chip.innerHTML = `
        <span>📌 ${t.title}</span>
        <span style="font-size: 0.72rem; color: #a5b4fc; margin-left: 0.25rem;">+ Set Time</span>
      `;
      chip.onclick = () => this.selectTaskForTimeFrame(t.title, t.color);
      unContainer.appendChild(chip);
    });
  }

  selectTaskForTimeFrame(title, defaultColor) {
    const titleInput = document.getElementById('morning-tf-title');
    const colorInput = document.getElementById('morning-tf-color');
    const startInput = document.getElementById('morning-tf-start');

    if (titleInput) titleInput.value = title;
    if (colorInput && defaultColor) colorInput.value = defaultColor;
    if (startInput) {
      startInput.focus();
    }
    const form = document.getElementById('morning-time-frame-form');
    if (form) {
      form.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  quickSetHour(startRaw, endRaw) {
    const startInput = document.getElementById('morning-tf-start');
    const endInput = document.getElementById('morning-tf-end');
    const titleInput = document.getElementById('morning-tf-title');

    if (startInput) startInput.value = startRaw;
    if (endInput) endInput.value = endRaw;
    if (titleInput) {
      titleInput.focus();
      titleInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  addTimeFrameTask(title, startTime, endTime, color) {
    const isSi = window.appState ? window.appState.language === 'si' : false;
    const startFormatted = this.formatTime24to12(startTime);
    const endFormatted = this.formatTime24to12(endTime);
    const timeRange = `${startFormatted} - ${endFormatted}`;
    const duration = this.calculateMinutesBetween(startTime, endTime);
    const activeDate = this.selectedScheduleDate || this.todayDate;

    const existingIdx = this.morningSchedule.timeSlots.findIndex(t => t.title.toLowerCase() === title.toLowerCase());

    const detectedCategory = window.gamificationEngine ? window.gamificationEngine.detectCategory(title) : 'work';

    const taskObj = {
      id: existingIdx >= 0 ? this.morningSchedule.timeSlots[existingIdx].id : 'm_' + Date.now(),
      title: title,
      category: detectedCategory,
      duration: duration,
      priority: 'high',
      color: color || '#38bdf8',
      time: timeRange,
      timeRange: timeRange,
      startTime: startTime,
      endTime: endTime,
      completed: false,
      source: 'routine'
    };

    if (existingIdx >= 0) {
      this.morningSchedule.timeSlots[existingIdx] = taskObj;
    } else {
      this.morningSchedule.timeSlots.push(taskObj);
    }
    this.saveMorningSchedule();

    // Sync to AppState for activeDate
    if (window.appState) {
      const appTaskIdx = window.appState.tasks.findIndex(t => t.id === taskObj.id || (t.title.toLowerCase() === title.toLowerCase() && t.date === activeDate));
      const appTask = {
        id: taskObj.id,
        title: taskObj.title,
        category: detectedCategory,
        date: activeDate,
        time: timeRange,
        completed: false,
        durationMinutes: duration,
        color: color || '#38bdf8',
        xp: 40,
        source: 'routine'
      };

      if (appTaskIdx >= 0) {
        window.appState.tasks[appTaskIdx] = appTask;
      } else {
        window.appState.tasks.push(appTask);
      }
      window.appState.save();
      if (window.calendarManager) window.calendarManager.setTasks(window.appState.tasks);
      if (window.appState.selectedDayDate === activeDate) {
        window.appState.renderDayTasksList(activeDate);
      }
      window.appState.renderTimeBlocks();
      window.appState.renderTodayUnscheduledTasks();
    }

    this.render();
    if (window.gamificationEngine) {
      window.gamificationEngine.showToast(`⏰ Scheduled '${title}' (${timeRange})!`, 'success');
    }
  }

  removeTaskFromSchedule(taskId) {
    const removed = this.morningSchedule.timeSlots.find(t => t.id === taskId);
    this.morningSchedule.timeSlots = this.morningSchedule.timeSlots.filter(t => t.id !== taskId);
    this.saveMorningSchedule();

    if (window.appState && removed) {
      window.appState.tasks = window.appState.tasks.filter(t => t.id !== taskId);
      window.appState.save();
      if (window.calendarManager) window.calendarManager.setTasks(window.appState.tasks);
      if (window.appState.selectedDayDate === this.todayDate) {
        window.appState.renderDayTasksList(this.todayDate);
      }
      window.appState.renderTimeBlocks();
      window.appState.renderTodayUnscheduledTasks();
    }

    this.render();
    if (window.gamificationEngine) {
      window.gamificationEngine.showToast('🗑️ Task removed from schedule', 'info');
    }
  }

  toggleMorningTask(taskId) {
    const task = this.morningSchedule.timeSlots.find(t => t.id === taskId);
    if (task) {
      task.completed = !task.completed;
      this.saveMorningSchedule();

      if (window.appState) {
        window.appState.toggleTaskCompleted(taskId, task.completed);
      }
      this.render();
    }
  }

  launchTimerForSlot(taskId) {
    const task = this.morningSchedule.timeSlots.find(t => t.id === taskId);
    if (task && window.appState) {
      window.appState.launchTimerForTask({
        id: task.id,
        title: task.title,
        category: task.category,
        durationMinutes: task.duration || 60
      });
    }
  }

  addNightTask(taskData) {
    this.nightPlan.tasks.push(taskData);
    this.saveNightPlan();

    // Also sync to global tasks in AppState for tomorrow
    if (window.appState) {
      const existingIdx = window.appState.tasks.findIndex(t => t.id === taskData.id);
      const appTask = {
        id: taskData.id,
        title: taskData.title,
        category: taskData.category || 'work',
        date: this.planDate,
        time: taskData.time || '',
        completed: false,
        durationMinutes: taskData.duration || 60,
        color: taskData.color || '#6366f1',
        xp: 40,
        source: 'routine'
      };
      if (existingIdx >= 0) {
        window.appState.tasks[existingIdx] = appTask;
      } else {
        window.appState.tasks.push(appTask);
      }
      window.appState.save();
      if (window.calendarManager) window.calendarManager.setTasks(window.appState.tasks);
      if (window.appState.selectedDayDate === this.planDate) {
        window.appState.renderDayTasksList(this.planDate);
      }
      window.appState.renderTimeBlocks();
      window.appState.renderTodayUnscheduledTasks();
    }

    this.render();
    if (window.gamificationEngine) {
      window.gamificationEngine.showToast('🌙 Tomorrow task added & synced to Calendar!', 'success');
    }
  }

  deleteNightTask(index) {
    if (index >= 0 && index < this.nightPlan.tasks.length) {
      const removed = this.nightPlan.tasks.splice(index, 1)[0];
      this.saveNightPlan();

      if (window.appState && removed) {
        window.appState.tasks = window.appState.tasks.filter(t => t.id !== removed.id);
        window.appState.save();
        if (window.calendarManager) window.calendarManager.setTasks(window.appState.tasks);
        if (window.appState.selectedDayDate === this.planDate) {
          window.appState.renderDayTasksList(this.planDate);
        }
        window.appState.renderTimeBlocks();
        window.appState.renderTodayUnscheduledTasks();
      }

      this.render();
      if (window.gamificationEngine) {
        window.gamificationEngine.showToast('🗑️ Task removed from tomorrow\'s plan', 'info');
      }
    }
  }

  lockNightPlan() {
    this.nightPlan.isLocked = true;
    this.saveNightPlan();
    if (window.soundManager) window.soundManager.playLevelUp();
    if (window.gamificationEngine) {
      window.gamificationEngine.addXP('mental', 50, 'Tomorrow Planned & Bedtime Ready');
      window.gamificationEngine.showToast('🌟 Plan Locked! Sleep peacefully and wake up ready to conquer!', 'gold');
    }
  }
}

window.dailyPlannerManager = new DailyPlannerManager();
