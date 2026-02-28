import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Trophy, Calendar, Users, TrendingUp, ArrowRight, Star } from 'lucide-react';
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

export default function Home() {
  const { matches, leagues, user, isAuthenticated } = useStore();
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const targetDate = new Date('2026-06-11T13:00:00');
    
    const updateCountdown = () => {
      const now = new Date();
      const diff = targetDate - now;
      
      if (diff > 0) {
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setCountdown({ days, hours, minutes, seconds });
      }
    };
    
    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  const upcomingMatches = matches.filter(m => m.status === 'scheduled').slice(0, 4);
  const featuredLeagues = leagues.slice(0, 3);

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-dark-800 via-dark-900 to-dark-900">
          <div className="absolute inset-0 opacity-30">
            <div className="absolute top-0 left-0 w-96 h-96 bg-accent-green/20 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl"></div>
          </div>
        </div>
        
        <div className="relative px-8 py-16 md:py-24">
          <motion.div 
            className="text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="inline-flex items-center gap-2 bg-accent-green/20 text-accent-green px-4 py-2 rounded-full mb-6">
              <Star size={16} className="fill-accent-green" />
              <span className="text-sm font-semibold">2026 FIFA World Cup</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-black mb-4">
              <span className="gradient-text">WE ARE 26</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-2xl mx-auto">
              Join the ultimate fantasy soccer experience. Draft your dream team and compete with fans worldwide!
            </p>
            
            {/* Countdown */}
            <div className="flex justify-center gap-4 md:gap-8 mb-10">
              {[
                { value: countdown.days, label: 'Days' },
                { value: countdown.hours, label: 'Hours' },
                { value: countdown.minutes, label: 'Mins' },
                { value: countdown.seconds, label: 'Secs' }
              ].map((item, i) => (
                <motion.div 
                  key={item.label}
                  className="glass rounded-2xl p-4 md:p-6 min-w-[80px] md:min-w-[100px] countdown-pulse"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <div className="text-3xl md:text-5xl font-bold text-accent-green">{item.value}</div>
                  <div className="text-xs md:text-sm text-gray-400 mt-1">{item.label}</div>
                </motion.div>
              ))}
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/draft" className="btn-primary inline-flex items-center justify-center gap-2 text-lg">
                Start Drafting <ArrowRight size={20} />
              </Link>
              <Link to="/schedule" className="btn-secondary inline-flex items-center justify-center gap-2 text-lg">
                View Schedule
              </Link>
            </div>
          </motion.div>
        </div>
        
        {/* WC26 Logo elements */}
        <div className="absolute top-1/2 left-10 text-9xl font-black text-white/5 rotate-12 hidden lg:block">
          26
        </div>
        <div className="absolute top-1/2 right-10 text-9xl font-black text-white/5 -rotate-12 hidden lg:block">
          🏆
        </div>
      </section>

      {/* Stats Grid */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: Trophy, label: 'Tournament', value: '48 Teams', color: 'from-yellow-500 to-orange-500' },
          { icon: Calendar, label: 'Matches', value: '104 Games', color: 'from-blue-500 to-cyan-500' },
          { icon: Users, label: 'Venues', value: '16 Cities', color: 'from-purple-500 to-pink-500' },
          { icon: TrendingUp, label: 'Days', value: '39 Days', color: 'from-accent-green to-teal-500' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            className="glass rounded-2xl p-6 text-center card-hover"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${stat.color} mb-3`}>
              <stat.icon className="text-white" size={24} />
            </div>
            <div className="text-2xl font-bold text-white">{stat.value}</div>
            <div className="text-gray-400 text-sm">{stat.label}</div>
          </motion.div>
        ))}
      </section>

      {/* Upcoming Matches */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Upcoming Matches</h2>
          <Link to="/schedule" className="text-accent-green hover:underline flex items-center gap-1">
            View All <ArrowRight size={16} />
          </Link>
        </div>
        
        <div className="grid md:grid-cols-2 gap-4">
          {upcomingMatches.map((match, i) => (
            <motion.div
              key={match.id}
              className="glass rounded-2xl p-6 card-hover"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs text-gray-400 bg-dark-700 px-2 py-1 rounded">Group {match.group_name}</span>
                <span className="text-xs text-gray-400">{match.date}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{teamFlags[match.home_team] || '⚽'}</span>
                  <span className="font-semibold text-white">{match.home_team}</span>
                </div>
                <div className="text-gray-500">vs</div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-white">{match.away_team}</span>
                  <span className="text-3xl">{teamFlags[match.away_team] || '⚽'}</span>
                </div>
              </div>
              
              <div className="mt-4 pt-4 border-t border-gray-700 flex items-center justify-between text-sm text-gray-400">
                <span>{match.time}</span>
                <span>{match.venue}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Featured Leagues */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Featured Leagues</h2>
          <Link to="/draft" className="text-accent-green hover:underline flex items-center gap-1">
            Join League <ArrowRight size={16} />
          </Link>
        </div>
        
        <div className="grid md:grid-cols-3 gap-4">
          {featuredLeagues.length > 0 ? featuredLeagues.map((league, i) => (
            <motion.div
              key={league.id}
              className="glass rounded-2xl p-6 card-hover"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-accent-green to-blue-500 rounded-xl flex items-center justify-center">
                  <Trophy className="text-white" size={24} />
                </div>
                <div>
                  <h3 className="font-semibold text-white">{league.name}</h3>
                  <p className="text-xs text-gray-400">{league.member_count || 1} / {league.max_players} players</p>
                </div>
              </div>
              <Link 
                to="/draft" 
                className="block text-center btn-secondary text-sm"
              >
                {isAuthenticated ? 'Join League' : 'Sign in to Join'}
              </Link>
            </motion.div>
          )) : (
            <motion.div
              className="glass rounded-2xl p-6 col-span-3 text-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <Trophy className="mx-auto text-gray-600 mb-3" size={40} />
              <h3 className="font-semibold text-white mb-2">No Leagues Yet</h3>
              <p className="text-gray-400 text-sm mb-4">Create the first league and invite friends!</p>
              <Link to="/draft" className="btn-primary text-sm inline-block">
                Create League
              </Link>
            </motion.div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      {!isAuthenticated && (
        <section className="glass rounded-3xl p-8 md:p-12 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Ready to Build Your Dream Team?
            </h2>
            <p className="text-gray-400 mb-8 max-w-2xl mx-auto">
              Sign up now to join leagues, draft players, and compete with soccer fans from around the world!
            </p>
            <Link to="/profile" className="btn-primary text-lg inline-flex items-center gap-2">
              Get Started Free <ArrowRight size={20} />
            </Link>
          </motion.div>
        </section>
      )}
    </div>
  );
}

