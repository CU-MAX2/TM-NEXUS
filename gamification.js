/**
 * Gamification Engine: RPG Skill Tree, Badges, Leveling & Streak Management
 * Aligned with the 5-Dimension Life Matrix Diagram:
 * 1. මානසිකව (Mental) -> භාවනා කිරීම, පොත් කියවීම
 * 2. ඉගෙනීම (Learning) -> Task Complete (ඉගෙනීමට අදාළව)
 * 3. කායිකය (Physical) -> ව්‍යායාම කිරීම, Pushups, Dips
 * 4. සෞඛ්‍ය (Health) -> කෑම ගැනීම, පෝෂණය
 * 5. Other (වෙනත්) -> අනෙක් ඕනෑම Task
 */

class GamificationEngine {
  constructor() {
    this.categories = {
      mental: {
        id: 'mental',
        nameEn: 'Mental & Mindfulness',
        nameSi: 'මානසිකව',
        subEn: 'Meditation, Mindfulness & Book Reading',
        subSi: 'භාවනා කිරීම, පොත් කියවීම',
        icon: '🧠',
        color: '#c084fc',
        xp: 150,
        level: 1
      },
      learning: {
        id: 'learning',
        nameEn: 'Learning & Skills',
        nameSi: 'ඉගෙනීම',
        subEn: 'Task Complete (Studies, Courses, Skills)',
        subSi: 'Task Complete (ඉගෙනීමට අදාළව)',
        icon: '📚',
        color: '#818cf8',
        xp: 320,
        level: 3
      },
      physical: {
        id: 'physical',
        nameEn: 'Physical & Fitness',
        nameSi: 'කායිකය',
        subEn: 'Workouts, Pushups, Dips & Athletics',
        subSi: 'ව්‍යායාම කිරීම, Pushups, Dips',
        icon: '⚡',
        color: '#fb923c',
        xp: 450,
        level: 4
      },
      health: {
        id: 'health',
        nameEn: 'Health & Nutrition',
        nameSi: 'සෞඛ්‍ය',
        subEn: 'Nutrition, Hydration & Healthy Eating',
        subSi: 'කෑම ගැනීම, පෝෂණය',
        icon: '🥗',
        color: '#34d399',
        xp: 90,
        level: 1
      },
      work: {
        id: 'work',
        nameEn: 'Other (General Tasks)',
        nameSi: 'Other (වෙනත්)',
        subEn: 'Any Other Daily Tasks & Execution',
        subSi: 'අනෙක් ඕනෑම Task',
        icon: '💼',
        color: '#38bdf8',
        xp: 680,
        level: 5
      }
    };

    this.streakCount = 5;
    this.lastActiveDate = new Date().toISOString().split('T')[0];
    this.xpPerLevel = 120;
    this.maxLevel = 10;

    this.badges = [
      { id: 'early_bird', nameEn: 'Early Bird 🌅', nameSi: 'පාන්දර කුරුල්ලා 🌅', descEn: 'Complete a task before 7:00 AM', descSi: 'උදේ 7:00 ට පෙර task එකක් අවසන් කිරීම', unlocked: true, icon: '🌅' },
      { id: 'bookworm', nameEn: 'Bookworm 📚', nameSi: 'පොත් ගුල්ලා 📚', descEn: 'Level 3+ in Learning Dimension', descSi: 'ඉගෙනීමේ Dimension එකේ Level 3 කරා ළඟාවීම', unlocked: true, icon: '📚' },
      { id: 'pomodoro_master', nameEn: 'Pomodoro Master ⏱️', nameSi: 'පොමොඩෝරෝ ශූරයා ⏱️', descEn: 'Complete 10 deep focus sessions', descSi: 'ගැඹුරු Focus sessions 10ක් අවසන් කිරීම', unlocked: true, icon: '⏱️' },
      { id: 'streak_flame', nameEn: 'Streak Flame 🔥', nameSi: 'නොනැවතෙන ගින්න 🔥', descEn: 'Maintain a 5+ days streak', descSi: 'දින 5ක් නොකඩවා habits සම්පූර්ණ කිරීම', unlocked: true, icon: '🔥' },
      { id: 'iron_will', nameEn: 'Iron Will 🛡️', nameSi: 'යකඩ අධිෂ්ඨානය 🛡️', descEn: 'Reach Level 5 in Physical Category', descSi: 'ශාරීරික කාණ්ඩයේ Level 5 ලබාගැනීම', unlocked: false, icon: '🛡️' },
      { id: 'zen_mind', nameEn: 'Zen Master 🧘', nameSi: 'සෙන් මාස්ටර් 🧘', descEn: 'Reach Level 5 in Mental Category', descSi: 'මානසික කාණ්ඩයේ Level 5 ලබාගැනීම', unlocked: false, icon: '🧘' },
      { id: 'grandmaster', nameEn: 'Ascended Being 👑', nameSi: 'උත්තරීතර ප්‍රවීණයා 👑', descEn: 'Reach Overall Player Level 10', descSi: 'මුළු Level 10 සම්පූර්ණ කිරීම', unlocked: false, icon: '👑' }
    ];
  }

