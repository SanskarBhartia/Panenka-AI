import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Use relative path in development (proxied through Vite), full URL in production
const API_URL = import.meta.env.VITE_API_URL || '/api';

export const useStore = create(
  persist(
    (set, get) => ({
      // User state
      user: null,
      isAuthenticated: false,
      
      // Data state
      groups: [],
      matches: [],
      players: [],
      leagues: [],
      venues: [],
      
      // UI state
      loading: false,
      error: null,
      
      // Selected league for drafting
      selectedLeague: null,
      currentRoster: [],
      
      // NEW: Betting state
      bets: [],
      activeBets: [],
      settledBets: [],
      parlays: [],
      transactions: [],
      transactionSummary: null,
      bettingLeaderboard: [],
      matchesWithOdds: [],
      selectedMatchOdds: null,
      
      // Bet slip state
      betSlip: [],
      betSlipMode: 'single', // 'single' or 'parlay'
      
      // Auth actions
      login: async (username, password) => {
        set({ loading: true, error: null });
        try {
          const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password }),
          });
          const data = await res.json();
          if (data.success) {
            set({ user: data.user, isAuthenticated: true, loading: false });
            return { success: true };
          } else {
            set({ error: data.error, loading: false });
            return { success: false, error: data.error };
          }
        } catch (err) {
          set({ error: 'Login failed', loading: false });
          return { success: false, error: 'Login failed' };
        }
      },
      
      register: async (username, email, password) => {
        set({ loading: true, error: null });
        try {
          const res = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password }),
          });
          const data = await res.json();
          if (data.success) {
            set({ 
              user: { id: data.userId, username, email, wallet: data.wallet }, 
              isAuthenticated: true, 
              loading: false 
            });
            return { success: true };
          } else {
            set({ error: data.error, loading: false });
            return { success: false, error: data.error };
          }
        } catch (err) {
          set({ error: 'Registration failed', loading: false });
          return { success: false, error: 'Registration failed' };
        }
      },
      
      logout: () => {
        set({ user: null, isAuthenticated: false, selectedLeague: null, currentRoster: [], bets: [], parlays: [], betSlip: [] });
      },
      
      // Data fetching actions
      fetchGroups: async () => {
        try {
          const res = await fetch(`${API_URL}/groups`);
          const data = await res.json();
          set({ groups: data });
        } catch (err) {
          console.error('Failed to fetch groups:', err);
        }
      },
      
      fetchMatches: async (group) => {
        try {
          const url = group ? `${API_URL}/matches?group=${group}` : `${API_URL}/matches`;
          const res = await fetch(url);
          const data = await res.json();
          set({ matches: data });
        } catch (err) {
          console.error('Failed to fetch matches:', err);
        }
      },
      
      fetchPlayers: async (filters = {}) => {
        try {
          const params = new URLSearchParams(filters);
          const res = await fetch(`${API_URL}/players?${params}`);
          const data = await res.json();
          set({ players: data });
        } catch (err) {
          console.error('Failed to fetch players:', err);
        }
      },
      
      fetchLeagues: async () => {
        try {
          const res = await fetch(`${API_URL}/leagues`);
          const data = await res.json();
          set({ leagues: data });
        } catch (err) {
          console.error('Failed to fetch leagues:', err);
        }
      },
      
      fetchVenues: async () => {
        try {
          const res = await fetch(`${API_URL}/venues`);
          const data = await res.json();
          set({ venues: data });
        } catch (err) {
          console.error('Failed to fetch venues:', err);
        }
      },
      
      // League actions
      createLeague: async (name, maxPlayers = 20) => {
        const { user } = get();
        if (!user) return { success: false, error: 'Not authenticated' };
        
        try {
          const res = await fetch(`${API_URL}/leagues`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, creator_id: user.id, max_players: maxPlayers }),
          });
          const data = await res.json();
          if (data.success) {
            await get().fetchLeagues();
          }
          return data;
        } catch (err) {
          return { success: false, error: 'Failed to create league' };
        }
      },
      
      joinLeague: async (leagueId) => {
        const { user } = get();
        if (!user) return { success: false, error: 'Not authenticated' };
        
        try {
          const res = await fetch(`${API_URL}/leagues/${leagueId}/join`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_id: user.id }),
          });
          const data = await res.json();
          return data;
        } catch (err) {
          return { success: false, error: 'Failed to join league' };
        }
      },
      
      selectLeague: (league) => {
        set({ selectedLeague: league });
      },
      
      // Roster actions
      fetchRoster: async (userId, leagueId) => {
        try {
          const res = await fetch(`${API_URL}/rosters/${userId}/${leagueId}`);
          const data = await res.json();
          set({ currentRoster: data });
        } catch (err) {
          console.error('Failed to fetch roster:', err);
        }
      },
      
      addToRoster: async (player, position) => {
        const { user, selectedLeague } = get();
        if (!user || !selectedLeague) return { success: false, error: 'Not authenticated or no league selected' };
        
        try {
          const res = await fetch(`${API_URL}/rosters`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              user_id: user.id, 
              league_id: selectedLeague.id, 
              player_id: player.id,
              position: position || player.position
            }),
          });
          const data = await res.json();
          if (data.success) {
            await get().fetchRoster(user.id, selectedLeague.id);
          }
          return data;
        } catch (err) {
          return { success: false, error: 'Failed to add player' };
        }
      },
      
      removeFromRoster: async (rosterId) => {
        const { user, selectedLeague } = get();
        if (!user || !selectedLeague) return;
        
        try {
          const res = await fetch(`${API_URL}/rosters/${rosterId}`, {
            method: 'DELETE',
          });
          if (res.ok) {
            await get().fetchRoster(user.id, selectedLeague.id);
          }
        } catch (err) {
          console.error('Failed to remove player:', err);
        }
      },
      
      // Simulate match
      simulateMatch: async (matchId) => {
        try {
          const res = await fetch(`${API_URL}/simulate/${matchId}`, {
            method: 'POST',
          });
          const data = await res.json();
          if (data.success) {
            await get().fetchMatches();
          }
          return data;
        } catch (err) {
          console.error('Failed to simulate match:', err);
        }
      },
      
      // Simulate all matches
      simulateAllMatches: async () => {
        try {
          const res = await fetch(`${API_URL}/simulate-all`, {
            method: 'POST',
          });
          const data = await res.json();
          if (data.success) {
            await get().fetchMatches();
          }
          return data;
        } catch (err) {
          console.error('Failed to simulate all matches:', err);
        }
      },
      
      // Update wallet
      updateWallet: (amount) => {
        const { user } = get();
        if (user) {
          set({ user: { ...user, wallet: user.wallet + amount } });
        }
      },
      
      // ============================================
      // NEW: BETTING ACTIONS
      // ============================================
      
      // Fetch matches with odds
      fetchMatchesWithOdds: async () => {
        try {
          const res = await fetch(`${API_URL}/matches/odds/all`);
          const data = await res.json();
          set({ matchesWithOdds: data });
        } catch (err) {
          console.error('Failed to fetch matches with odds:', err);
        }
      },
      
      // Fetch odds for a specific match
      fetchMatchOdds: async (matchId) => {
        try {
          const res = await fetch(`${API_URL}/matches/${matchId}/odds`);
          const data = await res.json();
          set({ selectedMatchOdds: data });
          return data;
        } catch (err) {
          console.error('Failed to fetch match odds:', err);
        }
      },
      
      // Add to bet slip
      addToBetSlip: (bet) => {
        const { betSlip, betSlipMode } = get();
        if (betSlipMode === 'single') {
          set({ betSlip: [bet] });
        } else {
          // Check if bet for same match already exists
          const existingIndex = betSlip.findIndex(b => b.match_id === bet.match_id);
          if (existingIndex >= 0) {
            const newSlip = [...betSlip];
            newSlip[existingIndex] = bet;
            set({ betSlip: newSlip });
          } else {
            set({ betSlip: [...betSlip, bet] });
          }
        }
      },
      
      // Remove from bet slip
      removeFromBetSlip: (index) => {
        const { betSlip } = get();
        const newSlip = betSlip.filter((_, i) => i !== index);
        set({ betSlip: newSlip });
      },
      
      // Clear bet slip
      clearBetSlip: () => {
        set({ betSlip: [] });
      },
      
      // Set bet slip mode
      setBetSlipMode: (mode) => {
        set({ betSlipMode: mode, betSlip: [] });
      },
      
      // Place a bet
      placeBet: async (bet) => {
        const { user } = get();
        if (!user) return { success: false, error: 'Not authenticated' };
        
        try {
          const res = await fetch(`${API_URL}/bets`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...bet, user_id: user.id }),
          });
          const data = await res.json();
          if (data.success) {
            set({ user: { ...user, wallet: data.newBalance } });
            await get().fetchUserBets();
          }
          return data;
        } catch (err) {
          console.error('Failed to place bet:', err);
          return { success: false, error: 'Failed to place bet' };
        }
      },
      
      // Place a parlay
      placeParlay: async (amount, legs) => {
        const { user } = get();
        if (!user) return { success: false, error: 'Not authenticated' };
        
        try {
          const res = await fetch(`${API_URL}/parlays`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_id: user.id, amount, legs }),
          });
          const data = await res.json();
          if (data.success) {
            set({ user: { ...user, wallet: data.newBalance }, betSlip: [] });
            await get().fetchUserParlays();
          }
          return data;
        } catch (err) {
          console.error('Failed to place parlay:', err);
          return { success: false, error: 'Failed to place parlay' };
        }
      },
      
      // Fetch user's bets
      fetchUserBets: async () => {
        const { user } = get();
        if (!user) return;
        
        try {
          const res = await fetch(`${API_URL}/bets/user/${user.id}`);
          const data = await res.json();
          set({ bets: data });
        } catch (err) {
          console.error('Failed to fetch bets:', err);
        }
      },
      
      // Fetch user's active bets
      fetchActiveBets: async () => {
        const { user } = get();
        if (!user) return;
        
        try {
          const res = await fetch(`${API_URL}/bets/user/${user.id}/active`);
          const data = await res.json();
          set({ activeBets: data });
        } catch (err) {
          console.error('Failed to fetch active bets:', err);
        }
      },
      
      // Fetch user's settled bets
      fetchSettledBets: async () => {
        const { user } = get();
        if (!user) return;
        
        try {
          const res = await fetch(`${API_URL}/bets/user/${user.id}/history`);
          const data = await res.json();
          set({ settledBets: data });
        } catch (err) {
          console.error('Failed to fetch settled bets:', err);
        }
      },
      
      // Fetch user's parlays
      fetchUserParlays: async () => {
        const { user } = get();
        if (!user) return;
        
        try {
          const res = await fetch(`${API_URL}/parlays/user/${user.id}`);
          const data = await res.json();
          set({ parlays: data });
        } catch (err) {
          console.error('Failed to fetch parlays:', err);
        }
      },
      
      // Fetch betting leaderboard
      fetchBettingLeaderboard: async () => {
        try {
          const res = await fetch(`${API_URL}/bets/leaderboard`);
          const data = await res.json();
          set({ bettingLeaderboard: data });
        } catch (err) {
          console.error('Failed to fetch betting leaderboard:', err);
        }
      },
      
      // Fetch transactions
      fetchTransactions: async () => {
        const { user } = get();
        if (!user) return;
        
        try {
          const res = await fetch(`${API_URL}/transactions/${user.id}`);
          const data = await res.json();
          set({ transactions: data });
        } catch (err) {
          console.error('Failed to fetch transactions:', err);
        }
      },
      
      // Fetch transaction summary
      fetchTransactionSummary: async () => {
        const { user } = get();
        if (!user) return;
        
        try {
          const res = await fetch(`${API_URL}/transactions/${user.id}/summary`);
          const data = await res.json();
          set({ transactionSummary: data });
        } catch (err) {
          console.error('Failed to fetch transaction summary:', err);
        }
      },
      
      // Fetch fantasy points for user's roster
      fetchFantasyPoints: async (leagueId) => {
        const { user } = get();
        if (!user || !leagueId) return { players: [], totalPoints: 0 };
        
        try {
          const res = await fetch(`${API_URL}/fantasy/points/${user.id}/${leagueId}`);
          const data = await res.json();
          return data;
        } catch (err) {
          console.error('Failed to fetch fantasy points:', err);
          return { players: [], totalPoints: 0 };
        }
      },
      
      // Fetch fantasy leaderboard
      fetchFantasyLeaderboard: async (leagueId) => {
        try {
          const res = await fetch(`${API_URL}/fantasy/leaderboard/${leagueId}`);
          const data = await res.json();
          return data;
        } catch (err) {
          console.error('Failed to fetch fantasy leaderboard:', err);
          return [];
        }
      },
    }),
    {
      name: 'wc26-storage',
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
);

