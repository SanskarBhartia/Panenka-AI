import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Trophy, Users } from 'lucide-react';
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

export default function Groups() {
  const { groups } = useStore();
  const [expandedGroup, setExpandedGroup] = useState(null);

  const getGroupColor = (groupName) => {
    const colors = {
      A: 'from-red-500 to-orange-500',
      B: 'from-blue-500 to-cyan-500',
      C: 'from-green-500 to-teal-500',
      D: 'from-purple-500 to-pink-500',
      E: 'from-yellow-500 to-amber-500',
      F: 'from-indigo-500 to-violet-500',
      G: 'from-teal-500 to-green-500',
      H: 'from-pink-500 to-rose-500',
      I: 'from-orange-500 to-red-500',
      J: 'from-cyan-500 to-blue-500',
      K: 'from-lime-500 to-green-500',
      L: 'from-fuchsia-500 to-purple-500',
    };
    return colors[groupName] || 'from-gray-500 to-slate-500';
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl md:text-5xl font-black mb-4">
            <span className="gradient-text">GROUP STAGE</span>
          </h1>
          <p className="text-gray-400 max-w-2xl mx-auto">
            12 groups of 4 teams each competing for a spot in the knockout stage
          </p>
        </motion.div>
      </div>

      {/* Groups Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {groups.map((group, i) => (
          <motion.div
            key={group.name}
            className="glass rounded-2xl overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            {/* Group Header */}
            <button
              onClick={() => setExpandedGroup(expandedGroup === group.name ? null : group.name)}
              className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-dark-700 to-dark-800 hover:from-dark-600 transition-all"
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 bg-gradient-to-br ${getGroupColor(group.name)} rounded-lg flex items-center justify-center`}>
                  <span className="font-black text-white text-lg">{group.name}</span>
                </div>
                <div className="text-left">
                  <div className="font-semibold text-white">Group {group.name}</div>
                  <div className="text-xs text-gray-400 flex items-center gap-1">
                    <Users size={12} /> 4 Teams
                  </div>
                </div>
              </div>
              <motion.div
                animate={{ rotate: expandedGroup === group.name ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <ChevronDown className="text-gray-400" size={20} />
              </motion.div>
            </button>

            {/* Teams List */}
            <AnimatePresence>
              {expandedGroup === group.name && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="border-t border-gray-700"
                >
                  {[group.team1, group.team2, group.team3, group.team4].map((team, j) => (
                    <motion.div
                      key={team}
                      initial={{ x: -10, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: j * 0.05 }}
                      className="flex items-center gap-3 p-4 hover:bg-dark-700/50 transition-colors border-b border-gray-700/50 last:border-0"
                    >
                      <span className="text-2xl">{teamFlags[team] || '⚽'}</span>
                      <span className="font-medium text-white">{team}</span>
                      <span className="ml-auto text-xs text-gray-500">#{j + 1}</span>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Preview (collapsed) */}
            {expandedGroup !== group.name && (
              <div className="p-4 pt-2 flex gap-1 overflow-hidden">
                {[group.team1, group.team2, group.team3, group.team4].map((team, j) => (
                  <span key={team} className="text-lg" title={team}>
                    {teamFlags[team] || '⚽'}
                  </span>
                ))}
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Group Info */}
      <section className="glass rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <Trophy className="text-accent-green" size={24} />
          <h2 className="text-xl font-bold text-white">How to Qualify</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="text-center p-4 bg-dark-700/50 rounded-xl">
            <div className="text-3xl font-black text-accent-green mb-2">1st & 2nd</div>
            <p className="text-gray-400 text-sm">Top 2 teams from each group automatically qualify for Round of 32</p>
          </div>
          <div className="text-center p-4 bg-dark-700/50 rounded-xl">
            <div className="text-3xl font-black text-yellow-400 mb-2">8 Best 3rd</div>
            <p className="text-gray-400 text-sm">8 best third-placed teams also advance to knockout stage</p>
          </div>
          <div className="text-center p-4 bg-dark-700/50 rounded-xl">
            <div className="text-3xl font-black text-red-400 mb-2">104</div>
            <p className="text-gray-400 text-sm">Total matches in the tournament (48 group stage + 56 knockout)</p>
          </div>
        </div>
      </section>
    </div>
  );
}

