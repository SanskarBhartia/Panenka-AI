"""
Betting Engine for World Cup 2026 Simulator.
Comprehensive betting system with multiple players, strategies, and analytics.
"""

import numpy as np
import pandas as pd
from typing import Dict, List, Tuple, Optional
from dataclasses import dataclass, field
from datetime import datetime
from enum import Enum
from collections import defaultdict
import random


class BetType(Enum):
    """Types of bets available."""
    HOME_WIN = "Home Win"
    AWAY_WIN = "Away Win"
    DRAW = "Draw"
    HOME_WIN_DRAW = "Home Win or Draw"
    AWAY_WIN_DRAW = "Away Win or Draw"
    BOTH_TEAMS_SCORE = "Both Teams To Score"
    OVER_1_5_GOALS = "Over 1.5 Goals"
    OVER_2_5_GOALS = "Over 2.5 Goals"
    OVER_3_5_GOALS = "Over 3.5 Goals"
    UNDER_2_5_GOALS = "Under 2.5 Goals"
    CORRECT_SCORE = "Correct Score"
    QUALIFY = "Qualify"
    WIN_TOURNAMENT = "Win Tournament"
    TOP_GOAL_SCORER = "Top Goal Scorer"
    GROUP_WINNER = "Group Winner"


class BetStatus(Enum):
    """Status of a bet."""
    PENDING = "Pending"
    WON = "Won"
    LOST = "Lost"
    VOID = "Void"
    CASHED_OUT = "Cashed Out"


class BettingStrategy(Enum):
    """Betting strategies."""
    FLAT = "Flat Betting"
    MARTINGALE = "Martingale"
    FIBONACCI = "Fibonacci"
    PARLAY = "Parlay"
    LABOUCHERE = "Labouchere"
    VALUE = "Value Betting"


@dataclass
class Bet:
    """Represents a single bet."""
    player: str
    bet_type: BetType
    selection: str
    amount: float
    odds: float
    match_id: Optional[str] = None
    timestamp: datetime = field(default_factory=datetime.now)
    status: BetStatus = BetStatus.PENDING
    result: Optional[str] = None
    winnings: float = 0.0
    potential_payout: float = 0.0
    notes: Optional[str] = None
    
    def __post_init__(self):
        self.potential_payout = self.amount * self.odds
    
    def __hash__(self):
        return hash((self.player, self.bet_type, self.selection, 
                     self.amount, self.timestamp, self.match_id))
    
    def cash_out(self, cash_out_value: float) -> float:
        """Cash out the bet early."""
        self.status = BetStatus.CASHED_OUT
        self.winnings = cash_out_value - self.amount
        return cash_out_value
    
    def settle(self, actual_result: str) -> float:
        """Settle the bet and calculate winnings."""
        self.result = actual_result
        
        if self._is_winner(actual_result):
            self.status = BetStatus.WON
            self.winnings = self.amount * self.odds - self.amount
        else:
            self.status = BetStatus.LOST
            self.winnings = 0
        
        return self.winnings
    
    def void(self):
        """Void the bet (refund)."""
        self.status = BetStatus.VOID
        self.winnings = 0
    
    def _is_winner(self, actual_result: str) -> bool:
        """Check if the bet was a winner."""
        if self.bet_type in [BetType.HOME_WIN, BetType.AWAY_WIN, BetType.DRAW]:
            return self.selection == actual_result
        elif self.bet_type == BetType.HOME_WIN_DRAW:
            return actual_result in ['home', 'draw']
        elif self.bet_type == BetType.AWAY_WIN_DRAW:
            return actual_result in ['away', 'draw']
        return False
    
    def to_dict(self) -> Dict:
        """Convert to dictionary."""
        return {
            'player': self.player,
            'bet_type': self.bet_type.value,
            'selection': self.selection,
            'amount': self.amount,
            'odds': self.odds,
            'match_id': self.match_id,
            'timestamp': self.timestamp.isoformat(),
            'status': self.status.value,
            'result': self.result,
            'winnings': self.winnings,
            'potential_payout': self.potential_payout
        }


