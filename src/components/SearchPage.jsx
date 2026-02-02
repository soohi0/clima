import { useState } from 'react';

const popularCities = [
  { name: 'Seoul', country: 'KR', emoji: '🇰🇷' },
  { name: 'Tokyo', country: 'JP', emoji: '🇯🇵' },
  { name: 'New York', country: 'US', emoji: '🇺🇸' },
  { name: 'London', country: 'GB', emoji: '🇬🇧' },
  { name: 'Paris', country: 'FR', emoji: '🇫🇷' },
  { name: 'Sydney', country: 'AU', emoji: '🇦🇺' },
  { name: 'Dubai', country: 'AE', emoji: '🇦🇪' },
  { name: 'Singapore', country: 'SG', emoji: '🇸🇬' },
  { name: 'Bangkok', country: 'TH', emoji: '🇹🇭' },
  { name: 'Los Angeles', country: 'US', emoji: '🇺🇸' },
  { name: 'Berlin', country: 'DE', emoji: '🇩🇪' },
  { name: 'Rome', country: 'IT', emoji: '🇮🇹' },
];

function SearchPage({ onSearch, isLoading, error, recentCities }) {
  const [query, setQuery] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
      setQuery('');
    }
  };

  const filteredCities = popularCities.filter(
    city => !recentCities.some(rc => rc.toLowerCase() === city.name.toLowerCase())
  );

  return (
    <div className="max-w-md mx-auto px-4 py-6">
      {/* Search Input */}
      <form onSubmit={handleSubmit} className="mb-6">
        <div className="relative">
          <svg
            className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
          </svg>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search cities..."
            className="w-full pl-12 pr-4 py-4 glass-card rounded-2xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
            disabled={isLoading}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/60"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"/>
              </svg>
            </button>
          )}
        </div>
        {error && <p className="text-red-400 text-sm mt-3 px-1">{error}</p>}
      </form>

      {/* Recent Cities */}
      {recentCities.length > 0 && (
        <div className="mb-8">
          <h3 className="text-sm font-medium text-white/50 uppercase tracking-wider mb-3">Your Cities</h3>
          <div className="flex flex-wrap gap-2">
            {recentCities.map((city) => (
              <span
                key={city}
                className="px-4 py-2 glass-card rounded-full text-sm text-white/80"
              >
                {city}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Popular Cities */}
      <div>
        <h3 className="text-sm font-medium text-white/50 uppercase tracking-wider mb-3">Discover</h3>
        <div className="grid grid-cols-2 gap-3">
          {filteredCities.map((city) => (
            <button
              key={city.name}
              onClick={() => onSearch(city.name)}
              disabled={isLoading}
              className="glass-card rounded-xl p-4 hover:bg-white/15 transition-all text-left disabled:opacity-50 hover-lift"
            >
              <span className="text-2xl mb-2 block">{city.emoji}</span>
              <p className="font-medium text-white">{city.name}</p>
              <p className="text-xs text-white/50">{city.country}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Loading Overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="glass-card rounded-2xl p-6 flex items-center gap-4">
            <svg className="animate-spin h-6 w-6 text-violet-400" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
            </svg>
            <span className="text-white font-medium">Adding city...</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default SearchPage;
