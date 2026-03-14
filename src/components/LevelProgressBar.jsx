import React, { useState, useEffect } from 'react';

const LevelProgressBar = ({ progress }) => {
  // Default values to prevent errors if progress is undefined
  const { currentLevel = 1, totalXP = 0, currentStreak = 0 } = progress || {};
  
  // State for the animated XP to allow smooth transitions
  const [animatedXP, setAnimatedXP] = useState(0);

  useEffect(() => {
    // Small delay to ensure component is mounted before starting animation
    const timer = setTimeout(() => {
      setAnimatedXP(totalXP);
    }, 100);
    
    return () => clearTimeout(timer);
  }, [totalXP]);

  // Determine XP thresholds based on the current level
  let minXP = 0;
  let maxXP = 100;
  
  if (currentLevel === 1) {
    minXP = 0;
    maxXP = 100;
  } else if (currentLevel === 2) {
    minXP = 100;
    maxXP = 300;
  } else {
    minXP = 300;
    maxXP = totalXP > 300 ? Math.ceil(totalXP / 100) * 100 : 400; // Keep scale going for max level
  }

  // Calculate percentage (0 to 100) relative to current level tier
  const progressPercentage = Math.min(
    100,
    Math.max(0, ((animatedXP - minXP) / (maxXP - minXP)) * 100)
  );

  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6 w-full relative overflow-hidden transition-all duration-300 hover:shadow-lg">
      {/* Decorative background glow */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full blur-3xl -mr-16 -mt-16 opacity-50 pointer-events-none"></div>
      
      <div className="flex justify-between items-end mb-4 relative z-10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-bold text-sm">
              L{currentLevel}
            </span>
            <h3 className="text-lg font-bold text-gray-800">Your Progress</h3>
          </div>
          <div className="flex items-center gap-1.5 mt-2">
            <span className="text-xl" role="img" aria-label="Streak icon">
              {currentStreak > 0 ? "🔥" : "🌱"}
            </span>
            <p className="text-sm font-medium text-gray-600">
              {currentStreak > 0 
                ? `${currentStreak} Day Streak!` 
                : "Start your streak today!"}
            </p>
          </div>
        </div>
        
        <div className="text-right">
          <div className="flex items-baseline justify-end gap-1">
            <span className="text-3xl font-black text-indigo-600 tabular-nums">
              {Math.round(animatedXP)}
            </span>
            <span className="text-sm font-bold text-indigo-400">XP</span>
          </div>
        </div>
      </div>
      
      {/* Progress Bar Track */}
      <div className="relative h-4 bg-gray-100 rounded-full overflow-hidden mt-2 border border-gray-200/50 shadow-inner z-10 w-full">
        {/* Animated Fill */}
        <div 
          className="absolute top-0 left-0 h-full rounded-full transition-all duration-1000 ease-out flex items-center justify-end pr-2 bg-gradient-to-r from-blue-400 via-indigo-500 to-purple-500"
          style={{ width: `${progressPercentage}%` }}
        >
          {/* Shimmer effect inside the bar */}
          <div className="w-10 h-full bg-white/20 skew-x-[-20deg] animate-[shimmer_2s_infinite] overflow-hidden"></div>
        </div>
      </div>
      
      {/* Threshold Labels */}
      <div className="flex justify-between mt-3 text-xs font-semibold text-gray-400 z-10 relative px-1">
        <span>{minXP} XP</span>
        {currentLevel >= 3 ? (
          <span className="text-indigo-400 flex items-center gap-1">
            <span>MAX LEVEL</span>
            <span>⭐</span>
          </span>
        ) : (
          <span>{maxXP} XP to Level {currentLevel + 1}</span>
        )}
      </div>

      {/* Embedded shimmer keyframes if not defined globally in tailwind */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes shimmer {
          0% { transform: translateX(-200px) skewX(-20deg); }
          100% { transform: translateX(400px) skewX(-20deg); }
        }
      `}} />
    </div>
  );
};

export default LevelProgressBar;
