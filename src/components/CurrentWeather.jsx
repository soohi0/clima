import { getWeatherIcon } from '../services/weatherApi';

function CurrentWeather({ weather }) {
  const formatDate = (timestamp) => {
    return new Date(timestamp * 1000).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="bg-white/20 backdrop-blur-md rounded-2xl p-6 text-white text-center mb-6">
      <h2 className="text-2xl font-bold mb-1">
        {weather.name}, {weather.sys.country}
      </h2>
      <p className="text-white/80 mb-4">{formatDate(weather.dt)}</p>

      <div className="flex items-center justify-center gap-4 mb-4">
        <img
          src={getWeatherIcon(weather.weather[0].icon)}
          alt={weather.weather[0].description}
          className="w-24 h-24"
        />
        <div className="text-left">
          <p className="text-6xl font-light">{Math.round(weather.main.temp)}°C</p>
          <p className="text-xl capitalize">{weather.weather[0].description}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
        <div className="bg-white/10 rounded-xl p-3">
          <p className="text-white/70 text-sm">Feels Like</p>
          <p className="text-xl font-semibold">{Math.round(weather.main.feels_like)}°C</p>
        </div>
        <div className="bg-white/10 rounded-xl p-3">
          <p className="text-white/70 text-sm">Humidity</p>
          <p className="text-xl font-semibold">{weather.main.humidity}%</p>
        </div>
        <div className="bg-white/10 rounded-xl p-3">
          <p className="text-white/70 text-sm">Wind Speed</p>
          <p className="text-xl font-semibold">{weather.wind.speed} m/s</p>
        </div>
        <div className="bg-white/10 rounded-xl p-3">
          <p className="text-white/70 text-sm">Pressure</p>
          <p className="text-xl font-semibold">{weather.main.pressure} hPa</p>
        </div>
      </div>
    </div>
  );
}

export default CurrentWeather;
