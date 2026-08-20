/**
 * TM NEXUS - Futuristic Life Balance (5 Dimensions) Hologram Manager
 * Visualizes the 5 Dimensions of Human Mastery with real-time level progress,
 * glowing laser conduits, cybernetic aura, and live habit/task sync.
 */

class HologramManager {
  constructor() {
    this.dimensions = {
      mental: {
        id: 'mental',
        nameEn: 'Mental Mastery',
        nameSi: 'මානසික (Mental)',
        icon: '🧠',
        color: '#a855f7', // Purple/Violet
        glow: 'rgba(168, 85, 247, 0.4)',
        level: 1,
        xp: 0,
        nextXp: 100,
        habits: ['Mindfulness Meditation (භාවනා කිරීම) 🧘‍♂️', 'Book Reading 📖', 'Cold Shower 🚿', 'Day Planning 📝', 'Social Media Detox 🌿'],
        descriptionSi: 'භාවනා කිරීම, පොත් කියවීම, මානසික ඒකාග්‍රතාවය හා ආතති කළමනාකරණය.'
      },
      learning: {
        id: 'learning',
        nameEn: 'Learning & Skills',
        nameSi: 'ඉගෙනීම (Learning)',
        icon: '📚',
        color: '#38bdf8', // Neon Sky Blue
        glow: 'rgba(56, 189, 248, 0.4)',
        level: 1,
        xp: 0,
        nextXp: 100,
        habits: ['Course Study & Notes 💻', 'Problem Solving / Coding ⚡', 'Language / Skill Mastery 🎯'],
        descriptionSi: 'නව දැනුම උකහා ගැනීම, පාඨමාලා හැදෑරීම සහ නව කුසලතා ප්‍රගුණ කිරීම.'
      },
      physical: {
        id: 'physical',
        nameEn: 'Physical Power',
        nameSi: 'කායික (Physical)',
        icon: '⚡',
        color: '#f59e0b', // Amber / Gold
        glow: 'rgba(245, 158, 11, 0.4)',
        level: 1,
        xp: 0,
        nextXp: 100,
        habits: ['Gym & Heavy Workouts 💪', 'Pushups & Calisthenics 🏃‍♂️', 'Body Stretching 🧘‍♂️'],
        descriptionSi: 'ව්‍යායාම කිරීම, ශාරීරික යෝග්‍යතාවය, ශක්තිය සහ මලල ක්‍රීඩා.'
      },
      health: {
        id: 'health',
        nameEn: 'Health & Vitality',
        nameSi: 'සෞඛ්‍ය (Health)',
        icon: '🥗',
        color: '#10b981', // Emerald Green
        glow: 'rgba(16, 185, 129, 0.4)',
        level: 1,
        xp: 0,
        nextXp: 100,
        habits: ['Drinking Healthy Drink 🍵', 'Clean Whole Nutrition 🥗', 'Drinking 3L Water 💧', 'Cold Shower 🚿'],
        descriptionSi: 'පෝෂ්‍යදායී ආහාර, සෞඛ්‍ය සම්පන්න පාන වර්ග, සජලනය සහ ප්‍රතිශක්තිය.'
      },
      other: {
        id: 'other',
        nameEn: 'Work & Execution',
        nameSi: 'Other (වෙනත් / Work)',
        icon: '💼',
        color: '#6366f1', // Electric Indigo
        glow: 'rgba(99, 102, 241, 0.4)',
        level: 1,
        xp: 0,
        nextXp: 100,
        habits: ['Deep Work Time-Blocks ⏱️', 'General Daily Tasks ✅', 'System Productivity 🚀'],
        descriptionSi: 'වෘත්තීය වැඩ, දෛනික කාර්යයන් සහ ඕනෑම සාමාන්‍ය සැලසුම් කළ ක්‍රියාකාරකම්.'
      }
    };
  }

  init() {
    this.syncWithGamificationAndHabits();
    this.render();
    this.bindEvents();
  }

