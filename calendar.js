/**
 * Interactive Drag & Drop Box-Grid Calendar & Day Task Planner
 * Enhanced with Future Date Planning, Custom Day Highlight Colors,
 * Day Notes/Tags, and Custom Task Colors!
 */

class CalendarManager {
  constructor() {
    this.currentDate = new Date();
    this.viewMode = 'month'; // 'month' or 'day'
    this.activeFilter = 'all';
    this.tasks = [];
    this.draggedTaskId = null;
    this.dayNotes = {}; // dateStr -> { note, color, tag }
  }

  init(tasks = []) {
    this.tasks = tasks;
    this.loadDayNotes();
    this.bindEvents();
    this.render();
  }

  loadDayNotes() {
    const saved = localStorage.getItem('tm_day_notes');
    if (saved) {
      try {
        this.dayNotes = JSON.parse(saved);
      } catch (e) {
        this.dayNotes = {};
      }
    }
  }

  saveDayNotes() {
    localStorage.setItem('tm_day_notes', JSON.stringify(this.dayNotes));
  }

  setDayNote(dateStr, note, color = '#6366f1', tag = '') {
    if (!note && !tag) {
      delete this.dayNotes[dateStr];
    } else {
      this.dayNotes[dateStr] = { note, color, tag };
    }
    this.saveDayNotes();
    this.render();
  }

  getDayNote(dateStr) {
    return this.dayNotes[dateStr] || null;
  }

  setTasks(tasks) {
    this.tasks = tasks;
    this.render();
  }

