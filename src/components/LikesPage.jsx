import { useState } from 'react';
import { getWeatherIcon } from '../services/weatherApi';

function LikesPage({ likedPosts, savedPosts, onUnlike, onUnsave }) {
  const [activeTab, setActiveTab] = useState('likes');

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

  const currentPosts = activeTab === 'likes' ? likedPosts : savedPosts;
  const handleAction = activeTab === 'likes' ? onUnlike : onUnsave;

  return (
    <div className="max-w-md mx-auto">
      {/* Tabs */}
      <div className="flex glass-card mx-4 mt-4 rounded-xl p-1">
        <button
          onClick={() => setActiveTab('likes')}
          className={`flex-1 py-3 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'likes'
              ? 'bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white'
              : 'text-white/60 hover:text-white'
          }`}
        >
          <div className="flex items-center justify-center gap-2">
            <svg className="w-4 h-4" fill={activeTab === 'likes' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
            </svg>
            Liked ({likedPosts.length})
          </div>
        </button>
        <button
          onClick={() => setActiveTab('saved')}
          className={`flex-1 py-3 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'saved'
              ? 'bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white'
              : 'text-white/60 hover:text-white'
          }`}
        >
          <div className="flex items-center justify-center gap-2">
            <svg className="w-4 h-4" fill={activeTab === 'saved' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/>
            </svg>
            Saved ({savedPosts.length})
          </div>
        </button>
      </div>

      {/* Content */}
      <div className="p-4">
        {currentPosts.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full glass-card flex items-center justify-center">
              {activeTab === 'likes' ? (
                <svg className="w-10 h-10 text-white/30" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
                </svg>
              ) : (
                <svg className="w-10 h-10 text-white/30" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/>
                </svg>
              )}
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">
              No {activeTab === 'likes' ? 'Liked' : 'Saved'} Cities
            </h3>
            <p className="text-sm text-white/50">
              {activeTab === 'likes'
                ? 'Tap the heart on cities you love'
                : 'Bookmark cities for quick access'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {currentPosts.map((post) => (
              <div
                key={post.weather.name}
                className={`${getWeatherBackground(post.weather.weather[0].main)} rounded-2xl relative overflow-hidden group hover-lift`}
              >
                <div className="p-4 text-center text-white">
                  <img
                    src={getWeatherIcon(post.weather.weather[0].icon)}
                    alt=""
                    className="w-12 h-12 mx-auto"
                  />
                  <p className="text-3xl font-light">{Math.round(post.weather.main.temp)}°</p>
                  <p className="text-sm font-medium mt-1">{post.weather.name}</p>
                  <p className="text-xs opacity-70">{post.weather.sys.country}</p>
                </div>

                {/* Hover overlay */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <button
                    onClick={() => handleAction(post.weather.name)}
                    className="p-3 rounded-full bg-white/20 hover:bg-white/30 transition-colors"
                  >
                    {activeTab === 'likes' ? (
                      <svg className="w-6 h-6 text-rose-400" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                      </svg>
                    ) : (
                      <svg className="w-6 h-6 text-amber-400" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/>
                      </svg>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default LikesPage;
