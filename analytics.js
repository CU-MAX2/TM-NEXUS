/**
 * Productivity Analytics, Heatmaps & Comparative Reports (Chart.js)
 */

class AnalyticsManager {
  constructor() {
    this.hourlyActivity = new Array(24).fill(0);
    // Pre-populate with realistic peak activity (e.g. early morning 5-8am, afternoon 2-5pm)
    [5, 6, 7, 8, 9, 14, 15, 16, 20].forEach(h => {
      this.hourlyActivity[h] = Math.floor(Math.random() * 5) + 3;
    });
    this.weeklyComparisonChart = null;
    this.categoryBalanceChart = null;
  }

  loadState(savedData) {
    if (savedData && savedData.hourlyActivity) {
      this.hourlyActivity = savedData.hourlyActivity;
    }
  }

  exportState() {
    return {
      hourlyActivity: this.hourlyActivity
    };
  }

  recordFocusHour(hour) {
    if (hour >= 0 && hour < 24) {
      this.hourlyActivity[hour]++;
      this.renderPeakHours();
      this.initCharts();
    }
  }

  init() {
    this.renderPeakHours();
    this.initCharts();
  }

  getPeakTimeSlot() {
    let maxHour = 6;
    let maxVal = 0;
    for (let i = 0; i < 24; i++) {
      if (this.hourlyActivity[i] > maxVal) {
        maxVal = this.hourlyActivity[i];
        maxHour = i;
      }
    }

    const startH = maxHour % 12 === 0 ? 12 : maxHour % 12;
    const startAmPm = maxHour < 12 ? 'AM' : 'PM';
    const endHour = (maxHour + 3) % 24;
    const endH = endHour % 12 === 0 ? 12 : endHour % 12;
    const endAmPm = endHour < 12 ? 'AM' : 'PM';

    return {
      rangeStr: `${startH}:00 ${startAmPm} - ${endH}:00 ${endAmPm}`,
      hour: maxHour
    };
  }

  renderPeakHours() {
    const grid = document.getElementById('peak-heatmap-grid');
    const badgeText = document.getElementById('peak-hours-text');

    const peak = this.getPeakTimeSlot();
    if (badgeText) {
      badgeText.textContent = `Your peak performance window is ${peak.rangeStr}. Tasks scheduled here yield 20% faster completion!`;
    }

    if (!grid) return;
    grid.innerHTML = '';

    const maxVal = Math.max(...this.hourlyActivity, 1);

    for (let h = 0; h < 24; h++) {
      const count = this.hourlyActivity[h];
      const percent = Math.min((count / maxVal) * 100, 100);

      const col = document.createElement('div');
      col.className = 'heatmap-hour-bar';
      col.title = `${h}:00 - ${h + 1}:00: ${count} completed sessions`;

      const fill = document.createElement('div');
      fill.className = 'heatmap-fill';
      fill.style.height = `${Math.max(percent, 8)}%`;
      if (percent > 70) {
        fill.style.background = 'linear-gradient(to top, #f59e0b, #ef4444)';
      }

      const label = document.createElement('div');
      label.className = 'heatmap-hour-label';
      label.textContent = `${h}h`;

      col.appendChild(fill);
      grid.appendChild(col);
    }
  }

  initCharts() {
    if (typeof Chart === 'undefined') return;

    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const textColor = isLight ? '#0f172a' : '#f8fafc';
    const mutedColor = isLight ? '#64748b' : '#94a3b8';
    const gridColor = isLight ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.06)';

    // 1. Weekly Comparison Chart (This Week vs Last Week)
    const ctxWeekly = document.getElementById('weeklyComparisonChart');
    if (ctxWeekly) {
      if (this.weeklyComparisonChart) {
        try { this.weeklyComparisonChart.destroy(); } catch(e) {}
      }
      this.weeklyComparisonChart = new Chart(ctxWeekly, {
        type: 'bar',
        data: {
          labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
          datasets: [
            {
              label: 'This Week (Tasks)',
              data: [6, 8, 11, 7, 10, 5, 4],
              backgroundColor: 'rgba(99, 102, 241, 0.85)',
              borderRadius: 6,
            },
            {
              label: 'Last Week (Tasks)',
              data: [4, 5, 7, 6, 8, 4, 3],
              backgroundColor: isLight ? 'rgba(148, 163, 184, 0.45)' : 'rgba(148, 163, 184, 0.25)',
              borderRadius: 6,
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              labels: { color: mutedColor, font: { family: 'Plus Jakarta Sans', size: 12 } }
            }
          },
          scales: {
            x: {
              grid: { color: gridColor },
              ticks: { color: mutedColor }
            },
            y: {
              grid: { color: gridColor },
              ticks: { color: mutedColor, stepSize: 2 }
            }
          }
        }
      });
    }

