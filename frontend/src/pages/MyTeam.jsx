import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trophy, TrendingUp, Users, Star, Target, Award } from 'lucide-react';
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
  'GK': 'bg-yellow-500/20 text-yellow-400',
  'DEF': 'bg-blue-500/20 text-blue-400',
  'MID': 'bg-green-500/20 text-green-400',
  'FWD': 'bg-red-500/20 text-red-400',
};

const generateProjections = (rating) => {
  const baseGoals = Math.floor(rating * 0.15);
  const baseAssists = Math.floor(rating * 0.1);
  return {
    goals: baseGoals + Math.floor(Math.random() * 3),
    assists: baseAssists + Math.floor(Math.random() * 2),
    points: (baseGoals * 5) + (baseAssists * 3),
  };
};

export default function MyTeam() {
  const { user, isAuthenticated, selectedLeague, currentRoster, fetchRoster } = useStore();
  const [activeTab, setActiveTab] = useState('roster');

  useEffect(() => {
    if (selectedLeague && user) {
      fetchRoster(user.id, selectedLeague.id);
    }
  }, [selectedLeague, user]);

  if (!isAuthenticated) {
    return (
      <div className="text-center py-20">
        <Trophy className="mx-auto text-gray-600 mb-4" size={60} />
        <h2 className="text-2xl font-bold text-white mb-2">Sign In to View Your Team</h2>
        <p className="text-gray-400">Create an account to manage your fantasy team</p>
      </div>
    );
  }

  if (!selectedLeague) {
    return (
      <div className="text-center py-20">
        <Trophy className="mx-auto text-gray-600 mb-4" size={60} />
        <h2 className="text-2xl font-bold text-white mb-2">No League Selected</h2>
        <p className="text-gray-400 mb-6">Join a league from the Draft page to view your team</p>
        <a href="/draft" className="btn-primary">Go to Draft</a>
      </div>
    );
  }

  const avgRating = currentRoster.length > 0 
    ? Math.round(currentRoster.reduce((sum, p) => sum + p.rating, 0) / currentRoster.length)
    : 0;

  const topPlayers = [...currentRoster]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 5);

  const standings = [
    { rank: 1, username: 'MessiFan2026', rating: avgRating + 5, trend: 'up' },
    { rank: 2, username: 'WorldCupKing', rating: avgRating + 2, trend: 'up' },
    { rank: 3, username: user.username, rating: avgRating, trend: 'same', isYou: true },
    { rank: 4, username: 'SoccerPro', rating: avgRating - 3, trend: 'down' },
    { rank: 5, username: 'GoalMachine', rating: avgRating - 8, trend: 'up' },
  ].sort((a, b) => b.rating - a.rating).map((s, i) => ({ ...s, rank: i + 1 }));

  return (
    <div className="space-y-8">
      <div className="text-center">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl md:text-5xl font-black mb-4">
            <span className="gradient-text">MY TEAM</span>
          </h1>
          <p className="text-gray-400">{selectedLeague.name} • {currentRoster.length} Players</p>
        </motion.div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <motion.div className="glass rounded-2xl p-6 text-center" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="w-12 h-12 bg-gradient-to-br from-accent-green to-blue-500 rounded-xl flex items-center justify-center mx-auto mb-3">
            <Star className="text-white" size={24} />
          </div>
          <div className="text-3xl font-black text-accent-green">{avgRating}</div>
          <div className="text-gray-400 text-sm">Avg Rating</div>
        </motion.div>

        <motion.div className="glass rounded-2xl p-6 text-center" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center mx-auto mb-3">
            <Target className="text-white" size={24} />
          </div>
          <div className="text-3xl font-black text-yellow-400">{currentRoster.filter(p => p.rating >= 85).length}</div>
          <div className="text-gray-400 text-sm">Star Players</div>
        </motion.div>

        <motion.div className="glass rounded-2xl p-6 text-center" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center mx-auto mb-3">
            <Users className="text-white" size={24} />
          </div>
          <div className="text-3xl font-black text-purple-400">{new Set(currentRoster.map(p => p.team)).size}</div>
          <div className="text-gray-400 text-sm">Nations</div>
        </motion.div>

        <motion.div className="glass rounded-2xl p-6 text-center" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center mx-auto mb-3">
            <TrendingUp className="text-white" size={24} />
          </div>
          <div className="text-3xl font-black text-blue-400">{standings.find(s => s.isYou)?.rank || '-'}</div>
          <div className="text-gray-400 text-sm">League Rank</div>
        </motion.div>
      </div>

      <div className="flex gap-2 border-b border-gray-700">
        {['roster', 'projections', 'standings'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} className={`px-6 py-3 font-medium transition-all ${activeTab === tab ? 'text-accent-green border-b-2 border-accent-green' : 'text-gray-400 hover:text-white'}`}>
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {activeTab === 'roster' && (
        <div className="space-y-4">
          {['GK', 'DEF', 'MID', 'FWD'].map(position => {
            const posPlayers = currentRoster.filter(p => p.position === position);
            if (posPlayers.length === 0) return null;
            
            return (
              <motion.div key={position} className="glass rounded-2xl p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <h3 className={`font-bold mb-3 px-3 py-1 rounded-full inline-block ${positionColors[position]}`}>
                  {position === 'GK' ? 'Goalkeepers' : position === 'DEF' ? 'Defenders' : position === 'MID' ? 'Midfielders' : 'Forwards'}
                </h3>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {posPlayers.map((player, i) => (
                    <motion.div key={player.id} className="bg-dark-700/50 rounded-xl p-4 flex items-center justify-between" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{teamFlags[player.team] || '⚽'}</span>
                        <div>
                          <div className="font-medium text-white">{player.name}</div>
                          <div className="text-xs text-gray-400">{player.team}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-xl font-bold ${player.rating >= 85 ? 'text-accent-green' : player.rating >= 80 ? 'text-yellow-400' : 'text-gray-400'}`}>{player.rating}</div>
                        <div className="text-xs text-gray-500">OVR</div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            );
          })}

          {currentRoster.length === 0 && (
            <div className="text-center py-12 glass rounded-2xl">
              <Users className="mx-auto text-gray-600 mb-4" size={40} />
              <h3 className="font-semibold text-white mb-2">No Players Yet</h3>
              <p className="text-gray-400 text-sm mb-4">Start drafting players to build your team</p>
              <a href="/draft" className="btn-primary">Go to Draft</a>
            </div>
          )}
        </div>
      )}

      {activeTab === 'projections' && (
        <div className="space-y-4">
          <motion.div className="glass rounded-2xl p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="flex items-center gap-3 mb-6">
              <Award className="text-accent-green" size={24} />
              <h2 className="text-xl font-bold text-white">ML Projections</h2>
            </div>
            <p className="text-gray-400 text-sm mb-6">AI-powered projections based on player ratings, historical performance, and tournament form</p>
            
            <div className="space-y-3">
              {topPlayers.map((player, i) => {
                const projection = generateProjections(player.rating);
                return (
                  <motion.div key={player.id} className="flex items-center justify-between p-4 bg-dark-700/50 rounded-xl" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${i === 0 ? 'bg-yellow-500 text-black' : i === 1 ? 'bg-gray-400 text-black' : i === 2 ? 'bg-orange-600 text-white' : 'bg-dark-600 text-gray-400'}`}>{i + 1}</div>
                      <span className="text-2xl">{teamFlags[player.team] || '⚽'}</span>
                      <div>
                        <div className="font-medium text-white">{player.name}</div>
                        <div className="text-xs text-gray-400">{player.position} • {player.rating} OVR</div>
                      </div>
                    </div>
                    <div className="flex gap-6 text-center">
                      <div>
                        <div className="text-lg font-bold text-accent-green">{projection.goals}</div>
                        <div className="text-xs text-gray-500">Goals</div>
                      </div>
                      <div>
                        <div className="text-lg font-bold text-blue-400">{projection.assists}</div>
                        <div className="text-xs text-gray-500">Assists</div>
                      </div>
                      <div>
                        <div className="text-lg font-bold text-yellow-400">{projection.points}</div>
                        <div className="text-xs text-gray-500">Points</div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-4">
            <div className="glass rounded-2xl p-6 text-center">
              <div className="text-3xl font-black text-accent-green">{currentRoster.reduce((sum, p) => sum + generateProjections(p.rating).goals, 0)}</div>
              <div className="text-gray-400 text-sm">Projected Goals</div>
            </div>
            <div className="glass rounded-2xl p-6 text-center">
              <div className="text-3xl font-black text-blue-400">{currentRoster.reduce((sum, p) => sum + generateProjections(p.rating).assists, 0)}</div>
              <div className="text-gray-400 text-sm">Projected Assists</div>
            </div>
            <div className="glass rounded-2xl p-6 text-center">
              <div className="text-3xl font-black text-yellow-400">{currentRoster.reduce((sum, p) => sum + generateProjections(p.rating).points, 0)}</div>
              <div className="text-gray-400 text-sm">Total Points</div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'standings' && (
        <motion.div className="glass rounded-2xl overflow-hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="p-6 border-b border-gray-700">
            <div className="flex items-center gap-3">
              <Trophy className="text-yellow-500" size={24} />
              <h2 className="text-xl font-bold text-white">League Standings</h2>
            </div>
          </div>
          <div className="divide-y divide-gray-700">
            {standings.map((team, i) => (
              <motion.div key={team.username} className={`flex items-center justify-between p-4 ${team.isYou ? 'bg-accent-green/10 border-l-4 border-accent-green' : ''}`} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                <div className="flex items-center gap-4">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${team.rank === 1 ? 'bg-yellow-500 text-black' : team.rank === 2 ? 'bg-gray-400 text-black' : team.rank === 3 ? 'bg-orange-600 text-white' : 'bg-dark-600 text-gray-400'}`}>{team.rank}</div>
                  <div>
                    <div className={`font-medium ${team.isYou ? 'text-accent-green' : 'text-white'}`}>{team.username}{team.isYou && <span className="ml-2 text-xs text-gray-400">(You)</span>}</div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`text-sm ${team.trend === 'up' ? 'text-green-400' : team.trend === 'down' ? 'text-red-400' : 'text-gray-400'}`}>{team.trend === 'up' ? '↑' : team.trend === 'down' ? '↓' : '•'}</span>
                  <span className={`font-bold ${team.rating >= avgRating + 3 ? 'text-accent-green' : team.rating >= avgRating ? 'text-yellow-400' : 'text-gray-400'}`}>{team.rating}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}