@dataclass 
class Player:
    """Represents a betting player."""
    name: str
    initial_bankroll: float = 1000.0
    current_bankroll: float = 1000.0
    total_bet: float = 0.0
    total_won: float = 0.0
    profit: float = 0.0
    roi: float = 0.0
    bets: List[Bet] = field(default_factory=list)
    favorite_teams: List[str] = field(default_factory=list)
    strategy: BettingStrategy = BettingStrategy.FLAT
    
    def place_bet(self, bet_type: BetType, selection: str, 
                  amount: float, odds: float, match_id: str = None,
                  notes: str = None) -> Bet:
        """Place a new bet."""
        if amount > self.current_bankroll:
            raise ValueError(f"Insufficient funds. Bankroll: ${self.current_bankroll:.2f}, Bet: ${amount:.2f}")
        if amount <= 0:
            raise ValueError("Bet amount must be positive")
        
        bet = Bet(
            player=self.name,
            bet_type=bet_type,
            selection=selection,
            amount=amount,
            odds=odds,
            match_id=match_id,
            notes=notes
        )
        
        self.current_bankroll -= amount
        self.total_bet += amount
        self.bets.append(bet)
        
        return bet
    
    def settle_bet(self, bet: Bet, actual_result: str) -> float:
        """Settle a bet and update stats."""
        winnings = bet.settle(actual_result)
        
        if bet.status == BetStatus.WON:
            self.current_bankroll += winnings + bet.amount
            self.total_won += winnings + bet.amount
        elif bet.status == BetStatus.VOID:
            self.current_bankroll += bet.amount
        
        self.profit = self.total_won - self.total_bet
        self.roi = (self.profit / self.total_bet * 100) if self.total_bet > 0 else 0
        
        return winnings
    
    def void_bet(self, bet: Bet) -> float:
        """Void a bet (refund)."""
        bet.void()
        self.current_bankroll += bet.amount
        self.profit = self.total_won - self.total_bet
        self.roi = (self.profit / self.total_bet * 100) if self.total_bet > 0 else 0
        return bet.amount
    
    def reset(self):
        """Reset player statistics."""
        self.current_bankroll = self.initial_bankroll
        self.total_bet = 0.0
        self.total_won = 0.0
        self.profit = 0.0
        self.roi = 0.0
        self.bets = []
    
    def get_stats(self) -> Dict:
        """Get comprehensive player statistics."""
        total_bets = len(self.bets)
        settled_bets = [b for b in self.bets if b.status != BetStatus.PENDING]
        won_bets = [b for b in settled_bets if b.status == BetStatus.WON]
        lost_bets = [b for b in settled_bets if b.status == BetStatus.LOST]
        
        avg_stake = np.mean([b.amount for b in self.bets]) if self.bets else 0
        avg_odds = np.mean([b.odds for b in self.bets]) if self.bets else 0
        biggest_win = max([b.winnings for b in self.bets], default=0)
        biggest_loss = min([b.winnings for b in self.bets if b.winnings < 0], default=0)
        
        # Streak calculation
        current_streak = 0
        for bet in reversed(self.bets):
            if bet.status == BetStatus.WON:
                current_streak += 1
            elif bet.status == BetStatus.LOST:
                break
        
        return {
            'name': self.name,
            'initial_bankroll': self.initial_bankroll,
            'current_bankroll': self.current_bankroll,
            'total_bet': self.total_bet,
            'total_won': self.total_won,
            'profit': self.profit,
            'roi': self.roi,
            'total_bets': total_bets,
            'settled_bets': len(settled_bets),
            'won_bets': len(won_bets),
            'lost_bets': len(lost_bets),
            'win_rate': (len(won_bets) / len(settled_bets) * 100) if settled_bets else 0,
            'avg_stake': avg_stake,
            'avg_odds': avg_odds,
            'biggest_win': biggest_win,
            'biggest_loss': biggest_loss,
            'current_streak': current_streak,
            'favorite_teams': self.favorite_teams,
            'strategy': self.strategy.value
        }