  syncWithGamificationAndHabits() {
    // 1. Pull levels from gamificationEngine
    if (window.gamificationEngine && window.gamificationEngine.categories) {
      const cats = window.gamificationEngine.categories;
      if (cats.mental) {
        this.dimensions.mental.level = cats.mental.level || 1;
        this.dimensions.mental.xp = cats.mental.xp || 0;
        this.dimensions.mental.nextXp = (cats.mental.level || 1) * 100;
      }
      if (cats.learning) {
        this.dimensions.learning.level = cats.learning.level || 1;
        this.dimensions.learning.xp = cats.learning.xp || 0;
        this.dimensions.learning.nextXp = (cats.learning.level || 1) * 100;
      }
      if (cats.physical) {
        this.dimensions.physical.level = cats.physical.level || 1;
        this.dimensions.physical.xp = cats.physical.xp || 0;
        this.dimensions.physical.nextXp = (cats.physical.level || 1) * 100;
      }
      if (cats.health) {
        this.dimensions.health.level = cats.health.level || 1;
        this.dimensions.health.xp = cats.health.xp || 0;
        this.dimensions.health.nextXp = (cats.health.level || 1) * 100;
      }
      if (cats.work) {
        this.dimensions.other.level = cats.work.level || 1;
        this.dimensions.other.xp = cats.work.xp || 0;
        this.dimensions.other.nextXp = (cats.work.level || 1) * 100;
      }
    }

    // 2. Count checked habits in 31-day Matrix to boost dimension levels
    try {
      const savedHabits = JSON.parse(localStorage.getItem('userCustomHabits') || '[]');
      const savedChecks = JSON.parse(localStorage.getItem('proTrackerData') || '{}');
      const habitCounts = { mental: 0, learning: 0, physical: 0, health: 0, other: 0 };

      Object.keys(savedChecks).forEach(key => {
        if (savedChecks[key]) {
          const habitIndex = parseInt(key.split('-')[0], 10);
          const habitName = savedHabits[habitIndex] || '';
          const category = window.habitTrackerMatrix
            ? window.habitTrackerMatrix.getHabitCategory(habitName)
            : (window.gamificationEngine ? window.gamificationEngine.detectCategory(habitName) : 'mental');
          const dimKey = category === 'work' ? 'other' : category;
          if (habitCounts[dimKey] !== undefined) {
            habitCounts[dimKey]++;
          }
        }
      });

      Object.keys(habitCounts).forEach(dim => {
        const bonus = Math.floor(habitCounts[dim] / 2);
        this.dimensions[dim].level = Math.max(this.dimensions[dim].level, 1 + bonus);
      });
    } catch(e) {}

    // 3. Count completed tasks across all features
    if (window.appState && window.appState.tasks) {
      const taskCounts = { mental: 0, learning: 0, physical: 0, health: 0, other: 0 };
      window.appState.tasks.forEach(task => {
        if (task.completed) {
          const category = (task.category && task.category !== 'work')
            ? task.category
            : (window.gamificationEngine ? window.gamificationEngine.detectCategory(task.title) : 'other');
          const dimKey = category === 'work' ? 'other' : category;
          if (taskCounts[dimKey] !== undefined) {
            taskCounts[dimKey]++;
          }
        }
      });

      Object.keys(taskCounts).forEach(dim => {
        const bonus = Math.floor(taskCounts[dim] / 2);
        this.dimensions[dim].level = Math.max(this.dimensions[dim].level, this.dimensions[dim].level + bonus);
      });
    }
  }

  render() {
    this.renderDimensionNodes();
    this.renderDimensionBreakdownCards();
    this.renderOverallSyncScore();
  }

  renderDimensionNodes() {
    const isSi = document.documentElement.getAttribute('data-lang') === 'si';

    Object.keys(this.dimensions).forEach(key => {
      const dim = this.dimensions[key];
      const levelEl = document.getElementById(`holo-lvl-${key}`);
      const xpEl = document.getElementById(`holo-xp-${key}`);
      const ringEl = document.getElementById(`holo-ring-${key}`);

      if (levelEl) {
        levelEl.textContent = `LVL ${dim.level}`;
      }

      if (xpEl) {
        const progressPercent = Math.min(100, Math.round(((dim.xp % 100) / 100) * 100)) || (dim.level * 10 % 100) || 45;
        xpEl.textContent = `${progressPercent}% Sync`;
      }

      if (ringEl) {
        const percent = Math.min(100, (dim.level * 10)) || 25;
        ringEl.style.background = `conic-gradient(${dim.color} ${percent * 3.6}deg, rgba(255, 255, 255, 0.08) 0deg)`;
      }
    });
  }