  bindEvents() {
    // Nav buttons
    const prevBtn = document.getElementById('cal-prev-btn');
    const nextBtn = document.getElementById('cal-next-btn');
    const todayBtn = document.getElementById('cal-today-btn');

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        this.currentDate.setMonth(this.currentDate.getMonth() - 1);
        this.render();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        this.currentDate.setMonth(this.currentDate.getMonth() + 1);
        this.render();
      });
    }

    if (todayBtn) {
      todayBtn.addEventListener('click', () => {
        this.currentDate = new Date();
        this.render();
      });
    }

    // Category Filter Pills
    document.querySelectorAll('.filter-category-item').forEach(item => {
      item.addEventListener('click', () => {
        document.querySelectorAll('.filter-category-item').forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        this.activeFilter = item.dataset.category;
        this.render();
      });
    });
  }

  render() {
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const titleEl = document.getElementById('cal-month-year-title');
    if (titleEl) {
      titleEl.textContent = `${monthNames[this.currentDate.getMonth()]} ${this.currentDate.getFullYear()}`;
    }

    this.renderMonthGrid();
  }

  renderMonthGrid() {
    const daysGrid = document.getElementById('cal-days-grid');
    if (!daysGrid) return;
    daysGrid.innerHTML = '';

    const year = this.currentDate.getFullYear();
    const month = this.currentDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    const todayStr = new Date().toISOString().split('T')[0];

    // Previous month filler days
    for (let i = firstDay - 1; i >= 0; i--) {
      const d = daysInPrevMonth - i;
      const prevMonthDate = new Date(year, month - 1, d);
      const dateStr = this.formatDate(prevMonthDate);
      const cell = this.createDayCell(d, dateStr, true, false);
      daysGrid.appendChild(cell);
    }

    // Current month days
    for (let d = 1; d <= daysInMonth; d++) {
      const dateObj = new Date(year, month, d);
      const dateStr = this.formatDate(dateObj);
      const isToday = dateStr === todayStr;
      const cell = this.createDayCell(d, dateStr, false, isToday);
      daysGrid.appendChild(cell);
    }

    // Next month filler days to complete grid
    const totalRendered = firstDay + daysInMonth;
    const nextDaysNeeded = (totalRendered <= 35 ? 35 : 42) - totalRendered;
    for (let d = 1; d <= nextDaysNeeded; d++) {
      const nextMonthDate = new Date(year, month + 1, d);
      const dateStr = this.formatDate(nextMonthDate);
      const cell = this.createDayCell(d, dateStr, true, false);
      daysGrid.appendChild(cell);
    }
  }

  formatDate(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  createDayCell(dayNumber, dateStr, isOtherMonth, isToday) {
    const cell = document.createElement('div');
    cell.className = `calendar-day-cell ${isOtherMonth ? 'other-month' : ''} ${isToday ? 'today' : ''}`;
    cell.dataset.date = dateStr;

    // Check if there is a day highlight note/color
    const dayNote = this.getDayNote(dateStr);
    if (dayNote && dayNote.color) {
      cell.style.setProperty('--day-accent-color', dayNote.color);
      cell.classList.add('has-day-highlight');
      cell.style.borderTop = `3px solid ${dayNote.color}`;
      cell.style.backgroundColor = `${dayNote.color}0a`;
    }

    // Filter tasks for this date
    const allDayTasks = this.tasks.filter(t => {
      const matchDate = t.date === dateStr;
      const matchFilter = this.activeFilter === 'all' || t.category === this.activeFilter;
      return matchDate && matchFilter;
    });

    // Only show user-created calendar tasks on day cells (NOT routine/planner tasks)
    // Routine/planner tasks are visible when clicking the day cell to open the modal
    const isRoutineTask = (t) => t.source === 'routine' || (t.id && (t.id.startsWith('np_') || t.id.startsWith('m_') || t.id.startsWith('t_m') || t.id.startsWith('t_tm')));
    const calendarOnlyTasks = allDayTasks.filter(t => !isRoutineTask(t));

    const doneCount = calendarOnlyTasks.filter(t => t.completed).length;

    // Header
    const topRow = document.createElement('div');
    topRow.className = 'day-cell-top';
    topRow.innerHTML = `
      <div style="display: flex; align-items: center; gap: 0.35rem; flex-wrap: wrap;">
        <span class="day-number">${dayNumber}</span>
        ${calendarOnlyTasks.length > 0 ? `<span class="day-task-count-badge ${doneCount === calendarOnlyTasks.length ? 'all-done' : ''}">${doneCount}/${calendarOnlyTasks.length}</span>` : ''}
        ${dayNote && dayNote.tag ? `<span class="day-tag-badge" style="background: ${dayNote.color || '#6366f1'}25; color: ${dayNote.color || '#6366f1'}; border: 1px solid ${dayNote.color || '#6366f1'}50;">${dayNote.tag}</span>` : ''}
      </div>
      <div style="display: flex; gap: 0.2rem; align-items: center;">
        <button class="icon-btn quick-add-cell-btn" title="Add task to this date" style="width: 22px; height: 22px; font-size: 0.75rem;">+</button>
      </div>
    `;
    cell.appendChild(topRow);

    topRow.querySelector('.quick-add-cell-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      window.appState.openNewTaskModal(dateStr);
    });

    // Task badges container
    const taskList = document.createElement('div');
    taskList.className = 'day-cell-task-list';

    // Render only calendar-created tasks on day cells
    calendarOnlyTasks.forEach(task => {
      const taskBadge = document.createElement('div');
      taskBadge.className = `day-task-badge ${task.completed ? 'completed' : ''}`;
      
      const customColor = task.color || this.getCategoryDefaultColor(task.category);
      taskBadge.style.borderLeft = `3px solid ${customColor}`;
      taskBadge.style.background = `${customColor}14`;

      taskBadge.innerHTML = `
        <span class="badge-title" style="color: var(--text-primary); font-weight: 600;">${task.title}</span>
      `;
      taskList.appendChild(taskBadge);
    });

    cell.appendChild(taskList);

    // Clicking ANY day cell opens the dedicated Day Task Manager Screen / Modal
    cell.addEventListener('click', () => {
      if (window.appState && window.appState.openDayTasksModal) {
        window.appState.openDayTasksModal(dateStr);
      }
    });

    // Setup Drag & Drop Handlers for Month Cell
    this.setupDropZone(cell, dateStr);

    return cell;
  }

  getCategoryDefaultColor(category) {
    const colors = {
      work: '#38bdf8',
      learning: '#818cf8',
      mental: '#c084fc',
      physical: '#fb923c',
      health: '#34d399',
      urgent: '#f43f5e'
    };
    return colors[category] || '#6366f1';
  }

  createTaskCard(task) {
    const card = document.createElement('div');
    card.className = `cal-task-card ${task.completed ? 'completed' : ''}`;
    card.dataset.id = task.id;
    card.dataset.category = task.category;
    card.draggable = true;

    const customColor = task.color || this.getCategoryDefaultColor(task.category);
    card.style.borderLeft = `4px solid ${customColor}`;

    card.innerHTML = `
      <div style="display: flex; align-items: center; gap: 6px; overflow: hidden; flex-grow: 1;">
        <span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-weight: 600; font-size: 0.82rem;">${task.title}</span>
      </div>
      <div style="display: flex; align-items: center; gap: 0.4rem; flex-shrink: 0;">
        <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} style="cursor: pointer; accent-color: var(--accent-success);">
      </div>
    `;

    // Checkbox toggle
    const checkbox = card.querySelector('.task-checkbox');
    checkbox.addEventListener('click', (e) => {
      e.stopPropagation();
      window.appState.toggleTaskCompleted(task.id);
    });


    // Drag start / end
    card.addEventListener('dragstart', (e) => {
      this.draggedTaskId = task.id;
      e.dataTransfer.setData('text/plain', task.id);
      card.style.opacity = '0.4';
    });

    card.addEventListener('dragend', () => {
      card.style.opacity = '1';
      document.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over'));
    });

    // Clicking card opens day task view
    card.addEventListener('click', () => {
      if (window.appState && window.appState.openDayTasksModal) {
        window.appState.openDayTasksModal(task.date);
      }
    });

    return card;
  }

  setupDropZone(element, targetDate, targetTime = null) {
    element.addEventListener('dragover', (e) => {
      e.preventDefault();
      element.classList.add('drag-over');
    });

    element.addEventListener('dragleave', () => {
      element.classList.remove('drag-over');
    });

    element.addEventListener('drop', (e) => {
      e.preventDefault();
      element.classList.remove('drag-over');
      const taskId = e.dataTransfer.getData('text/plain') || this.draggedTaskId;
      if (taskId) {
        window.appState.moveTask(taskId, targetDate, targetTime);
      }
    });
  }
}

window.calendarManager = new CalendarManager();
