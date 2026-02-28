import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Lock, Wallet, Trophy, LogOut, Settings, CreditCard } from 'lucide-react';
import { useStore } from '../store';

export default function Profile() {
  const { user, isAuthenticated, login, register, logout, loading } = useStore();
  
  const [authMode, setAuthMode] = useState('login');
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (authMode === 'login') {
      const result = await login(formData.username, formData.password);
      if (!result.success) {
        setError(result.error);
      }
    } else {
      if (!formData.email) {
        setError('Email is required');
        return;
      }
      const result = await register(formData.username, formData.email, formData.password);
      if (!result.success) {
        setError(result.error);
      }
    }
  };

  const handleLogout = () => {
    logout();
    setFormData({ username: '', email: '', password: '' });
  };

  if (isAuthenticated && user) {
    return (
      <div className="space-y-8">
        {/* Header */}
        <div className="text-center">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-4xl md:text-5xl font-black mb-4">
              <span className="gradient-text">PROFILE</span>
            </h1>
          </motion.div>
        </div>

        {/* Profile Card */}
        <div className="max-w-2xl mx-auto">
          <motion.div className="glass rounded-3xl overflow-hidden" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            {/* Banner */}
            <div className="h-32 bg-gradient-to-r from-accent-green/30 via-blue-500/30 to-purple-500/30"></div>
            
            {/* Profile Info */}
            <div className="px-8 pb-8">
              <div className="relative -mt-16 mb-6">
                <div className="w-24 h-24 bg-gradient-to-br from-accent-green to-blue-500 rounded-full flex items-center justify-center border-4 border-dark-900">
                  <User className="text-white" size={40} />
                </div>
              </div>

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <h2 className="text-2xl font-bold text-white">{user.username}</h2>
                  <p className="text-gray-400">{user.email || 'No email'}</p>
                </div>
                
                <button
                  onClick={handleLogout}
                  className="btn-secondary inline-flex items-center gap-2 text-red-400 border-red-400/30 hover:border-red-400"
                >
                  <LogOut size={18} /> Sign Out
                </button>
              </div>
            </div>
          </motion.div>

          {/* Wallet Card */}
          <motion.div className="glass rounded-2xl p-6 mt-6" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-accent-green to-blue-500 rounded-xl flex items-center justify-center">
                  <Wallet className="text-white" size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-white">Wallet</h3>
                  <p className="text-gray-400 text-sm">Virtual currency for simulations</p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-accent-green/20 to-blue-500/20 rounded-xl border border-accent-green/20">
              <div>
                <p className="text-gray-400 text-sm">Current Balance</p>
                <p className="text-3xl font-black text-accent-green">${user.wallet?.toLocaleString()}</p>
              </div>
              <CreditCard className="text-accent-green" size={40} />
            </div>
          </motion.div>

          {/* Quick Stats */}
          <motion.div className="glass rounded-2xl p-6 mt-6" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <div className="flex items-center gap-3 mb-6">
              <Trophy className="text-yellow-500" size={24} />
              <h3 className="font-bold text-white">Your Stats</h3>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-dark-700/50 rounded-xl">
                <div className="text-2xl font-black text-white">0</div>
                <div className="text-gray-400 text-sm">Leagues Joined</div>
              </div>
              <div className="text-center p-4 bg-dark-700/50 rounded-xl">
                <div className="text-2xl font-black text-white">0</div>
                <div className="text-gray-400 text-sm">Matches Predicted</div>
              </div>
              <div className="text-center p-4 bg-dark-700/50 rounded-xl">
                <div className="text-2xl font-black text-white">0</div>
                <div className="text-gray-400 text-sm">Trophies Won</div>
              </div>
              <div className="text-center p-4 bg-dark-700/50 rounded-xl">
                <div className="text-2xl font-black text-white">0</div>
                <div className="text-gray-400 text-sm">Points Earned</div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  // Auth Forms
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl md:text-5xl font-black mb-4">
            <span className="gradient-text">{authMode === 'login' ? 'WELCOME BACK' : 'JOIN WC26'}</span>
          </h1>
          <p className="text-gray-400">
            {authMode === 'login' ? 'Sign in to manage your fantasy team' : 'Create an account to start playing'}
          </p>
        </motion.div>
      </div>

      {/* Auth Form */}
      <div className="max-w-md mx-auto">
        <motion.div className="glass rounded-2xl p-8" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          {/* Toggle */}
          <div className="flex mb-8 bg-dark-700 rounded-lg p-1">
            <button
              onClick={() => setAuthMode('login')}
              className={`flex-1 py-2 px-4 rounded-md font-medium transition-all ${
                authMode === 'login' ? 'bg-accent-green text-dark-900' : 'text-gray-400'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setAuthMode('register')}
              className={`flex-1 py-2 px-4 rounded-md font-medium transition-all ${
                authMode === 'register' ? 'bg-accent-green text-dark-900' : 'text-gray-400'
              }`}
            >
              Register
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-3 bg-red-500/20 border border-red-500/30 rounded-lg text-red-400 text-sm">
                {error}
              </div>
            )}

            <div>
              <label className="block text-gray-400 text-sm mb-2">Username</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  placeholder="Enter username"
                  className="w-full bg-dark-700 border border-gray-600 rounded-lg pl-10 pr-4 py-3 text-white focus:border-accent-green focus:outline-none"
                  required
                />
              </div>
            </div>

            {authMode === 'register' && (
              <div>
                <label className="block text-gray-400 text-sm mb-2">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="Enter email"
                    className="w-full bg-dark-700 border border-gray-600 rounded-lg pl-10 pr-4 py-3 text-white focus:border-accent-green focus:outline-none"
                    required
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-gray-400 text-sm mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Enter password"
                  className="w-full bg-dark-700 border border-gray-600 rounded-lg pl-10 pr-4 py-3 text-white focus:border-accent-green focus:outline-none"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary disabled:opacity-50"
            >
              {loading ? 'Loading...' : authMode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          {/* Demo Note */}
          <div className="mt-6 p-4 bg-dark-700/50 rounded-xl">
            <p className="text-gray-400 text-sm text-center">
              <Settings className="inline mr-2" size={16} />
              Demo mode: Use any username and password to sign in
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