class BettingEngine:
    """Main betting engine for managing all bets and players."""
    
    def __init__(self, initial_bankroll: float = 1000.0):
        """Initialize the betting engine."""
        self.players: Dict[str, Player] = {}
        self.bets: List[Bet] = []
        self.match_bets: Dict[str, List[Bet]] = {}
        self.initial_bankroll = initial_bankroll
        self.betting_history: List[Dict] = []
        self.campaign_start: datetime = datetime.now()
        
        # Default players
        self.add_player("You", initial_bankroll)
        self.add_player("Friend", initial_bankroll)
    
    # ==================== PLAYER MANAGEMENT ====================
    
    def add_player(self, name: str, bankroll: float = None, 
                   favorite_teams: List[str] = None, strategy: BettingStrategy = None):
        """Add a new player."""
        if bankroll is None:
            bankroll = self.initial_bankroll
        
        if name in self.players:
            raise ValueError(f"Player '{name}' already exists")
        
        player = Player(
            name=name,
            initial_bankroll=bankroll,
            current_bankroll=bankroll,
            favorite_teams=favorite_teams or [],
            strategy=strategy or BettingStrategy.FLAT
        )
        self.players[name] = player
    
    def remove_player(self, name: str, keep_bets: bool = False) -> Dict:
        """Remove a player from the engine."""
        if name not in self.players:
            raise ValueError(f"Player '{name}' not found")
        
        player = self.players[name]
        stats = player.get_stats()
        del self.players[name]
        return stats
    
    def update_player(self, name: str, **kwargs) -> Player:
        """Update player settings."""
        if name not in self.players:
            raise ValueError(f"Player '{name}' not found")
        
        player = self.players[name]
        
        if 'bankroll' in kwargs:
            player.current_bankroll = kwargs['bankroll']
            player.initial_bankroll = kwargs['bankroll']
        
        if 'favorite_teams' in kwargs:
            player.favorite_teams = kwargs['favorite_teams']
        
        if 'strategy' in kwargs:
            player.strategy = kwargs['strategy']
        
        return player
    
    def transfer_bankroll(self, from_player: str, to_player: str, amount: float) -> bool:
        """Transfer bankroll between players."""
        if from_player not in self.players or to_player not in self.players:
            raise ValueError("Both players must exist")
        
        if amount > self.players[from_player].current_bankroll:
            raise ValueError(f"Insufficient funds in {from_player}'s account")
        
        self.players[from_player].current_bankroll -= amount
        self.players[to_player].current_bankroll += amount
        return True
    
    def get_player_count(self) -> int:
        """Get number of players."""
        return len(self.players)
    
    def get_all_player_names(self) -> List[str]:
        """Get list of all player names."""
        return list(self.players.keys())
    
    # ==================== BETTING OPERATIONS ====================
    
    def place_bet(self, player_name: str, match_id: str, 
                  bet_type: BetType, selection: str, 
                  amount: float, odds: float, notes: str = None) -> Bet:
        """Place a bet for a player."""
        if player_name not in self.players:
            raise ValueError(f"Player '{player_name}' not found")
        
        player = self.players[player_name]
        bet = player.place_bet(bet_type, selection, amount, odds, match_id, notes)
        
        self.bets.append(bet)
        
        if match_id not in self.match_bets:
            self.match_bets[match_id] = []
        self.match_bets[match_id].append(bet)
        
        return bet
    
    def place_parlay_bet(self, player_name: str, legs: List[Dict], 
                         total_odds: float, amount: float) -> Bet:
        """Place a parlay (accumulator) bet."""
        if player_name not in self.players:
            raise ValueError(f"Player '{player_name}' not found")
        
        parlay_str = " | ".join([
            f"{l['home']} vs {l['away']}: {l['selection']}"
            for l in legs
        ])
        
        bet = self.place_bet(
            player_name=player_name,
            match_id=f"parlay_{len([b for b in self.bets if 'parlay' in str(b.match_id)])}",
            bet_type=BetType.CORRECT_SCORE,
            selection=parlay_str,
            amount=amount,
            odds=total_odds,
            notes=f"Parlay with {len(legs)} legs"
        )
        
        return bet
    
    def auto_place_bets(self, player_name: str, match_predictions: List[Dict],
                        bet_strategy: str = "proportional", bet_fraction: float = 0.1) -> List[Bet]:
        """Automatically place bets based on predictions."""
        player = self.players.get(player_name)
        if player is None:
            raise ValueError(f"Player '{player_name}' not found")
        
        placed_bets = []
        bankroll = player.current_bankroll
        
        for pred in match_predictions:
            if bankroll < 10:
                break
            
            if bet_strategy == "proportional":
                amount = bankroll * bet_fraction
            elif bet_strategy == "fixed":
                amount = 50
            elif bet_strategy == "martingale":
                last_loss = self._get_last_loss(player_name)
                amount = last_loss * 2 if last_loss > 0 else bankroll * bet_fraction
            elif bet_strategy == "fibonacci":
                amount = self._get_fibonacci_bet(player_name)
            elif bet_strategy == "value":
                ev = self._calculate_expected_value(pred)
                amount = min(bankroll * bet_fraction, abs(ev) * 100) if ev > 0 else 0
            else:
                amount = bankroll * bet_fraction
            
            amount = round(amount, 2)
            if amount < 5:
                continue
            
            bet_type, selection, odds = self._get_best_bet(pred)
            
            if bet_type:
                try:
                    bet = self.place_bet(
                        player_name=player_name,
                        match_id=pred.get('match_id', f"match_{len(placed_bets)}"),
                        bet_type=bet_type,
                        selection=selection,
                        amount=amount,
                        odds=odds
                    )
                    placed_bets.append(bet)
                    bankroll = player.current_bankroll
                except ValueError:
                    continue
        
        return placed_bets
    
    def _get_last_loss(self, player_name: str) -> float:
        """Get last lost bet amount for martingale strategy."""
        player = self.players[player_name]
        for bet in reversed(player.bets):
            if bet.status == BetStatus.LOST:
                return bet.amount
        return 0
    
    def _get_fibonacci_bet(self, player_name: str, sequence: List[int] = None) -> float:
        """Get bet amount based on fibonacci sequence."""
        if sequence is None:
            sequence = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55]
        
        player = self.players[player_name]
        losses = sum(1 for bet in player.bets if bet.status == BetStatus.LOST)
        
        base_unit = 10
        index = min(losses, len(sequence) - 1)
        return sequence[index] * base_unit
    
    def _calculate_expected_value(self, pred: Dict) -> float:
        """Calculate expected value of a bet."""
        home_prob = pred.get('home_win_prob', 0.33)
        away_prob = pred.get('away_win_prob', 0.33)
        draw_prob = pred.get('draw_prob', 0.34)
        
        fair_odds = 3.0
        
        ev_home = home_prob * (fair_odds - 1) - (1 - home_prob)
        ev_away = away_prob * (fair_odds - 1) - (1 - away_prob)
        ev_draw = draw_prob * (fair_odds - 1) - (1 - draw_prob)
        
        return max(ev_home, ev_away, ev_draw)
    
    def _get_best_bet(self, pred: Dict) -> Tuple[Optional[BetType], Optional[str], float]:
        """Get the best bet based on predictions."""
        home_prob = pred.get('home_win_prob', 0)
        away_prob = pred.get('away_win_prob', 0)
        draw_prob = pred.get('draw_prob', 0)
        home_team = pred.get('home_team', 'Home')
        away_team = pred.get('away_team', 'Away')
        
        total = home_prob + away_prob + draw_prob
        if total > 0:
            home_prob /= total
            away_prob /= total
            draw_prob /= total
        
        if home_prob >= away_prob and home_prob >= draw_prob:
            implied_odds = 1 / home_prob if home_prob > 0 else 3.0
            offered_odds = implied_odds * np.random.uniform(0.9, 1.1)
            return BetType.HOME_WIN, home_team, round(offered_odds, 2)
        elif away_prob >= home_prob and away_prob >= draw_prob:
            implied_odds = 1 / away_prob if away_prob > 0 else 3.0
            offered_odds = implied_odds * np.random.uniform(0.9, 1.1)
            return BetType.AWAY_WIN, away_team, round(offered_odds, 2)
        else:
            implied_odds = 1 / draw_prob if draw_prob > 0 else 3.0
            offered_odds = implied_odds * np.random.uniform(0.9, 1.1)
            return BetType.DRAW, "Draw", round(offered_odds, 2)
    
    # ==================== SETTLEMENT ====================
    
    def settle_match(self, match_id: str, home_team: str, away_team: str,
                     home_goals: int, away_goals: int, 
                     home_extra: int = 0, away_extra: int = 0,
                     penalty_winner: str = None) -> Dict:
        """Settle all bets for a completed match."""
        total_home = home_goals + home_extra
        total_away = away_goals + away_extra
        
        if penalty_winner:
            result = "home" if penalty_winner == home_team else "away"
        elif total_home > total_away:
            result = "home"
        elif total_away > total_home:
            result = "away"
        else:
            result = "draw"
        
        settlement = {
            'match_id': match_id,
            'home_team': home_team,
            'away_team': away_team,
            'score': f"{home_goals}-{away_goals}",
            'result': result,
            'bet_results': [],
            'total_staked': 0,
            'total_payout': 0
        }
        
        match_bets = self.match_bets.get(match_id, [])
        
        for bet in match_bets:
            player = self.players[bet.player]
            winnings = player.settle_bet(bet, result)
            
            settlement['bet_results'].append({
                'player': bet.player,
                'bet_type': bet.bet_type.value,
                'selection': bet.selection,
                'amount': bet.amount,
                'odds': bet.odds,
                'status': bet.status.value,
                'winnings': winnings
            })
            
            settlement['total_staked'] += bet.amount
            if bet.status == BetStatus.WON:
                settlement['total_payout'] += bet.amount + winnings
        
        self.betting_history.append(settlement)
        
        return settlement
    
    def settle_bet_by_id(self, bet_id: str, result: str) -> Bet:
        """Settle a specific bet by ID."""
        for bet in self.bets:
            if hash(bet) == int(bet_id) or str(bet.match_id) == bet_id:
                player = self.players[bet.player]
                player.settle_bet(bet, result)
                return bet
        raise ValueError(f"Bet not found: {bet_id}")
    
    def void_match_bets(self, match_id: str) -> int:
        """Void all bets for a match."""
        match_bets = self.match_bets.get(match_id, [])
        voided = 0
        
        for bet in match_bets:
            if bet.status == BetStatus.PENDING:
                player = self.players[bet.player]
                player.void_bet(bet)
                voided += 1
        
        return voided
    
    # ==================== ANALYTICS ====================
    
    def get_player_summary(self, player_name: str) -> Dict:
        """Get betting summary for a player."""
        if player_name not in self.players:
            raise ValueError(f"Player '{player_name}' not found")
        
        return self.players[player_name].get_stats()
    
    def get_all_players_summary(self) -> pd.DataFrame:
        """Get summary for all players as DataFrame."""
        summaries = []
        for name, player in self.players.items():
            summaries.append(player.get_stats())
        return pd.DataFrame(summaries)
    
    def get_leaderboard(self, sort_by: str = 'roi') -> pd.DataFrame:
        """Get player leaderboard sorted by various metrics."""
        df = self.get_all_players_summary()
        
        valid_sort_cols = ['roi', 'profit', 'current_bankroll', 'win_rate', 'total_bets', 'won_bets']
        if sort_by not in valid_sort_cols:
            sort_by = 'roi'
        
        return df.sort_values(sort_by, ascending=False)
    
    def get_match_bets_summary(self, match_id: str) -> Dict:
        """Get summary of bets for a specific match."""
        match_bets = self.match_bets.get(match_id, [])
        
        player_bets = {}
        for bet in match_bets:
            if bet.player not in player_bets:
                player_bets[bet.player] = []
            player_bets[bet.player].append({
                'type': bet.bet_type.value,
                'selection': bet.selection,
                'amount': bet.amount,
                'odds': bet.odds,
                'status': bet.status.value,
                'winnings': bet.winnings
            })
        
        return {
            'match_id': match_id,
            'total_bets': len(match_bets),
            'player_bets': player_bets,
            'total_staked': sum(b.amount for b in match_bets)
        }
    
    def get_betting_statistics(self) -> Dict:
        """Get comprehensive betting statistics."""
        total_bets = len(self.bets)
        settled_bets = [b for b in self.bets if b.status != BetStatus.PENDING]
        won_bets = [b for b in settled_bets if b.status == BetStatus.WON]
        lost_bets = [b for b in settled_bets if b.status == BetStatus.LOST]
        
        by_type = defaultdict(lambda: {'total': 0, 'won': 0, 'staked': 0})
        for bet in self.bets:
            bt = bet.bet_type.value
            by_type[bt]['total'] += 1
            by_type[bt]['staked'] += bet.amount
            if bet.status == BetStatus.WON:
                by_type[bt]['won'] += 1
        
        by_player = {}
        for name, player in self.players.items():
            by_player[name] = {
                'bets': len(player.bets),
                'staked': player.total_bet,
                'won': player.total_won,
                'profit': player.profit
            }
        
        return {
            'total_bets': total_bets,
            'settled_bets': len(settled_bets),
            'won_bets': len(won_bets),
            'lost_bets': len(lost_bets),
            'overall_win_rate': (len(won_bets) / len(settled_bets) * 100) if settled_bets else 0,
            'total_staked': sum(b.amount for b in self.bets),
            'total_winnings': sum(b.winnings for b in self.bets if b.status == BetStatus.WON),
            'by_bet_type': dict(by_type),
            'by_player': by_player,
            'campaign_days': (datetime.now() - self.campaign_start).days
        }
    
    def get_recent_bets(self, player_name: str = None, limit: int = 10) -> List[Dict]:
        """Get recent bets, optionally filtered by player."""
        bets = self.bets
        if player_name:
            bets = [b for b in bets if b.player == player_name]
        return [b.to_dict() for b in sorted(bets, key=lambda x: x.timestamp, reverse=True)[:limit]]
    
    def get_bets_by_match(self, match_id: str) -> List[Bet]:
        """Get all bets for a specific match."""
        return self.match_bets.get(match_id, [])
    
    def get_pending_bets(self) -> List[Bet]:
        """Get all pending bets."""
        return [b for b in self.bets if b.status == BetStatus.PENDING]
    
    # ==================== EXPORT/IMPORT ====================
    
    def export_data(self) -> Dict:
        """Export all betting data."""
        return {
            'players': {name: {
                'name': p.name,
                'initial_bankroll': p.initial_bankroll,
                'current_bankroll': p.current_bankroll,
                'bets': [b.to_dict() for b in p.bets],
                'favorite_teams': p.favorite_teams,
                'strategy': p.strategy.value
            } for name, p in self.players.items()},
            'betting_history': self.betting_history,
            'campaign_start': self.campaign_start.isoformat(),
            'exported_at': datetime.now().isoformat()
        }
    
    def import_data(self, data: Dict) -> bool:
        """Import betting data."""
        try:
            for name, p_data in data.get('players', {}).items():
                if name not in self.players:
                    self.add_player(name, p_data['initial_bankroll'])
                self.players[name].favorite_teams = p_data.get('favorite_teams', [])
            return True
        except Exception as e:
            print(f"Import error: {e}")
            return False
    
    def generate_bet_report(self) -> str:
        """Generate a text report of all betting activity."""
        lines = ["=" * 60]
        lines.append("BETTING REPORT - World Cup 2026 Simulator")
        lines.append("=" * 60)
        lines.append(f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M')}")
        lines.append("")
        
        for name, player in self.players.items():
            summary = self.get_player_summary(name)
            lines.append(f"\n{summary['name']}:")
            lines.append(f"  Bankroll: ${summary['current_bankroll']:.2f}")
            lines.append(f"  Total Bet: ${summary['total_bet']:.2f}")
            lines.append(f"  Total Won: ${summary['total_won']:.2f}")
            lines.append(f"  Profit: ${summary['profit']:.2f}")
            lines.append(f"  ROI: {summary['roi']:.2f}%")
            lines.append(f"  Win Rate: {summary['win_rate']:.1f}%")
            lines.append(f"  Total Bets: {summary['total_bets']}")
            lines.append(f"  Biggest Win: ${summary['biggest_win']:.2f}")
            lines.append(f"  Biggest Loss: ${summary['biggest_loss']:.2f}")
        
        lines.append("\n" + "=" * 60)
        return "\n".join(lines)
    
    def reset(self):
        """Reset all betting activity."""
        for player in self.players.values():
            player.reset()
        self.bets = []
        self.match_bets = {}
        self.betting_history = []
        self.campaign_start = datetime.now()
    
    def reset_player(self, player_name: str):
        """Reset a specific player's betting activity."""
        if player_name in self.players:
            self.players[player_name].reset()


# ==================== UTILITY FUNCTIONS ====================

def calculate_parlay_odds(bets: List[Bet]) -> float:
    """Calculate odds for a parlay bet."""
    return np.prod([bet.odds for bet in bets])


def calculate_hedge_bet(original_bet: Bet, hedge_odds: float, target_profit: float = None) -> Tuple[float, float]:
    """Calculate hedge bet to guarantee profit or minimize loss."""
    original_stake = original_bet.amount
    original_payout = original_stake * original_bet.odds
    
    if target_profit is None:
        hedge_amount = (original_payout - original_stake) / (hedge_odds - 1)
        guaranteed = 0
    else:
        hedge_amount = (original_payout - target_profit) / hedge_odds
        guaranteed = target_profit - original_stake + hedge_amount
    
    return hedge_amount, guaranteed


def calculate_american_odds(decimal_odds: float) -> int:
    """Convert decimal odds to American odds."""
    if decimal_odds >= 2:
        return int((decimal_odds - 1) * 100)
    else:
        return int(-100 / (decimal_odds - 1))


def calculate_implied_probability(odds: float) -> float:
    """Calculate implied probability from decimal odds."""
    return 1 / odds


def calculate_kelly_criterion(win_prob: float, odds: float, fraction: float = 0.5) -> float:
    """Calculate Kelly criterion bet size."""
    kelly = (win_prob * odds - (1 - win_prob)) / odds
    return max(0, kelly * fraction)

