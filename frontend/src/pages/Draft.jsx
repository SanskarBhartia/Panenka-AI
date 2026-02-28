import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Users, Trophy, Search, X, UserPlus, Trash2 } from 'lucide-react';
import { useStore } from '../store';

const teamFlags = {
  'Argentina': '🇦🇷', 'Brazil': '🇧🇷', 'France': '🇫🇷', 'Spain': '🇪🇸', 'England': '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
  'Germany': '🇩🇪', 'Portugal': '🇵🇹', 'Netherlands': '🇳🇱', 'Belgium': '🇧🇪', 'Croatia': '🇭🇷',
  'Italy': '🇮🇹', 'Mexico': '🇲🇽', 'United States': '🇺🇸', 'Canada': '🇨🇦', 'Japan': '🇯🇵',
  'South Korea': '🇰🇷', 'Morocco': '🇲🇦', 'Senegal': '🇸🇳', 'Uruguay': '🇺🇾', 'Colombia': '🇨🇴',
  'Switzerland': '🇨🇭', 'Poland': '🇵🇱', 'Ukraine': '🇺🇦', 'Turkey': '🇹🇷', 'Scotland': '🏴󠁧󠁢󠁳󠁣󠁴󠁿',
  'Egypt': '🇪🇬', 'Iran': '🇮🇷', 'Australia': '🇦🇺', 'New Zealand': '🇳🇿', 'Saudi Arabia': '🇸🇦',
  'Qatar': '🇶🇦', 'Ghana': '🇬🇭', 'Panama': '🇵🇦', 'Ecuador': '🇪🇨', 'Ivory Coast': '🇨🇮',
  'Denmark': '🇩🇰', 'South Africa': '🇿🇦', 'Austria': '🇦🇹', 'Algeria': '🇩🇿', 'Cape Verde': '🇨🇻',
  'Paraguay': '🇵🇾', 'Peru': '🇵🇪', 'Chile': '🇨🇱', 'Norway': '🇳🇴', 'Nigeria': '🇳🇬',
  'Curaçao': '🇨🇼', 'Haiti': '🇭🇹', 'Jordan': '🇯🇴', 'Uzbekistan': '🇺🇿', 'Jamaica': '🇯🇲'
};

const positionColors = {
  'GK': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  'DEF': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  'MID': 'bg-green-500/20 text-green-400 border-green-500/30',
  'FWD': 'bg-red-500/20 text-red-400 border-red-500/30',
};