  loadState(savedData) {
    if (!savedData) return;
    if (savedData.categories) {
      Object.keys(this.categories).forEach(k => {
        if (savedData.categories[k]) {
          this.categories[k].xp = savedData.categories[k].xp || 0;
          this.categories[k].level = Math.min(Math.floor(this.categories[k].xp / this.xpPerLevel), this.maxLevel);
        }
      });
    }
    if (savedData.streakCount !== undefined) this.streakCount = savedData.streakCount;
    if (savedData.lastActiveDate) this.lastActiveDate = savedData.lastActiveDate;
    if (savedData.badges) {
      this.badges.forEach(b => {
        const found = savedData.badges.find(sb => sb.id === b.id);
        if (found) b.unlocked = found.unlocked;
      });
    }
    this.checkInactivityDecay();
  }

  exportState() {
    return {
      categories: this.categories,
      streakCount: this.streakCount,
      lastActiveDate: this.lastActiveDate,
      badges: this.badges
    };
  }

  getOverallLevel() {
    const totalXP = Object.values(this.categories).reduce((sum, cat) => sum + cat.xp, 0);
    const calculatedLevel = Math.min(Math.floor(totalXP / (this.xpPerLevel * 1.5)), this.maxLevel);
    return Math.max(calculatedLevel, 0);
  }

