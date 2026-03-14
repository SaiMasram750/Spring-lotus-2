export default function History({ checkIns }) {
  if (checkIns.length === 0) return null;

  const getMoodEmoji = (mood) => {
    const emojiMap = {
      great: '😊',
      good: '🙂',
      okay: '😐',
      stressed: '😟',
      overwhelmed: '😰',
    };
    return emojiMap[mood] || '😊';
  };

  const getMoodColor = (mood) => {
    const colorMap = {
      great: 'from-green-100 to-green-50 border-green-300',
      good: 'from-blue-100 to-blue-50 border-blue-300',
      okay: 'from-yellow-100 to-yellow-50 border-yellow-300',
      stressed: 'from-orange-100 to-orange-50 border-orange-300',
      overwhelmed: 'from-red-100 to-red-50 border-red-300',
    };
    return colorMap[mood] || 'from-gray-100 to-gray-50 border-gray-300';
  };

  const getStressColor = (stress) => {
    if (stress <= 3) return 'text-green-600 bg-green-100';
    if (stress <= 5) return 'text-yellow-600 bg-yellow-100';
    if (stress <= 7) return 'text-orange-600 bg-orange-100';
    return 'text-red-600 bg-red-100';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  // Show only latest 5 entries
  const latestCheckIns = checkIns.slice(0, 5);

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8 mt-6 animate-fadeIn">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-2xl font-bold text-gray-800">📊 Mood History</h3>
        <span className="text-sm font-semibold text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
          Last {latestCheckIns.length} check-ins
        </span>
      </div>

      <div className="space-y-3">
        {latestCheckIns.map((checkIn, idx) => (
          <div
            key={idx}
            className={`bg-gradient-to-r ${getMoodColor(
              checkIn.mood
            )} border-2 p-4 rounded-xl transition-all hover:shadow-md hover:scale-102`}
          >
            <div className="flex items-center justify-between">
              {/* Left: Mood & Date */}
              <div className="flex items-center gap-4 flex-1">
                <span className="text-3xl">{getMoodEmoji(checkIn.mood)}</span>
                <div>
                  <p className="font-semibold text-gray-800 capitalize">{checkIn.mood}</p>
                  <p className="text-sm text-gray-600">
                    {formatDate(checkIn.date)} at {checkIn.timestamp}
                  </p>
                </div>
              </div>

              {/* Right: Stress Level */}
              <div className="text-right">
                <div className={`${getStressColor(checkIn.stress)} px-3 py-2 rounded-lg font-bold text-sm`}>
                  Stress: {checkIn.stress}/10
                </div>
              </div>
            </div>

            {/* Thought Preview */}
            {checkIn.thoughts && (
              <div className="mt-3 pt-3 border-t border-gray-300 border-opacity-40">
                <p className="text-sm text-gray-700 italic">
                  "{checkIn.thoughts.substring(0, 120)}{checkIn.thoughts.length > 120 ? '...' : ''}"
                </p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Summary Stats */}
      {latestCheckIns.length > 0 && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="grid grid-cols-3 gap-4">
            {/* Average Stress */}
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 rounded-lg text-center">
              <p className="text-xs font-semibold text-orange-700 mb-1">Avg Stress</p>
              <p className="text-2xl font-bold text-orange-600">
                {(
                  latestCheckIns.reduce((sum, c) => sum + c.stress, 0) /
                  latestCheckIns.length
                ).toFixed(1)}
              </p>
            </div>

            {/* Most Common Mood */}
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg text-center">
              <p className="text-xs font-semibold text-purple-700 mb-1">Most Common</p>
              <p className="text-2xl">
                {getMoodEmoji(
                  latestCheckIns
                    .map((c) => c.mood)
                    .sort(
                      (a, b) =>
                        latestCheckIns.filter((c) => c.mood === a).length -
                        latestCheckIns.filter((c) => c.mood === b).length
                    )
                    .pop()
                )}
              </p>
            </div>

            {/* Total Check-ins */}
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg text-center">
              <p className="text-xs font-semibold text-blue-700 mb-1">Check-ins</p>
              <p className="text-2xl font-bold text-blue-600">{latestCheckIns.length}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