export default function Draft() {
  const { 
    user, isAuthenticated, leagues, players, selectedLeague, 
    createLeague, joinLeague, selectLeague, currentRoster,
    fetchRoster, addToRoster, removeFromRoster, fetchPlayers 
  } = useStore();
  
  const [activeTab, setActiveTab] = useState('leagues');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showPlayerModal, setShowPlayerModal] = useState(false);
  const [newLeagueName, setNewLeagueName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPosition, setFilterPosition] = useState('');

  useEffect(() => {
    if (selectedLeague && user) {
      fetchRoster(user.id, selectedLeague.id);
    }
  }, [selectedLeague, user]);

  useEffect(() => {
    fetchPlayers({ search: searchQuery, position: filterPosition });
  }, [searchQuery, filterPosition]);

  const handleCreateLeague = async () => {
    if (!newLeagueName.trim()) return;
    const result = await createLeague(newLeagueName);
    if (result.success) {
      setShowCreateModal(false);
      setNewLeagueName('');
    }
  };

  const handleJoinLeague = async (leagueId) => {
    const result = await joinLeague(leagueId);
    if (result.success) {
      const league = leagues.find(l => l.id === leagueId);
      selectLeague(league);
    }
  };

  const handleDraftPlayer = async (player) => {
    if (currentRoster.length >= 15) {
      alert('Roster is full (max 15 players)');
      return;
    }
    const result = await addToRoster(player);
    if (result.success) {
      setShowPlayerModal(false);
    }
  };

  const handleRemovePlayer = async (rosterId) => {
    await removeFromRoster(rosterId);
  };

  const rosterByPosition = {
    GK: currentRoster.filter(p => p.position === 'GK'),
    DEF: currentRoster.filter(p => p.position === 'DEF'),
    MID: currentRoster.filter(p => p.position === 'MID'),
    FWD: currentRoster.filter(p => p.position === 'FWD'),
  };

  if (!isAuthenticated) {
    return (
      <div className="text-center py-20">
        <Trophy className="mx-auto text-gray-600 mb-4" size={60} />
        <h2 className="text-2xl font-bold text-white mb-2">Sign In to Draft</h2>
        <p className="text-gray-400 mb-6">Create your account to join leagues and draft your team</p>
        <a href="/profile" className="btn-primary inline-flex items-center gap-2">
          <UserPlus size={20} /> Sign In
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl md:text-5xl font-black mb-4">
            <span className="gradient-text">DRAFT ROOM</span>
          </h1>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Join a league and build your 15-player dream team
          </p>
        </motion.div>
      </div>

      {/* Selected League Banner */}
      {selectedLeague && (
        <motion.div 
          className="glass rounded-2xl p-6 bg-gradient-to-r from-accent-green/10 to-blue-500/10 border-accent-green/30"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Trophy className="text-accent-green" size={24} />
                {selectedLeague.name}
              </h2>
              <p className="text-gray-400">
                {currentRoster.length}/15 players drafted • {selectedLeague.max_players} max players
              </p>
            </div>
            <button 
              onClick={() => setShowPlayerModal(true)}
              className="btn-primary inline-flex items-center gap-2"
            >
              <Plus size={20} /> Add Player
            </button>
          </div>
        </motion.div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-700">
        {['leagues', 'roster'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-3 font-medium transition-all ${
              activeTab === tab 
                ? 'text-accent-green border-b-2 border-accent-green' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Leagues Tab */}
      {activeTab === 'leagues' && (
        <div className="space-y-6">
          {/* Create League Button */}
          <div className="flex justify-end">
            <button 
              onClick={() => setShowCreateModal(true)}
              className="btn-primary inline-flex items-center gap-2"
            >
              <Plus size={20} /> Create League
            </button>
          </div>

          {/* Leagues Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {leagues.map((league, i) => (
              <motion.div
                key={league.id}
                className={`glass rounded-2xl p-6 card-hover cursor-pointer ${
                  selectedLeague?.id === league.id ? 'ring-2 ring-accent-green' : ''
                }`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => handleJoinLeague(league.id)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-accent-green to-blue-500 rounded-xl flex items-center justify-center">
                    <Trophy className="text-white" size={24} />
                  </div>
                  <span className="text-xs text-gray-400 bg-dark-700 px-2 py-1 rounded">
                    {league.member_count || 1}/{league.max_players}
                  </span>
                </div>
                <h3 className="font-bold text-white text-lg mb-2">{league.name}</h3>
                <p className="text-gray-400 text-sm">Created by {league.creator_name || 'Unknown'}</p>
              </motion.div>
            ))}

            {leagues.length === 0 && (
              <div className="col-span-full text-center py-12 glass rounded-2xl">
                <Users className="mx-auto text-gray-600 mb-4" size={40} />
                <h3 className="font-semibold text-white mb-2">No Leagues Yet</h3>
                <p className="text-gray-400 text-sm mb-4">Create the first league to get started!</p>
                <button 
                  onClick={() => setShowCreateModal(true)}
                  className="btn-primary"
                >
                  Create League
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Roster Tab */}
      {activeTab === 'roster' && selectedLeague && (
        <div className="space-y-6">
          {/* Roster by Position */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {['GK', 'DEF', 'MID', 'FWD'].map(position => (
              <div key={position} className="glass rounded-2xl p-4">
                <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium border mb-4 ${positionColors[position]}`}>
                  {position === 'GK' ? 'Goalkeepers' : position === 'DEF' ? 'Defenders' : position === 'MID' ? 'Midfielders' : 'Forwards'}
                  <span className="ml-2 opacity-60">({rosterByPosition[position].length})</span>
                </div>
                <div className="space-y-2">
                  <AnimatePresence>
                    {rosterByPosition[position].map((player, i) => (
                      <motion.div
                        key={player.id}
                        className="flex items-center justify-between p-3 bg-dark-700/50 rounded-lg"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{teamFlags[player.team] || '⚽'}</span>
                          <div>
                            <div className="font-medium text-white text-sm">{player.name}</div>
                            <div className="text-xs text-gray-400">{player.team}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`font-bold ${
                            player.rating >= 85 ? 'text-accent-green' : 
                            player.rating >= 80 ? 'text-yellow-400' : 'text-gray-400'
                          }`}>
                            {player.rating}
                          </span>
                          <button 
                            onClick={() => handleRemovePlayer(player.id)}
                            className="text-gray-500 hover:text-red-400 transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  {rosterByPosition[position].length === 0 && (
                    <p className="text-gray-500 text-sm text-center py-4">No {position} drafted</p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Roster Stats */}
          <div className="glass rounded-2xl p-6">
            <h3 className="font-bold text-white mb-4">Team Statistics</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-dark-700/50 rounded-xl">
                <div className="text-2xl font-black text-accent-green">{currentRoster.length}</div>
                <div className="text-gray-400 text-sm">Players</div>
              </div>
              <div className="text-center p-4 bg-dark-700/50 rounded-xl">
                <div className="text-2xl font-black text-white">
                  {currentRoster.length > 0 
                    ? Math.round(currentRoster.reduce((sum, p) => sum + p.rating, 0) / currentRoster.length)
                    : 0}
                </div>
                <div className="text-gray-400 text-sm">Avg Rating</div>
              </div>
              <div className="text-center p-4 bg-dark-700/50 rounded-xl">
                <div className="text-2xl font-black text-yellow-400">
                  {currentRoster.filter(p => p.rating >= 85).length}
                </div>
                <div className="text-gray-400 text-sm">Star Players</div>
              </div>
              <div className="text-center p-4 bg-dark-700/50 rounded-xl">
                <div className="text-2xl font-black text-blue-400">
                  {new Set(currentRoster.map(p => p.team)).size}
                </div>
                <div className="text-gray-400 text-sm">Nations</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'roster' && !selectedLeague && (
        <div className="text-center py-12 glass rounded-2xl">
          <Trophy className="mx-auto text-gray-600 mb-4" size={40} />
          <h3 className="font-semibold text-white mb-2">Join a League First</h3>
          <p className="text-gray-400 text-sm mb-4">Select a league to view and manage your roster</p>
          <button onClick={() => setActiveTab('leagues')} className="btn-primary">
            Browse Leagues
          </button>
        </div>
      )}

      {/* Create League Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowCreateModal(false)}
          >
            <motion.div
              className="glass rounded-2xl p-6 w-full max-w-md"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white">Create New League</h2>
                <button onClick={() => setShowCreateModal(false)} className="text-gray-400 hover:text-white">
                  <X size={24} />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-gray-400 text-sm mb-2">League Name</label>
                  <input
                    type="text"
                    value={newLeagueName}
                    onChange={(e) => setNewLeagueName(e.target.value)}
                    placeholder="e.g., World Cup Champions"
                    className="w-full bg-dark-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-accent-green focus:outline-none"
                  />
                </div>
                <button 
                  onClick={handleCreateLeague}
                  className="w-full btn-primary"
                >
                  Create League
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Player Selection Modal */}
      <AnimatePresence>
        {showPlayerModal && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowPlayerModal(false)}
          >
            <motion.div
              className="glass rounded-2xl p-6 w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-white">Select Player</h2>
                <button onClick={() => setShowPlayerModal(false)} className="text-gray-400 hover:text-white">
                  <X size={24} />
                </button>
              </div>

              {/* Search & Filters */}
              <div className="flex gap-2 mb-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search players..."
                    className="w-full bg-dark-700 border border-gray-600 rounded-lg pl-10 pr-4 py-2 text-white focus:border-accent-green focus:outline-none"
                  />
                </div>
                <select
                  value={filterPosition}
                  onChange={(e) => setFilterPosition(e.target.value)}
                  className="bg-dark-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:border-accent-green focus:outline-none"
                >
                  <option value="">All Positions</option>
                  <option value="GK">GK</option>
                  <option value="DEF">DEF</option>
                  <option value="MID">MID</option>
                  <option value="FWD">FWD</option>
                </select>
              </div>

              {/* Players List */}
              <div className="flex-1 overflow-y-auto space-y-2">
                {players.filter(p => !currentRoster.some(r => r.player_id === p.id)).slice(0, 50).map((player, i) => (
                  <motion.div
                    key={player.id}
                    className="flex items-center justify-between p-3 bg-dark-700/50 rounded-lg hover:bg-dark-600/50 transition-colors"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.02 }}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{teamFlags[player.team] || '⚽'}</span>
                      <div>
                        <div className="font-medium text-white">{player.name}</div>
                        <div className="text-xs text-gray-400">{player.team} • {player.position}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`font-bold ${
                        player.rating >= 85 ? 'text-accent-green' : 
                        player.rating >= 80 ? 'text-yellow-400' : 'text-gray-400'
                      }`}>
                        {player.rating}
                      </span>
                      <button
                        onClick={() => handleDraftPlayer(player)}
                        className="btn-primary py-1 px-3 text-sm"
                      >
                        Add
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