  detectCategory(title = '') {
    if (!title || typeof title !== 'string') return 'work';
    const text = title.toLowerCase().trim();

    // Explicit Mappings for User's 10 Habits:
    if (text.includes('gym')) return 'physical';
    if (text.includes('cold shower')) return 'health';
    if (text.includes('healthy drink') || text.includes('drinking a healthy drink')) return 'health';
    if (text.includes('wake up at 4') || text.includes('making the bed') ||
        text.includes('stretching') || text.includes('day planning') ||
        text.includes('reading book') || text.includes('social media detox')) {
      return 'mental';
    }

    // 1. Learning & Education & Skills
    const learningKeywords = [
      'read', 'reding', 'reading', 'book', 'poth', 'kiyawanna',
      'learn', 'learning', 'study', 'studying', 'course', 'class', 'lesson',
      'code', 'coding', 'program', 'programming', 'dev', 'developer',
      'art', 'draw', 'drawing', 'drow', 'drowing', 'sketch', 'paint', 'painting',
      'write', 'writing', 'notes', 'homework', 'assignment', 'revision',
      'english', 'sinhala', 'math', 'maths', 'science', 'history', 'physics',
      'exam', 'test', 'quiz', 'tutorial', 'subject', 'skill', 'research',
      'igenima', 'pasal', 'clz', 'lecture', 'degree', 'campus',
      '📖', '📚', '💻', '🎨', '✏️', '🎓', '📝'
    ];

    // 2. Physical & Fitness & Athletics
    const physicalKeywords = [
      'gym', 'workout', 'work out', 'exercise', 'training', 'fitness',
      'run', 'running', 'jog', 'jogging', 'walk', 'walking', 'step', 'steps',
      'pushup', 'pushups', 'push up', 'push ups', 'dips', 'pullup', 'pullups',
      'squat', 'squats', 'plank', 'cardio', 'hiit', 'abs',
      'stretch', 'stretching', 'swim', 'swimming', 'cycle', 'cycling', 'bike',
      'sport', 'sports', 'cricket', 'football', 'badminton', 'volleyball',
      'kayika', 'wyyama', 'anga', 'sellam', 'kasrathu',
      '⚡', '💪', '🏃', '🚴', '🏊', '🏋️', '🤸', '👟'
    ];

    // 3. Mental & Mindfulness & Well-being
    const mentalKeywords = [
      'meditat', 'meditation', 'mindful', 'mindfulness', 'breath', 'breathing',
      'mental', 'journal', 'journaling', 'diary', 'reflect', 'reflection',
      'relax', 'relaxation', 'stress', 'peace', 'calm', 'gratitude',
      'pray', 'prayer', 'bhavana', 'dhyana', 'dhamma', 'spiritual', 'pooja',
      'yoga', 'zen', 'quiet', 'detox', 'social media detox', 'no phone',
      'manasika', 'hithanna', 'nidahas', 'samadhi',
      '🧠', '🧘', '🌿', '🕯️', '✨', '🪷'
    ];

    // 4. Health & Nutrition & Hygiene
    const healthKeywords = [
      'water', 'drink', 'hydration', 'hydrate', 'wathura', 'bonna',
      'eat', 'eating', 'food', 'diet', 'nutrition', 'healthy', 'clean food',
      'salad', 'meal', 'meals', 'breakfast', 'lunch', 'dinner',
      'fruit', 'fruits', 'vegetable', 'vegetables', 'green',
      'vitamin', 'vitamins', 'supplement', 'supplements', 'medicine', 'pill',
      'shower', 'cold shower', 'bath', 'brush', 'teeth', 'hygiene', 'clean',
      'sleep', 'sleep early', 'wake up', 'fasting', 'fast',
      'alcohol', 'no alcohol', 'smoke', 'no smoke', 'sugar', 'no sugar',
      'soukya', 'kema', 'suwa', 'beheth', 'niyadaganna',
      '🥗', '🍎', '💧', '🚿', '💊', '🥑', '🍲', '🚫', '⏰', '🛌'
    ];

    // 5. Work / Business / Projects / Career / Other
    const workKeywords = [
      'work', 'job', 'project', 'client', 'meeting', 'office', 'business',
      'shop', 'bappa', 'bappage', 'kadeta', 'kade', 'market', 'buy', 'sell',
      'email', 'emails', 'call', 'calls', 'management', 'site', 'website',
      'admin', 'finance', 'money', 'bank', 'invoice', 'salary', 'pay', 'bills',
      'bug', 'fix', 'build', 'create', 'setup', 'tasks', 'todo',
      'wada', 'karyaya', 'karyalaya', 'rakshawa', 'mila',
      '💼', '🏢', '💰', '📁', '🛠️', '🎯', '🛒'
    ];

    for (const kw of learningKeywords) {
      if (text.includes(kw)) return 'learning';
    }
    for (const kw of physicalKeywords) {
      if (text.includes(kw)) return 'physical';
    }
    for (const kw of mentalKeywords) {
      if (text.includes(kw)) return 'mental';
    }
    for (const kw of healthKeywords) {
      if (text.includes(kw)) return 'health';
    }
    for (const kw of workKeywords) {
      if (text.includes(kw)) return 'work';
    }

    return 'work';
  }

  addXP(categoryKey, amount, taskTitle = '') {
    if (!categoryKey || categoryKey === 'work') {
      if (taskTitle) {
        categoryKey = this.detectCategory(taskTitle);
      }
    }
    if (!this.categories[categoryKey]) categoryKey = 'work';
    const cat = this.categories[categoryKey];

    const prevLevel = cat.level;
    const prevOverallLevel = this.getOverallLevel();

    cat.xp += amount;
    cat.level = Math.min(Math.floor(cat.xp / this.xpPerLevel), this.maxLevel);

    const newOverallLevel = this.getOverallLevel();

    // Check Level Up
    if (cat.level > prevLevel || newOverallLevel > prevOverallLevel) {
      if (window.soundManager) window.soundManager.playLevelUp();
      this.triggerConfetti();
      const lang = document.documentElement.getAttribute('data-lang') || 'en';
      const catName = lang === 'si' ? cat.nameSi : cat.nameEn;
      this.showToast(`🎉 Level Up! ${catName} is now Level ${cat.level}!`, 'gold');
    }

    this.checkBadges();
    this.updateStreak();
    this.save();
    return { xpAdded: amount, newLevel: cat.level, overallLevel: newOverallLevel };
  }