  renderDimensionBreakdownCards() {
    const container = document.getElementById('holo-breakdown-grid');
    if (!container) return;

    const isSi = document.documentElement.getAttribute('data-lang') === 'si';

    container.innerHTML = Object.keys(this.dimensions).map(key => {
      const dim = this.dimensions[key];
      const progressPercent = Math.min(100, (dim.level * 10)) || 20;

      return `
        <div class="holo-detail-card" style="border-top: 3px solid ${dim.color};">
          <div class="holo-card-head">
            <div class="holo-card-title-group">
              <span class="holo-card-icon" style="background: ${dim.glow};">${dim.icon}</span>
              <div>
                <h4 style="font-size: 0.95rem; font-weight: 700; color: var(--text-primary);">${isSi ? dim.nameSi : dim.nameEn}</h4>
                <p style="font-size: 0.75rem; color: var(--text-muted);">${isSi ? dim.descriptionSi : dim.habits[0]}</p>
              </div>
            </div>
            <div class="holo-card-level-badge" style="background: ${dim.color};">
              LVL ${dim.level}
            </div>
          </div>

          <div class="holo-progress-wrap" style="margin: 0.8rem 0 0.5rem;">
            <div style="display: flex; justify-content: space-between; font-size: 0.75rem; margin-bottom: 0.25rem;">
              <span style="color: var(--text-secondary); font-weight: 600;">Dimension Mastery</span>
              <span style="color: ${dim.color}; font-weight: 700;">${progressPercent}% / 100%</span>
            </div>
            <div class="holo-progress-bar">
              <div class="holo-progress-fill" style="width: ${progressPercent}%; background: linear-gradient(90deg, ${dim.color}, #38bdf8);"></div>
            </div>
          </div>

          <div class="holo-habits-tags">
            ${dim.habits.map(h => `<span class="holo-tag">${h}</span>`).join('')}
          </div>
        </div>
      `;
    }).join('');
  }

  renderOverallSyncScore() {
    const totalLevel = Object.values(this.dimensions).reduce((acc, d) => acc + d.level, 0);
    const avgScore = Math.min(100, Math.round((totalLevel / 50) * 100)) || 35;

    const overallScoreEl = document.getElementById('holo-overall-score');
    const overallRatingEl = document.getElementById('holo-overall-rating');

    if (overallScoreEl) {
      overallScoreEl.textContent = `${avgScore}%`;
    }

    if (overallRatingEl) {
      if (avgScore >= 80) overallRatingEl.textContent = '🌟 TRANSCENDENT MASTER';
      else if (avgScore >= 60) overallRatingEl.textContent = '⚡ HIGH HARMONY';
      else if (avgScore >= 40) overallRatingEl.textContent = '🔥 BALANCED WARRIOR';
      else overallRatingEl.textContent = '🌱 INITIATE AWAKENING';
    }
  }

  bindEvents() {
    // Hover effect on dimension nodes to pulse corresponding avatar energy points
    document.querySelectorAll('.holo-node-orb').forEach(node => {
      node.addEventListener('mouseenter', () => {
        const dim = node.getAttribute('data-dim');
        const avatarPoint = document.getElementById(`avatar-point-${dim}`);
        if (avatarPoint) {
          avatarPoint.classList.add('active-pulse');
        }
      });

      node.addEventListener('mouseleave', () => {
        const dim = node.getAttribute('data-dim');
        const avatarPoint = document.getElementById(`avatar-point-${dim}`);
        if (avatarPoint) {
          avatarPoint.classList.remove('active-pulse');
        }
      });
    });

    // Hologram Scan Mode toggle
    const scanBtn = document.getElementById('holo-scan-toggle-btn');
    if (scanBtn) {
      scanBtn.addEventListener('click', () => {
        const holoStage = document.getElementById('hologram-viewport');
        if (holoStage) {
          holoStage.classList.toggle('scanning-active');
          if (window.soundManager) window.soundManager.playTimerStart();
          if (window.gamificationEngine) {
            window.gamificationEngine.showToast('⚡ Biometric Scan Pulse Triggered!', 'gold');
          }
        }
      });
    }
  }
}

window.hologramManager = new HologramManager();
