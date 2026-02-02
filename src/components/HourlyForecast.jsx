import { getWeatherIcon } from '../services/weatherApi';

function HourlyForecast({ forecast }) {
  // Get next 8 time slots (24 hours, 3-hour intervals)
  const hourlyData = forecast.list.slice(0, 8);

  const formatTime = (timestamp) => {
    return new Date(timestamp * 1000).toLocaleTimeString('en-US', {
      hour: 'numeric',
      hour12: true,
    });
  };

  return (
    <div className="bg-white/20 backdrop-blur-md rounded-2xl p-6 text-white mb-6">
      <h3 className="text-xl font-bold mb-4">Hourly Forecast</h3>
      <div className="flex gap-4 overflow-x-auto pb-2">
        {hourlyData.map((item, index) => (
          <div
            key={item.dt}
            className="flex-shrink-0 bg-white/10 rounded-xl p-4 text-center min-w-[100px]"
          >
            <p className="text-white/80 text-sm mb-2">
              {index === 0 ? 'Now' : formatTime(item.dt)}
            </p>
            <img
              src={getWeatherIcon(item.weather[0].icon)}
              alt={item.weather[0].description}
              className="w-12 h-12 mx-auto"
            />
            <p className="text-lg font-semibold">{Math.round(item.main.temp)}°C</p>
            <p className="text-white/70 text-xs mt-1">{item.weather[0].main}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default HourlyForecast;
