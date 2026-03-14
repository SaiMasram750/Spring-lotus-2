import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export default function StressTrendChart({ history }) {
  if (history.length < 2) return null;

  // Sort by date and format data
  const chartData = [...history]
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .map((item) => ({
      date: new Date(item.date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      }),
      stress: item.stress,
      fullDate: item.date,
    }));

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8 mt-6">
      <h3 className="text-2xl font-bold text-gray-800 mb-6">📈 Stress Trend</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="date"
            stroke="#6b7280"
            style={{ fontSize: '12px' }}
          />
          <YAxis
            domain={[1, 10]}
            stroke="#6b7280"
            style={{ fontSize: '12px' }}
            label={{ value: 'Stress Level', angle: -90, position: 'insideLeft' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#fff',
              border: '2px solid #e5e7eb',
              borderRadius: '8px',
            }}
            formatter={(value) => [`${value}/10`, 'Stress']}
            labelFormatter={(label) => `Date: ${label}`}
          />
          <Line
            type="monotone"
            dataKey="stress"
            stroke="#a855f7"
            strokeWidth={3}
            dot={{ fill: '#a855f7', r: 5 }}
            activeDot={{ r: 7 }}
            isAnimationActive={true}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
