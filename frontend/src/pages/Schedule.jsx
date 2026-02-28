import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Clock, Filter, Play, ChevronLeft, ChevronRight } from 'lucide-react';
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

export default function Schedule() {
  const { matches, fetchMatches, simulateMatch } = useStore();
  const [filterGroup, setFilterGroup] = useState('');
  const [filterDay, setFilterDay] = useState('');

  useEffect(() => {
    fetchMatches(filterGroup);
  }, [filterGroup]);

  const groups = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];
  
  const uniqueDays = [...new Set(matches.map(m => m.date))].sort();

  const filteredMatches = matches.filter(match => {
    if (filterGroup && match.group_name !== filterGroup) return false;
    if (filterDay && match.date !== filterDay) return false;
    return true;
  });

  const handleSimulate = async (matchId) => {
    await simulateMatch(matchId);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl md:text-5xl font-black mb-4">
            <span className="gradient-text">MATCH SCHEDULE</span>
          </h1>
          <p className="text-gray-400">All 104 matches of the 2026 FIFA World Cup</p>
        </motion.div>
      </div>

      {/* Filters */}
      <div className="glass rounded-2xl p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter className="text-gray-400" size={20} />
            <span className="text-gray-400">Filters:</span>
          </div>
          
          <select
            value={filterGroup}
            onChange={(e) => setFilterGroup(e.target.value)}
            className="bg-dark-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:border-accent-green focus:outline-none"
          >
            <option value="">All Groups</option>
            {groups.map(g => (
              <option key={g} value={g}>Group {g}</option>
            ))}
          </select>

          <select
            value={filterDay}
            onChange={(e) => setFilterDay(e.target.value)}
            className="bg-dark-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:border-accent-green focus:outline-none"
          >
            <option value="">All Days</option>
            {uniqueDays.map(day => (
              <option key={day} value={day}>{new Date(day).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</option>
            ))}
          </select>

          {(filterGroup || filterDay) && (
            <button
              onClick={() => { setFilterGroup(''); setFilterDay(''); }}
              className="text-accent-green hover:underline text-sm"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Match Count */}
      <div className="flex items-center justify-between">
        <p className="text-gray-400">{filteredMatches.length} matches found</p>
      </div>

      {/* Matches Grid */}
      <div className="space-y-4">
        {filteredMatches.map((match, i) => (
          <motion.div
            key={match.id}
            className="glass rounded-2xl p-6 card-hover"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.02 }}
          >
            {/* Match Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <span className="text-xs text-gray-400 bg-dark-700 px-2 py-1 rounded">Match {match.match_number}</span>
                <span className="text-xs text-gray-400 bg-dark-700 px-2 py-1 rounded">Group {match.group_name}</span>
              </div>
              {match.status === 'scheduled' ? (
                <span className="text-xs text-accent-green bg-accent-green/20 px-2 py-1 rounded">Scheduled</span>
              ) : (
                <span className="text-xs text-yellow-400 bg-yellow-400/20 px-2 py-1 rounded">Completed</span>
              )}
            </div>

            {/* Teams & Score */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex-1 flex items-center justify-end gap-4">
                <span className="text-xl font-bold text-white">{match.home_team}</span>
                <span className="text-4xl">{teamFlags[match.home_team] || '⚽'}</span>
              </div>
              
              <div className="px-6">
                {match.status === 'completed' ? (
                  <div className="text-center">
                    <div className="text-3xl font-black text-white score-animate">
                      {match.home_score} - {match.away_score}
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-gray-500 text-xl font-bold">vs</div>
                )}
              </div>

              <div className="flex-1 flex items-center justify-start gap-4">
                <span className="text-4xl">{teamFlags[match.away_team] || '⚽'}</span>
                <span className="text-xl font-bold text-white">{match.away_team}</span>
              </div>
            </div>

            {/* Match Info */}
            <div className="flex flex-wrap items-center justify-center gap-4 pt-4 border-t border-gray-700">
              <div className="flex items-center gap-2 text-gray-400">
                <Calendar size={16} />
                <span className="text-sm">{new Date(match.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-400">
                <Clock size={16} />
                <span className="text-sm">{match.time}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-400">
                <MapPin size={16} />
                <span className="text-sm">{match.venue}, {match.city}</span>
              </div>
            </div>

            {/* Simulate Button (Demo) */}
            {match.status === 'scheduled' && (
              <div className="mt-4 text-center">
                <button
                  onClick={() => handleSimulate(match.id)}
                  className="btn-secondary text-sm inline-flex items-center gap-2"
                >
                  <Play size={16} /> Simulate Match
                </button>
              </div>
            )}
          </motion.div>
        ))}

        {filteredMatches.length === 0 && (
          <div className="text-center py-12 glass rounded-2xl">
            <Calendar className="mx-auto text-gray-600 mb-4" size={40} />
            <h3 className="font-semibold text-white mb-2">No Matches Found</h3>
            <p className="text-gray-400 text-sm">Try adjusting your filters</p>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="glass rounded-2xl p-6">
        <h3 className="font-bold text-white mb-4">Tournament Phases</h3>
        <div className="grid md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-dark-700/50 rounded-xl">
            <div className="text-lg font-bold text-accent-green mb-1">Jun 11-27</div>
            <p className="text-gray-400 text-sm">Group Stage</p>
            <p className="text-gray-500 text-xs">48 matches</p>
          </div>
          <div className="text-center p-4 bg-dark-700/50 rounded-xl">
            <div className="text-lg font-bold text-yellow-400 mb-1">Jun 28 - Jul 3</div>
            <p className="text-gray-400 text-sm">Round of 32</p>
            <p className="text-gray-500 text-xs">16 matches</p>
          </div>
          <div className="text-center p-4 bg-dark-700/50 rounded-xl">
            <div className="text-lg font-bold text-orange-400 mb-1">Jul 4-7</div>
            <p className="text-gray-400 text-sm">Quarterfinals</p>
            <p className="text-gray-500 text-xs">8 matches</p>
          </div>
          <div className="text-center p-4 bg-dark-700/50 rounded-xl">
            <div className="text-lg font-bold text-red-400 mb-1">Jul 19</div>
            <p className="text-gray-400 text-sm">Final</p>
            <p className="text-gray-500 text-xs">MetLife Stadium</p>
          </div>
        </div>
      </div>
    </div>
  );
}

