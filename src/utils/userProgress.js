export const calculateUserProgress = (history) => {
  if (!history || !Array.isArray(history) || history.length === 0) {
    return { currentStreak: 0, totalXP: 0, currentLevel: 1 };
  }

  // 1. Total XP Calculation
  const totalXP = history.reduce((sum, log) => {
    return sum + (Number(log.xp_earned) || 0);
  }, 0);

  // 2. Level Calculation
  // Level 1: < 100
  // Level 2: 100 - 300
  // Level 3: 300+
  let currentLevel = 1;
  if (totalXP >= 300) {
    currentLevel = 3;
  } else if (totalXP >= 100) {
    currentLevel = 2;
  }

  // 3. Streak Calculation
  // Filter out invalid dates and get start of day times
  const uniqueDates = [...new Set(history.map(log => {
    const d = new Date(log.date || log.timestamp || log.createdAt);
    if (isNaN(d.getTime())) return null;
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }).filter(t => t !== null))].sort((a, b) => b - a); // Sort descending

  let currentStreak = 0;
  
  if (uniqueDates.length > 0) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayTime = today.getTime();
    const oneDay = 86400000; // 24 hours in milliseconds
    
    // Streak is active if the most recent log is today or yesterday
    if (uniqueDates[0] === todayTime || uniqueDates[0] === todayTime - oneDay) {
      currentStreak = 1;
      let expectedNextDate = uniqueDates[0] - oneDay;
      
      for (let i = 1; i < uniqueDates.length; i++) {
        if (uniqueDates[i] === expectedNextDate) {
          currentStreak++;
          expectedNextDate -= oneDay;
        } else {
          break; // Broken streak
        }
      }
    }
  }

  return {
    currentStreak,
    totalXP,
    currentLevel
  };
};
