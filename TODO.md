# Implementation Plan: Betting & Fantasy Features

## Phase 1: Backend - Database & Core Tables

### 1.1 Add New Database Tables
- `bets` - Store all betting transactions
- `fantasy_points` - Track fantasy points per player per match
- `parlays` - Parlay/accumulator bets
- `parlay_legs` - Individual legs of parlays
- `transactions` - Wallet transaction history

### 1.2 Add New API Endpoints

#### Betting Endpoints:
- `GET /api/matches/:id/odds` - Get all bet types and odds for a match
- `POST /api/bets` - Place a bet
- `GET /api/bets/user/:userId` - Get all user bets
- `GET /api/bets/user/:userId/active` - Get pending bets
- `GET /api/bets/user/:userId/history` - Get settled bets
- `POST /api/bets/settle/:matchId` - Settle all bets for a match
- `GET /api/bets/leaderboard` - Top bettors by profit

#### Parlay Endpoints:
- `POST /api/parlays` - Create parlay
- `GET /api/parlays/user/:userId` - User's parlays
- `POST /api/parlays/settle/:matchId` - Settle parlay legs

#### Fantasy Endpoints:
- `GET /api/fantasy/points/:userId/:leagueId` - User's fantasy points
- `GET /api/fantasy/leaderboard/:leagueId` - League fantasy leaderboard
- `POST /api/fantasy/calculate/:matchId` - Calculate fantasy points
- `GET /api/fantasy/player/:playerId/stats` - Player fantasy stats

#### Transaction Endpoints:
- `GET /api/transactions/:userId` - Transaction history
- `GET /api/transactions/:userId/summary` - Transaction summary

#### Match Simulation:
- `POST /api/simulate-all` - Simulate all scheduled matches

### 1.3 Enhance Existing Endpoints
- Update `POST /api/simulate/:matchId` to:
  - Generate player stats (goals, assists, cards)
  - Calculate fantasy points
  - Auto-settle bets and parlays

## Phase 2: Frontend Store Extension

### 2.1 Extend Zustand Store
- Add betting state: `bets`, `parlays`, `transactions`
- Add odds state: `currentOdds`
- Add betting actions: `fetchOdds`, `placeBet`, `createParlay`, etc.

## Phase 3: New Frontend Pages

### 3.1 Betting.jsx
- Display all upcoming matches with odds
- Match detail modal with all bet types
- Bet slip sidebar (slide-in panel)
- Parlay mode toggle

### 3.2 BetHistory.jsx
- Active bets tab
- Settled bets tab
- Parlays tab
- Profit/loss summary

### 3.3 Leaderboard.jsx
- Betting leaderboard tab
- Fantasy leaderboard tab

## Phase 4: New Frontend Components

### 4.1 BetSlip.jsx
- Selected bets list
- Amount input
- Potential payout calculation
- Place bet button

### 4.2 OddsCard.jsx
- Glassmorphism card design
- Odds display with color coding
- Bet selection button

### 4.3 ParlayBuilder.jsx
- Multi-leg selection
- Combined odds calculation
- Parlay validation

## Phase 5: Update Existing Pages

### 5.1 App.jsx
- Add routes for /betting, /bet-history, /leaderboard

### 5.2 Layout.jsx
- Add Betting and Leaderboard to navigation

### 5.3 Schedule.jsx
- Add "Bet Now" button
- Add "Simulate All" button

### 5.4 MyTeam.jsx
- Display fantasy points per player
- Show total fantasy points

### 5.5 Profile.jsx
- Add betting stats section
- Add transaction history

### 5.6 Home.jsx
- Add featured matches with odds
- Quick bet cards
- Leaderboard preview

## Implementation Order

1. Backend - Database tables
2. Backend - Odds generation logic
3. Backend - Betting endpoints
4. Backend - Parlay endpoints
5. Backend - Fantasy endpoints
6. Backend - Transaction endpoints
7. Backend - Enhanced match simulation
8. Frontend - Store extension
9. Frontend - New components (BetSlip, OddsCard)
10. Frontend - New pages (Betting, BetHistory, Leaderboard)
11. Frontend - Update existing pages

