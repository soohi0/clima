import { getActionRecommendations } from '../services/weatherApi';

function Recommendations({ weather }) {
  const recommendations = getActionRecommendations(weather);

  const categoryColors = {
    clothing: 'bg-blue-500/30',
    safety: 'bg-red-500/30',
    health: 'bg-green-500/30',
    gear: 'bg-yellow-500/30',
    activity: 'bg-purple-500/30',
  };

  return (
    <div className="bg-white/20 backdrop-blur-md rounded-2xl p-6 text-white">
      <h3 className="text-xl font-bold mb-4">Recommendations</h3>
      <div className="grid gap-3 md:grid-cols-2">
        {recommendations.map((rec, index) => (
          <div
            key={index}
            className={`flex items-center gap-3 rounded-xl p-4 ${categoryColors[rec.category] || 'bg-white/10'}`}
          >
            <span className="text-2xl">{rec.icon}</span>
            <p className="text-sm">{rec.text}</p>
          </div>
        ))}
      </div>
      {recommendations.length === 0 && (
        <p className="text-white/70 text-center py-4">
          No specific recommendations for current conditions.
        </p>
      )}
    </div>
  );
}

export default Recommendations;
