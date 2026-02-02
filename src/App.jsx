import { useState, useEffect } from 'react';
import WeatherPost from './components/WeatherPost';
import SearchPage from './components/SearchPage';
import LikesPage from './components/LikesPage';
import ProfilePage from './components/ProfilePage';
import { getWeatherByCity, getForecastByCity } from './services/weatherApi';

function App() {
  const [posts, setPosts] = useState([]);
  const [likedPosts, setLikedPosts] = useState([]);
  const [savedPosts, setSavedPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchInput, setSearchInput] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [currentPage, setCurrentPage] = useState('home');
  const [username, setUsername] = useState('weather_lover');
  const [initialized, setInitialized] = useState(false);

  // localStorage에서 데이터 로드
  useEffect(() => {
    const savedLikes = localStorage.getItem('clima_likes');
    const savedBookmarks = localStorage.getItem('clima_saved');
    const savedUsername = localStorage.getItem('clima_username');
    const savedPostsCities = localStorage.getItem('clima_posts');
    const savedPage = localStorage.getItem('clima_currentPage');

    if (savedLikes) setLikedPosts(JSON.parse(savedLikes));
    if (savedBookmarks) setSavedPosts(JSON.parse(savedBookmarks));
    if (savedUsername) setUsername(savedUsername);
    if (savedPage) setCurrentPage(savedPage);

    if (savedPostsCities) {
      const cities = JSON.parse(savedPostsCities);
      const loadCities = async () => {
        for (const city of cities) {
          await handleSearch(city, true);
        }
        setInitialized(true);
      };
      loadCities();
    } else {
      setInitialized(true);
    }
  }, []);

  // 좋아요 저장
  useEffect(() => {
    if (initialized) {
      localStorage.setItem('clima_likes', JSON.stringify(likedPosts));
    }
  }, [likedPosts, initialized]);

  // 북마크 저장
  useEffect(() => {
    if (initialized) {
      localStorage.setItem('clima_saved', JSON.stringify(savedPosts));
    }
  }, [savedPosts, initialized]);

  // 사용자명 저장
  useEffect(() => {
    if (initialized) {
      localStorage.setItem('clima_username', username);
    }
  }, [username, initialized]);

  // 포스트 도시 목록 저장
  useEffect(() => {
    if (initialized) {
      const cities = posts.map(p => p.weather.name);
      localStorage.setItem('clima_posts', JSON.stringify(cities));
    }
  }, [posts, initialized]);

  // 현재 페이지 저장
  useEffect(() => {
    if (initialized) {
      localStorage.setItem('clima_currentPage', currentPage);
    }
  }, [currentPage, initialized]);

  const handleSearch = async (city, silent = false) => {
    if (!city.trim()) return;

    if (!silent) {
      setIsLoading(true);
      setError(null);
    }

    try {
      const [weatherData, forecastData] = await Promise.all([
        getWeatherByCity(city),
        getForecastByCity(city),
      ]);

      setPosts(prev => {
        const exists = prev.some(
          (post) => post.weather.name.toLowerCase() === weatherData.name.toLowerCase()
        );
        if (exists) return prev;
        return [{ weather: weatherData, forecast: forecastData, id: Date.now() + Math.random() }, ...prev];
      });

      if (!silent) {
        setSearchInput('');
        setShowSearch(false);
      }
    } catch (err) {
      if (!silent) setError(err.message);
    } finally {
      if (!silent) setIsLoading(false);
    }
  };

  const handleDelete = (id) => {
    const post = posts.find(p => p.id === id);
    if (post) {
      setLikedPosts(prev => prev.filter(name => name !== post.weather.name));
      setSavedPosts(prev => prev.filter(name => name !== post.weather.name));
    }
    setPosts(posts.filter((post) => post.id !== id));
  };

  const handleLike = (cityName) => {
    setLikedPosts(prev => {
      if (prev.includes(cityName)) {
        return prev.filter(name => name !== cityName);
      }
      return [...prev, cityName];
    });
  };

  const handleSave = (cityName) => {
    setSavedPosts(prev => {
      if (prev.includes(cityName)) {
        return prev.filter(name => name !== cityName);
      }
      return [...prev, cityName];
    });
  };

  const handleShare = async (weather) => {
    const shareData = {
      title: `Weather in ${weather.name}`,
      text: `It's ${Math.round(weather.main.temp)}°C in ${weather.name} - ${weather.weather[0].description}`,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(
          `${shareData.title}\n${shareData.text}\n${shareData.url}`
        );
        alert('Copied to clipboard!');
      }
    } catch (err) {
      console.log('Share failed:', err);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleSearch(searchInput);
  };

  // 수정된 refreshAllPosts - 기존 도시 데이터만 갱신
  const refreshAllPosts = async () => {
    if (posts.length === 0) return;

    setIsLoading(true);
    const updatedPosts = [];

    for (const post of posts) {
      try {
        const [weatherData, forecastData] = await Promise.all([
          getWeatherByCity(post.weather.name),
          getForecastByCity(post.weather.name),
        ]);
        updatedPosts.push({
          weather: weatherData,
          forecast: forecastData,
          id: post.id,
        });
      } catch (err) {
        // 실패하면 기존 데이터 유지
        updatedPosts.push(post);
      }
    }

    setPosts(updatedPosts);
    setIsLoading(false);
  };

  const getLikedPostsData = () => {
    return posts.filter(p => likedPosts.includes(p.weather.name));
  };

  const getSavedPostsData = () => {
    return posts.filter(p => savedPosts.includes(p.weather.name));
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'search':
        return (
          <SearchPage
            onSearch={handleSearch}
            isLoading={isLoading}
            error={error}
            recentCities={posts.map(p => p.weather.name)}
          />
        );
      case 'likes':
        return (
          <LikesPage
            likedPosts={getLikedPostsData()}
            savedPosts={getSavedPostsData()}
            onUnlike={handleLike}
            onUnsave={handleSave}
          />
        );
      case 'profile':
        return (
          <ProfilePage
            username={username}
            setUsername={setUsername}
            postsCount={posts.length}
            likesCount={likedPosts.length}
            savedCount={savedPosts.length}
            onRefresh={refreshAllPosts}
            isLoading={isLoading}
          />
        );
      default:
        return renderHome();
    }
  };

  const renderHome = () => (
    <>
      {/* Search Modal */}
      {showSearch && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowSearch(false)}></div>
          <div className="relative w-full max-w-md glass-card rounded-2xl p-6">
            <form onSubmit={handleSubmit}>
              <div className="flex gap-3">
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Enter city name..."
                  className="flex-1 px-4 py-3 bg-white/10 rounded-xl text-white placeholder-white/50 border border-white/20 focus:outline-none focus:border-white/40"
                  autoFocus
                  disabled={isLoading}
                />
                <button
                  type="submit"
                  disabled={isLoading || !searchInput.trim()}
                  className="px-6 py-3 bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white rounded-xl font-medium disabled:opacity-50 hover:opacity-90 transition-opacity"
                >
                  {isLoading ? '...' : 'Add'}
                </button>
              </div>
              {error && <p className="text-red-400 text-sm mt-3">{error}</p>}
            </form>

            {/* Quick Add */}
            <div className="mt-4 flex flex-wrap gap-2">
              {['Seoul', 'Tokyo', 'New York', 'London'].map((city) => {
                const isAdded = posts.some(p => p.weather.name.toLowerCase() === city.toLowerCase());
                return (
                  <button
                    key={city}
                    onClick={() => !isAdded && handleSearch(city)}
                    disabled={isLoading || isAdded}
                    className={`px-3 py-1.5 rounded-full text-sm transition-all ${
                      isAdded
                        ? 'bg-white/5 text-white/30'
                        : 'bg-white/10 text-white/80 hover:bg-white/20'
                    }`}
                  >
                    {city}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Feed */}
      <main className="py-4 px-4">
        {posts.length === 0 ? (
          <div className="max-w-md mx-auto text-center py-20">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full glass-card flex items-center justify-center">
              <svg className="w-12 h-12 text-white/40" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15a4.5 4.5 0 004.5 4.5H18a3.75 3.75 0 001.332-7.257 3 3 0 00-3.758-3.848 5.25 5.25 0 00-10.233 2.33A4.502 4.502 0 002.25 15z"/>
              </svg>
            </div>
            <h3 className="text-2xl font-semibold text-white mb-3">Start Tracking Weather</h3>
            <p className="text-white/60 mb-6">Add cities to see their weather conditions</p>
            <button
              onClick={() => setShowSearch(true)}
              className="px-8 py-3 bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity"
            >
              Add Your First City
            </button>
          </div>
        ) : (
          <div className="max-w-md mx-auto space-y-4">
            {posts.map((post) => (
              <WeatherPost
                key={post.id}
                weather={post.weather}
                forecast={post.forecast}
                isLiked={likedPosts.includes(post.weather.name)}
                isSaved={savedPosts.includes(post.weather.name)}
                onDelete={() => handleDelete(post.id)}
                onLike={() => handleLike(post.weather.name)}
                onSave={() => handleSave(post.weather.name)}
                onShare={() => handleShare(post.weather)}
                username={username}
              />
            ))}
          </div>
        )}
      </main>
    </>
  );

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="sticky top-0 z-40 glass-card border-b border-white/10">
        <div className="max-w-md mx-auto px-4 h-16 flex items-center justify-between">
          <button onClick={() => setCurrentPage('home')} className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
              </svg>
            </div>
            <h1 className="text-xl font-bold text-white">Clima</h1>
          </button>

          {currentPage === 'home' && (
            <div className="flex items-center gap-2">
              <button
                onClick={refreshAllPosts}
                disabled={isLoading || posts.length === 0}
                className="p-2.5 rounded-xl glass-card hover:bg-white/10 transition-colors disabled:opacity-30"
                title="Refresh"
              >
                <svg className={`w-5 h-5 text-white ${isLoading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
                </svg>
              </button>
              <button
                onClick={() => setShowSearch(true)}
                className="p-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 hover:opacity-90 transition-opacity"
              >
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4"/>
                </svg>
              </button>
            </div>
          )}
        </div>
      </header>

      {renderPage()}

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 glass-card border-t border-white/10">
        <div className="max-w-md mx-auto px-6 h-16 flex items-center justify-around">
          <button
            onClick={() => setCurrentPage('home')}
            className={`flex flex-col items-center gap-1 transition-colors ${
              currentPage === 'home' ? 'text-white' : 'text-white/40'
            }`}
          >
            <svg className="w-6 h-6" fill={currentPage === 'home' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15a4.5 4.5 0 004.5 4.5H18a3.75 3.75 0 001.332-7.257 3 3 0 00-3.758-3.848 5.25 5.25 0 00-10.233 2.33A4.502 4.502 0 002.25 15z"/>
            </svg>
            <span className="text-[10px] font-medium">Home</span>
          </button>

          <button
            onClick={() => setCurrentPage('search')}
            className={`flex flex-col items-center gap-1 transition-colors ${
              currentPage === 'search' ? 'text-white' : 'text-white/40'
            }`}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
            <span className="text-[10px] font-medium">Explore</span>
          </button>

          <button
            onClick={() => setCurrentPage('likes')}
            className={`flex flex-col items-center gap-1 transition-colors ${
              currentPage === 'likes' ? 'text-white' : 'text-white/40'
            }`}
          >
            <svg className="w-6 h-6" fill={currentPage === 'likes' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"/>
            </svg>
            <span className="text-[10px] font-medium">Saved</span>
          </button>

          <button
            onClick={() => setCurrentPage('profile')}
            className={`flex flex-col items-center gap-1 transition-colors ${
              currentPage === 'profile' ? 'text-white' : 'text-white/40'
            }`}
          >
            <div className={`w-6 h-6 rounded-full bg-gradient-to-br from-violet-400 to-fuchsia-500 flex items-center justify-center text-[10px] font-bold text-white ${
              currentPage === 'profile' ? 'ring-2 ring-white ring-offset-2 ring-offset-[#1a1a2e]' : ''
            }`}>
              {username.charAt(0).toUpperCase()}
            </div>
            <span className="text-[10px] font-medium">Profile</span>
          </button>
        </div>
      </nav>
    </div>
  );
}

export default App;
