import { useState } from 'react';

function ProfilePage({ username, setUsername, postsCount, likesCount, savedCount, onRefresh, isLoading }) {
  const [isEditing, setIsEditing] = useState(false);
  const [tempUsername, setTempUsername] = useState(username);
  const [showSettings, setShowSettings] = useState(false);

  const handleSave = () => {
    if (tempUsername.trim()) {
      setUsername(tempUsername.trim());
      setIsEditing(false);
    }
  };

  const handleClearData = () => {
    if (confirm('Clear all data? This cannot be undone.')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  // 현재 시간대 정보
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const currentTime = new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: timezone
  });

  return (
    <div className="max-w-md mx-auto px-4 py-6">
      {/* Profile Card */}
      <div className="glass-card rounded-2xl p-6 mb-4">
        <div className="flex items-center gap-5">
          {/* Avatar */}
          <div className="gradient-border w-20 h-20 flex-shrink-0">
            <div className="gradient-border-inner flex items-center justify-center">
              <span className="text-white text-2xl font-bold">
                {username.charAt(0).toUpperCase()}
              </span>
            </div>
          </div>

          {/* Info */}
          <div className="flex-1">
            {isEditing ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={tempUsername}
                  onChange={(e) => setTempUsername(e.target.value)}
                  className="flex-1 px-3 py-2 bg-white/10 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                  autoFocus
                />
                <button
                  onClick={handleSave}
                  className="px-3 py-2 bg-violet-500 text-white rounded-lg text-sm font-medium"
                >
                  Save
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-xl font-semibold text-white">{username}</h2>
                <button
                  onClick={() => setIsEditing(true)}
                  className="text-white/40 hover:text-white/60"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/>
                  </svg>
                </button>
              </div>
            )}
            <p className="text-white/50 text-sm">{timezone}</p>
            <p className="text-white/50 text-sm">{currentTime}</p>
          </div>
        </div>

        {/* Stats */}
        <div className="flex justify-around mt-6 pt-6 border-t border-white/10">
          <div className="text-center">
            <p className="text-2xl font-bold text-white">{postsCount}</p>
            <p className="text-xs text-white/50 uppercase tracking-wider">Cities</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-white">{likesCount}</p>
            <p className="text-xs text-white/50 uppercase tracking-wider">Likes</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-white">{savedCount}</p>
            <p className="text-xs text-white/50 uppercase tracking-wider">Saved</p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="glass-card rounded-2xl overflow-hidden mb-4">
        <button
          onClick={onRefresh}
          disabled={isLoading || postsCount === 0}
          className="w-full flex items-center gap-4 p-4 hover:bg-white/5 transition-colors disabled:opacity-40"
        >
          <div className="w-10 h-10 rounded-xl bg-violet-500/20 flex items-center justify-center">
            <svg className={`w-5 h-5 text-violet-400 ${isLoading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
            </svg>
          </div>
          <div className="text-left flex-1">
            <p className="text-white font-medium">Refresh Weather</p>
            <p className="text-white/50 text-xs">Update all city data</p>
          </div>
          <svg className="w-5 h-5 text-white/30" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/>
          </svg>
        </button>

        <div className="h-px bg-white/10"></div>

        <button
          onClick={() => setShowSettings(!showSettings)}
          className="w-full flex items-center gap-4 p-4 hover:bg-white/5 transition-colors"
        >
          <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
            <svg className="w-5 h-5 text-white/60" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
            </svg>
          </div>
          <div className="text-left flex-1">
            <p className="text-white font-medium">Settings</p>
            <p className="text-white/50 text-xs">Manage your preferences</p>
          </div>
          <svg className={`w-5 h-5 text-white/30 transition-transform ${showSettings ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/>
          </svg>
        </button>

        {showSettings && (
          <>
            <div className="h-px bg-white/10"></div>
            <button
              onClick={handleClearData}
              className="w-full flex items-center gap-4 p-4 hover:bg-red-500/10 transition-colors"
            >
              <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center">
                <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                </svg>
              </div>
              <div className="text-left flex-1">
                <p className="text-red-400 font-medium">Clear All Data</p>
                <p className="text-white/50 text-xs">Remove cities, likes, and saved items</p>
              </div>
            </button>
          </>
        )}
      </div>

      {/* About */}
      <div className="glass-card rounded-2xl p-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
            </svg>
          </div>
          <div>
            <p className="text-white font-medium">Clima</p>
            <p className="text-white/50 text-xs">v1.0 · Powered by Open-Meteo</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;
