import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Users, Trophy, Calendar, User, FileText } from 'lucide-react';
import { useStore } from '../store';

const navItems = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/groups', icon: Users, label: 'Groups' },
  { path: '/draft', icon: Trophy, label: 'Draft' },
  { path: '/myteam', icon: FileText, label: 'My Team' },
  { path: '/schedule', icon: Calendar, label: 'Schedule' },
  { path: '/profile', icon: User, label: 'Profile' },
];

export default function Layout({ children }) {
  const { user } = useStore();

  return (
    <div className="min-h-screen bg-dark-900 field-pattern">
      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <motion.div 
              className="flex items-center gap-3"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <div className="relative">
                <div className="w-10 h-10 bg-gradient-to-br from-accent-green to-accent-green-dark rounded-full flex items-center justify-center">
                  <span className="text-dark-900 font-bold text-xl">26</span>
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-500 rounded-full flex items-center justify-center">
                  <span className="text-xs">🏆</span>
                </div>
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">WC26</h1>
                <p className="text-xs text-gray-400">Fantasy</p>
              </div>
            </motion.div>

            {/* Navigation */}
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 ${
                      isActive
                        ? 'bg-accent-green/20 text-accent-green'
                        : 'text-gray-400 hover:text-white hover:bg-dark-700'
                    }`
                  }
                >
                  <item.icon size={18} />
                  <span className="text-sm font-medium">{item.label}</span>
                </NavLink>
              ))}
            </nav>

            {/* User / Wallet */}
            <motion.div 
              className="flex items-center gap-3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              {user ? (
                <div className="flex items-center gap-2 bg-dark-800 rounded-full px-4 py-1.5 border border-gray-700">
                  <span className="text-accent-green font-bold">${user.wallet?.toLocaleString()}</span>
                </div>
              ) : (
                <NavLink
                  to="/profile"
                  className="btn-primary text-sm py-2 px-4"
                >
                  Sign In
                </NavLink>
              )}
            </motion.div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden border-t border-gray-800">
          <nav className="flex justify-around py-2">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all ${
                    isActive
                      ? 'text-accent-green'
                      : 'text-gray-400'
                  }`
                }
              >
                <item.icon size={20} />
                <span className="text-xs">{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-accent-green to-accent-green-dark rounded-full flex items-center justify-center">
                <span className="text-dark-900 font-bold">26</span>
              </div>
              <span className="text-gray-400 text-sm">© 2026 FIFA World Cup Fantasy</span>
            </div>
            <p className="text-gray-500 text-sm">Simulated experience - No real betting</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