  checkBadges() {
    let unlockedAny = false;

    // Check Learning
    const learningBadge = this.badges.find(b => b.id === 'bookworm');
    if (learningBadge && !learningBadge.unlocked && this.categories.learning.level >= 3) {
      learningBadge.unlocked = true;
      unlockedAny = true;
      this.showToast(`🏆 Badge Unlocked: ${learningBadge.nameEn}!`, 'gold');
    }

    // Check Streak
    const streakBadge = this.badges.find(b => b.id === 'streak_flame');
    if (streakBadge && !streakBadge.unlocked && this.streakCount >= 5) {
      streakBadge.unlocked = true;
      unlockedAny = true;
      this.showToast(`🏆 Badge Unlocked: ${streakBadge.nameEn}!`, 'gold');
    }

    // Check Physical
    const ironBadge = this.badges.find(b => b.id === 'iron_will');
    if (ironBadge && !ironBadge.unlocked && this.categories.physical.level >= 5) {
      ironBadge.unlocked = true;
      unlockedAny = true;
      this.showToast(`🏆 Badge Unlocked: ${ironBadge.nameEn}!`, 'gold');
    }

    // Check Mental
    const zenBadge = this.badges.find(b => b.id === 'zen_mind');
    if (zenBadge && !zenBadge.unlocked && this.categories.mental.level >= 5) {
      zenBadge.unlocked = true;
      unlockedAny = true;
      this.showToast(`🏆 Badge Unlocked: ${zenBadge.nameEn}!`, 'gold');
    }

    // Check Overall
    const grandBadge = this.badges.find(b => b.id === 'grandmaster');
    if (grandBadge && !grandBadge.unlocked && this.getOverallLevel() >= 10) {
      grandBadge.unlocked = true;
      unlockedAny = true;
      this.showToast(`👑 LEGENDARY BADGE UNLOCKED: ${grandBadge.nameEn}!`, 'gold');
    }

    if (unlockedAny) {
      this.triggerConfetti();
    }
  }

  updateStreak() {
    const today = new Date().toISOString().split('T')[0];
    if (this.lastActiveDate === today) {
      return;
    }

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    if (this.lastActiveDate === yesterdayStr) {
      this.streakCount += 1;
      this.showToast(`🔥 Streak Extended! ${this.streakCount} Days Strong!`, 'gold');
    } else {
      this.streakCount = 1;
    }
    this.lastActiveDate = today;
  }

  checkInactivityDecay() {
    const today = new Date();
    const last = new Date(this.lastActiveDate);
    const diffTime = Math.abs(today - last);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    // Inactivity Penalty: If 1 or more days missed without completing any tasks,
    // apply discipline decay (5% XP per missed day) to maintain accountability!
    if (diffDays >= 1) {
      let decayedTotal = 0;
      const decayFraction = Math.min(diffDays * 0.05, 0.35); // max 35% cap
      Object.keys(this.categories).forEach(k => {
        const decay = Math.floor(this.categories[k].xp * decayFraction);
        this.categories[k].xp = Math.max(0, this.categories[k].xp - decay);
        this.categories[k].level = Math.min(Math.floor(this.categories[k].xp / this.xpPerLevel), this.maxLevel);
        decayedTotal += decay;
      });

      if (decayedTotal > 0) {
        this.showToast(`⚠️ Discipline Alert: ${diffDays} day(s) missed without tasks. Lost ${decayedTotal} XP. Complete your daily habits today to recover!`, 'warning');
      }
      this.lastActiveDate = new Date().toISOString().split('T')[0];
      if (diffDays > 1) {
        this.streakCount = 0;
      }
    }
  }

  triggerConfetti() {
    if (typeof confetti === 'function') {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  }

  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <div style="font-size: 1.3rem;">${type === 'gold' ? '🏆' : type === 'warning' ? '⚠️' : '✨'}</div>
      <div style="font-size: 0.88rem; font-weight: 600;">${message}</div>
    `;

    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 4500);
  }

  save() {
    if (window.appState) {
      window.appState.save();
    }
  }
}

window.gamificationEngine = new GamificationEngine();
window.detectCategory = (title) => window.gamificationEngine.detectCategory(title);
