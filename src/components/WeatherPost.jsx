import { useState } from 'react';
import { getWeatherIcon, getActionRecommendations } from '../services/weatherApi';

function WeatherPost({ weather, forecast, isLiked, isSaved, onDelete, onLike, onSave, onShare, username }) {
  const [showDetails, setShowDetails] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const getWeatherBackground = (weatherMain) => {
    const main = weatherMain.toLowerCase();
    if (main.includes('clear')) return 'weather-clear';
    if (main.includes('cloud')) return 'weather-clouds';
    if (main.includes('rain') || main.includes('drizzle')) return 'weather-rain';
    if (main.includes('snow')) return 'weather-snow';
    if (main.includes('thunder')) return 'weather-thunder';
    if (main.includes('fog') || main.includes('mist')) return 'weather-fog';
    return 'weather-clear';
  };

  // 현재 시간을 사용자 로컬 시간대로 표시
  const getLocalTime = () => {
    const now = new Date();
    return now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
    });
  };

  const getLocalDate = () => {
    const now = new Date();
    return now.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
    });
  };

  const recommendations = getActionRecommendations(weather);
  const hourlyData = forecast?.list?.slice(0, 6) || [];

  return (
    <article className="glass-card rounded-2xl overflow-hidden hover-lift">
      {/* Header */}
      <header className="flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <div className="gradient-border w-12 h-12">
            <div className="gradient-border-inner flex items-center justify-center">
              <span className="text-white text-sm font-bold">{weather.sys.country}</span>
            </div>
          </div>
          <div>
            <p className="font-semibold text-white">{weather.name}</p>
            <p className="text-xs text-white/60">{getLocalDate()} · {getLocalTime()}</p>
          </div>
        </div>
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="text-white/60 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M6 10a2 2 0 11-4 0 2 2 0 014 0zM12 10a2 2 0 11-4 0 2 2 0 014 0zM16 12a2 2 0 100-4 2 2 0 000 4z" />
            </svg>
          </button>

          {showMenu && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)}></div>
              <div className="absolute right-0 top-full mt-2 w-44 glass-card rounded-xl py-2 z-20">
                <button
                  onClick={() => { onShare(); setShowMenu(false); }}
                  className="w-full px-4 py-2.5 text-left text-sm text-white/80 hover:text-white hover:bg-white/10 flex items-center gap-3 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"/>
                  </svg>
                  Share
                </button>
                <button
                  onClick={() => { onDelete(); setShowMenu(false); }}
                  className="w-full px-4 py-2.5 text-left text-sm text-red-400 hover:text-red-300 hover:bg-white/10 flex items-center gap-3 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                  </svg>
                  Remove
                </button>
              </div>
            </>
          )}
        </div>
      </header>

      {/* Weather Display */}
      <div className={`${getWeatherBackground(weather.weather[0].main)} relative overflow-hidden`}>
        <div className="px-6 py-8 text-center text-white relative z-10">
          <img
            src={getWeatherIcon(weather.weather[0].icon)}
            alt={weather.weather[0].description}
            className="w-24 h-24 mx-auto drop-shadow-2xl"
          />
          <p className="text-6xl font-light mt-2">{Math.round(weather.main.temp)}°</p>
          <p className="text-lg capitalize mt-1 opacity-90">{weather.weather[0].description}</p>

          {/* Stats */}
          <div className="flex justify-center gap-6 mt-6 text-sm">
            <div className="text-center">
              <p className="opacity-70">Feels like</p>
              <p className="font-medium">{Math.round(weather.main.feels_like)}°</p>
            </div>
            <div className="text-center">
              <p className="opacity-70">Humidity</p>
              <p className="font-medium">{weather.main.humidity}%</p>
            </div>
            <div className="text-center">
              <p className="opacity-70">Wind</p>
              <p className="font-medium">{weather.wind.speed} m/s</p>
            </div>
          </div>
        </div>
      </div>

      {/* Hourly Forecast */}
      {hourlyData.length > 0 && (
        <div className="px-4 py-3 border-t border-white/10">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {hourlyData.map((item, index) => (
              <div key={item.dt} className="flex-shrink-0 text-center px-2 py-1 rounded-lg bg-white/5">
                <p className="text-[10px] text-white/50">
                  {index === 0 ? 'Now' : new Date(item.dt * 1000).getHours() + ':00'}
                </p>
                <img src={getWeatherIcon(item.weather[0].icon)} alt="" className="w-8 h-8 mx-auto" />
                <p className="text-xs font-medium text-white">{Math.round(item.main.temp)}°</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="p-4 border-t border-white/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onLike}
              className="p-2 rounded-xl hover:bg-white/10 transition-all active:scale-90"
            >
              {isLiked ? (
                <svg className="w-6 h-6 text-rose-500" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                </svg>
              ) : (
                <svg className="w-6 h-6 text-white/60" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
                </svg>
              )}
            </button>
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="p-2 rounded-xl hover:bg-white/10 transition-colors"
            >
              <svg className="w-6 h-6 text-white/60" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
            </button>
            <button
              onClick={onShare}
              className="p-2 rounded-xl hover:bg-white/10 transition-colors"
            >
              <svg className="w-6 h-6 text-white/60" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"/>
              </svg>
            </button>
          </div>
          <button
            onClick={onSave}
            className="p-2 rounded-xl hover:bg-white/10 transition-all active:scale-90"
          >
            {isSaved ? (
              <svg className="w-6 h-6 text-amber-400" fill="currentColor" viewBox="0 0 24 24">
                <path d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/>
              </svg>
            ) : (
              <svg className="w-6 h-6 text-white/60" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/>
              </svg>
            )}
          </button>
        </div>

        {/* Caption */}
        <p className="text-sm text-white/80 mt-3">
          <span className="font-semibold text-white">{username}</span>{' '}
          {Math.round(weather.main.temp)}°C with {weather.weather[0].description}.
          {recommendations[0] && ` ${recommendations[0].icon} ${recommendations[0].text}`}
        </p>

        {/* Details */}
        {showDetails && recommendations.length > 0 && (
          <div className="mt-4 pt-4 border-t border-white/10">
            <p className="text-xs text-white/50 mb-3 uppercase tracking-wider">Recommendations</p>
            <div className="space-y-2">
              {recommendations.map((rec, index) => (
                <div key={index} className="flex items-center gap-3 text-sm text-white/70 bg-white/5 rounded-lg px-3 py-2">
                  <span>{rec.icon}</span>
                  <span>{rec.text}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

export default WeatherPost;