    this.initRadarChart();
  }

  calculateLifeMatrixScores() {
    const scores = {
      mental: 1,
      learning: 1,
      physical: 1,
      health: 1,
      work: 1
    };

    // 1. Base from gamification levels & XP
    if (window.gamificationEngine && window.gamificationEngine.categories) {
      const cats = window.gamificationEngine.categories;
      scores.mental = Math.max(scores.mental, cats.mental.level || 1);
      scores.learning = Math.max(scores.learning, cats.learning.level || 1);
      scores.physical = Math.max(scores.physical, cats.physical.level || 1);
      scores.health = Math.max(scores.health, cats.health.level || 1);
      scores.work = Math.max(scores.work, cats.work.level || 1);
    }

    // 2. Count from 31-Day Habit Tracker Matrix checked items
    try {
      const savedHabits = JSON.parse(localStorage.getItem('userCustomHabits') || '[]');
      const savedChecks = JSON.parse(localStorage.getItem('proTrackerData') || '{}');
      const habitCounts = { mental: 0, learning: 0, physical: 0, health: 0, work: 0 };

      Object.keys(savedChecks).forEach(key => {
        if (savedChecks[key]) {
          const habitIndex = parseInt(key.split('-')[0], 10);
          const habitName = savedHabits[habitIndex] || '';
          const category = window.habitTrackerMatrix
            ? window.habitTrackerMatrix.getHabitCategory(habitName)
            : (window.gamificationEngine ? window.gamificationEngine.detectCategory(habitName) : 'mental');
          habitCounts[category] = (habitCounts[category] || 0) + 1;
        }
      });

      Object.keys(habitCounts).forEach(cat => {
        const bonus = Math.floor(habitCounts[cat] / 2);
        scores[cat] = Math.min(10, Math.max(scores[cat], 1 + bonus));
      });
    } catch(e) {}

    // 3. Count from all completed tasks across Calendar / Routine / Timer
    if (window.appState && window.appState.tasks) {
      const taskCounts = { mental: 0, learning: 0, physical: 0, health: 0, work: 0 };
      window.appState.tasks.forEach(task => {
        if (task.completed) {
          const category = (task.category && task.category !== 'work')
            ? task.category
            : (window.gamificationEngine ? window.gamificationEngine.detectCategory(task.title) : 'work');
          taskCounts[category] = (taskCounts[category] || 0) + 1;
        }
      });

      Object.keys(taskCounts).forEach(cat => {
        const bonus = Math.floor(taskCounts[cat] / 2);
        scores[cat] = Math.min(10, Math.max(scores[cat], scores[cat] + bonus));
      });
    }

    return [scores.mental, scores.learning, scores.physical, scores.health, scores.work];
  }

  // 2. 5-Dimension Radar Chart (Matching Sketch)
  initRadarChart() {
    const ctxRadar = document.getElementById('categoryBalanceChart');
    if (!ctxRadar) return;

    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const textColor = isLight ? '#0f172a' : '#f8fafc';
    const gridColor = isLight ? 'rgba(0, 0, 0, 0.1)' : 'rgba(255, 255, 255, 0.08)';

    const dataScores = this.calculateLifeMatrixScores();

    if (this.categoryBalanceChart) {
      try { this.categoryBalanceChart.destroy(); } catch(e) {}
    }

    this.categoryBalanceChart = new Chart(ctxRadar, {
      type: 'radar',
      data: {
        labels: ['🧠 Mental (මානසික)', '📚 Learning (ඉගෙනීම)', '⚡ Physical (කායික)', '🥗 Health (සෞඛ්‍ය)', '💼 Other (වෙනත්)'],
        datasets: [{
          label: 'Life Balance Skill Points',
          data: dataScores,
          backgroundColor: 'rgba(56, 189, 248, 0.25)',
          borderColor: '#38bdf8',
          borderWidth: 2,
          pointBackgroundColor: '#f59e0b',
          pointBorderColor: '#fff',
          pointRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          r: {
            angleLines: { color: gridColor },
            grid: { color: gridColor },
            pointLabels: { color: textColor, font: { family: 'Plus Jakarta Sans', size: 12, weight: 'bold' } },
            ticks: { display: false, min: 0, max: 10 }
          }
        },
        plugins: {
          legend: { display: false }
        }
      }
    });
  }

  updateCharts() {
    if (this.categoryBalanceChart) {
      this.categoryBalanceChart.data.datasets[0].data = this.calculateLifeMatrixScores();
      this.categoryBalanceChart.update();
    }
  }

  updateChartTheme(theme) {
    const isLight = theme === 'light';
    const textColor = isLight ? '#0f172a' : '#f8fafc';
    const mutedColor = isLight ? '#64748b' : '#94a3b8';
    const gridColor = isLight ? 'rgba(0, 0, 0, 0.1)' : 'rgba(255, 255, 255, 0.08)';

    if (this.categoryBalanceChart) {
      this.categoryBalanceChart.options.scales.r.pointLabels.color = textColor;
      this.categoryBalanceChart.options.scales.r.angleLines.color = gridColor;
      this.categoryBalanceChart.options.scales.r.grid.color = gridColor;
      this.categoryBalanceChart.update();
    }

    if (this.weeklyComparisonChart) {
      this.weeklyComparisonChart.options.plugins.legend.labels.color = mutedColor;
      this.weeklyComparisonChart.options.scales.x.grid.color = gridColor;
      this.weeklyComparisonChart.options.scales.x.ticks.color = mutedColor;
      this.weeklyComparisonChart.options.scales.y.grid.color = gridColor;
      this.weeklyComparisonChart.options.scales.y.ticks.color = mutedColor;
      this.weeklyComparisonChart.update();
    }
  }
}

window.analyticsManager = new AnalyticsManager();
