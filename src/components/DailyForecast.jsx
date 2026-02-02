import { getWeatherIcon } from '../services/weatherApi';

function DailyForecast({ forecast }) {
  // Group forecast by day and get daily data
  const getDailyData = () => {
    const dailyMap = new Map();

    forecast.list.forEach((item) => {
      const date = new Date(item.dt * 1000).toLocaleDateString();

      if (!dailyMap.has(date)) {
        dailyMap.set(date, {
          dt: item.dt,
          temps: [item.main.temp],
          weather: item.weather[0],
          humidity: item.main.humidity,
        });
      } else {
        dailyMap.get(date).temps.push(item.main.temp);
      }
    });

    // Calculate min/max temps for each day
    return Array.from(dailyMap.values())
      .slice(0, 5)
      .map((day) => ({
        ...day,
        tempMin: Math.min(...day.temps),
        tempMax: Math.max(...day.temps),
      }));
  };

  const dailyData = getDailyData();

  const formatDay = (timestamp) => {
    const date = new Date(timestamp * 1000);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    }
    if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    }
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  return (
    <div className="bg-white/20 backdrop-blur-md rounded-2xl p-6 text-white mb-6">
      <h3 className="text-xl font-bold mb-4">5-Day Forecast</h3>
      <div className="space-y-3">
        {dailyData.map((day) => (
          <div
            key={day.dt}
            className="flex items-center justify-between bg-white/10 rounded-xl p-4"
          >
            <div className="flex items-center gap-3 flex-1">
              <img
                src={getWeatherIcon(day.weather.icon)}
                alt={day.weather.description}
                className="w-10 h-10"
              />
              <div>
                <p className="font-medium">{formatDay(day.dt)}</p>
                <p className="text-white/70 text-sm capitalize">{day.weather.description}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-semibold">
                <span className="text-white">{Math.round(day.tempMax)}°</span>
                <span className="text-white/60 ml-2">{Math.round(day.tempMin)}°</span>
              </p>
              <p className="text-white/70 text-sm">Humidity: {day.humidity}%</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default DailyForecast;
