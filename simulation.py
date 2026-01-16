"""
Tournament Simulation Engine for World Cup 2026.
Handles group stages, knockout rounds, and Monte Carlo simulations.
"""

import numpy as np
import pandas as pd
from typing import Dict, List, Tuple, Optional, Set
from dataclasses import dataclass, field
from datetime import datetime
from collections import defaultdict
import random
import json

from data_utils import (
    GROUPS, VENUES, TEAM_DATA, get_team, get_all_teams,
    get_group_teams, simulate_score, Team
)
from models import MatchPredictor, SimplePredictor, MatchFeatures
from betting_engine import BettingEngine, BetType


@dataclass
class Match:
    """Represents a single match in the tournament."""
    match_id: str
    round_name: str
    home_team: str
    away_team: str
    home_goals: Optional[int] = None
    away_goals: Optional[int] = None
    venue: Optional[str] = None
    date: Optional[str] = None
    is_played: bool = False
    winner: Optional[str] = None
    is_neutral: bool = False
    extra_time: bool = False
    penalty_winner: Optional[str] = None
    
    @property
    def result_str(self) -> str:
        """Get match result as string."""
        if not self.is_played:
            return f"{self.home_team} vs {self.away_team}"
        return f"{self.home_team} {self.home_goals} - {self.away_goals} {self.away_team}"


@dataclass
class GroupStandings:
    """Standings for a group."""
    group_name: str
    teams: List[Dict] = field(default_factory=list)
    
    def update(self, team: str, goals_for: int, goals_against: int, 
               win: bool, draw: bool):
        """Update standings with match result."""
        existing = next((t for t in self.teams if t['team'] == team), None)
        if existing:
            existing['gf'] += goals_for
            existing['ga'] += goals_against
            existing['gd'] = existing['gf'] - existing['ga']
            if win:
                existing['pts'] += 3
                existing['w'] += 1
            elif draw:
                existing['pts'] += 1
                existing['d'] += 1
            else:
                existing['l'] += 1
        else:
            self.teams.append({
                'team': team,
                'pts': 3 if win else (1 if draw else 0),
                'w': 1 if win else 0,
                'd': 1 if draw else 0,
                'l': 1 if not (win or draw) else 0,
                'gf': goals_for,
                'ga': goals_against,
                'gd': goals_for - goals_against
            })
        
        # Sort by points, then goal difference, then goals scored
        self.teams.sort(key=lambda x: (x['pts'], x['gd'], x['gf']), reverse=True)


class TournamentSimulator:
    """Main tournament simulation engine."""
    
    def __init__(self, use_ml: bool = True, verbose: bool = False):
        """
        Initialize the tournament simulator.
        
        Args:
            use_ml: Whether to use ML predictions for match outcomes
            verbose: Verbose output
        """
        self.use_ml = use_ml
        self.verbose = verbose
        self.matches: List[Match] = []
        self.group_standings: Dict[str, GroupStandings] = {}
        self.teams_in_tournament: Set[str] = set()
        self.qualified_teams: List[str] = []
        self.betting_engine = BettingEngine()
        
        # Initialize predictor
        if use_ml:
            self.predictor = MatchPredictor(use_dl=True)
            # Train with synthetic data
            self._train_predictor()
        else:
            self.predictor = SimplePredictor()
        
        # Set up tournament
        self._setup_groups()
    
    def _train_predictor(self):
        """Train the ML predictor with synthetic data."""
        try:
            from models import generate_synthetic_matches
            synthetic_matches = generate_synthetic_matches(500)
            X, y = self.predictor.create_training_data(synthetic_matches)
            self.predictor.train(X, y, verbose=self.verbose)
            print("ML predictor trained successfully")
        except Exception as e:
            print(f"Warning: Could not train ML predictor: {e}")
            self.predictor = SimplePredictor()
            self.use_ml = False
    
    def _setup_groups(self):
        """Initialize group standings."""
        for group_name in GROUPS.keys():
            self.group_standings[group_name] = GroupStandings(group_name)
            for team_name in GROUPS[group_name]:
                self.teams_in_tournament.add(team_name)
                # Initialize team in standings
                self.group_standings[group_name].teams.append({
                    'team': team_name,
                    'pts': 0, 'w': 0, 'd': 0, 'l': 0,
                    'gf': 0, 'ga': 0, 'gd': 0
                })
    
    def generate_match_id(self, round_name: str, match_num: int) -> str:
        """Generate a unique match ID."""
        return f"{round_name}_{match_num}"
    
    def simulate_group_stage(self) -> Dict[str, List[str]]:
        """
        Simulate the group stage.
        
        Returns:
            Dictionary mapping group names to qualified team lists
        """
        qualified = {}
        match_num = 0
        
        for group_name, teams in GROUPS.items():
            if self.verbose:
                print(f"\n=== Group {group_name} ===")
            
            standings = self.group_standings[group_name]
            
            # Each team plays every other team (3 matchdays * 2 matches per day)
            for i, home_team in enumerate(teams):
                for j, away_team in enumerate(teams):
                    if i >= j:
                        continue
                    
                    match_num += 1
                    match_id = self.generate_match_id("Group", match_num)
                    
                    # Simulate match
                    home_data = TEAM_DATA.get(home_team, {})
                    away_data = TEAM_DATA.get(away_team, {})
                    
                    if self.use_ml:
                        pred = self.predictor.predict_match(home_data, away_data)
                        home_goals, away_goals = self._score_from_prediction(pred)
                    else:
                        home_elo = home_data.get('elo', 1500)
                        away_elo = away_data.get('elo', 1500)
                        home_goals, away_goals = simulate_score(home_elo, away_elo)
                    
                    # Update standings
                    win = home_goals > away_goals
                    draw = home_goals == away_goals
                    
                    standings.update(home_team, home_goals, away_goals, win, draw)
                    standings.update(away_team, away_goals, home_goals, not win and not draw, draw)
                    
                    if self.verbose:
                        print(f"  {home_team} {home_goals} - {away_goals} {away_team}")
            
            # Sort and get qualified teams
            standings.teams.sort(key=lambda x: (x['pts'], x['gd'], x['gf']), reverse=True)
            qualified[group_name] = [t['team'] for t in standings.teams[:2]]
            
            # Also track 3rd place teams for best 8 selection
            if len(standings.teams) > 2:
                third_place = standings.teams[2]
                standings.teams[2]['third_place'] = True
        
        self.qualified_teams = qualified
        return qualified
    
    def _score_from_prediction(self, pred: Dict) -> Tuple[int, int]:
        """Convert prediction probabilities to a simulated score."""
        # Sample from predicted probabilities
        outcomes = ['home', 'draw', 'away']
        probs = [pred['home_win_prob'], pred['draw_prob'], pred['away_win_prob']]
        
        # Normalize
        probs = [p / sum(probs) for p in probs]
        
        # Determine winner
        outcome = np.random.choice(outcomes, p=probs)
        
        # Generate goals based on expected values with some variance
        exp_home = pred.get('expected_home_goals', 1.5)
        exp_away = pred.get('expected_away_goals', 1.5)
        
        # Add randomness
        home_goals = max(0, int(np.random.normal(exp_home, 0.8)))
        away_goals = max(0, int(np.random.normal(exp_away, 0.8)))
        
        # Ensure correct outcome
        if outcome == 'home' and home_goals <= away_goals:
            home_goals = away_goals + 1
        elif outcome == 'away' and away_goals <= home_goals:
            away_goals = home_goals + 1
        elif outcome == 'draw' and home_goals != away_goals:
            away_goals = home_goals
        
        return home_goals, away_goals
    
    def _get_best_third_place(self, qualified: Dict[str, List[str]]) -> List[str]:
        """Get the 8 best third-place teams."""
        third_place_teams = []
        
        for group_name, teams in qualified.items():
            standings = self.group_standings[group_name]
            if len(standings.teams) > 2:
                third = standings.teams[2]
                third_place_teams.append({
                    'team': third['team'],
                    'group': group_name,
                    'pts': third['pts'],
                    'gd': third['gd'],
                    'gf': third['gf']
                })
        
        # Sort by points, goal difference, goals scored
        third_place_teams.sort(key=lambda x: (x['pts'], x['gd'], x['gf']), reverse=True)
        
        return [t['team'] for t in third_place_teams[:8]]
    
    def simulate_knockout_stage(self, qualified: Dict[str, List[str]], 
                                third_place: List[str] = None) -> Tuple[str, List[Match]]:
        """
        Simulate the knockout stage.
        
        Args:
            qualified: Dictionary of group-qualified teams
            third_place: List of best third-place qualifiers
        
        Returns:
            Tuple of (tournament_winner, list of knockout matches)
        """
        if third_place is None:
            third_place = self._get_best_third_place(qualified)
        
        knockout_matches = []
        match_num = 0
        
        # Round of 32: 12 group winners + 8 third-place (need to determine matchups)
        round32_teams = []
        for group_name, teams in qualified.items():
            round32_teams.extend(teams[:1])  # Group winners
        
        # Add third place teams (simplified - in reality there are complex rules)
        round32_teams.extend(third_place)
        
        # Create Round of 32 matchups (simplified)
        random.shuffle(round32_teams)
        round32_matches = []
        for i in range(0, len(round32_teams), 2):
            if i + 1 < len(round32_teams):
                round32_matches.append((round32_teams[i], round32_teams[i + 1]))
        
        # Simulate Round of 32
        round16_teams = []
        for home, away in round32_matches:
            match_num += 1
            match_id = self.generate_match_id("Round32", match_num)
            
            winner = self._simulate_knockout_match(home, away, match_id, "Round of 32")
            knockout_matches.append(Match(
                match_id=match_id,
                round_name="Round of 32",
                home_team=home,
                away_team=away,
                is_played=True,
                winner=winner,
                is_neutral=True
            ))
            round16_teams.append(winner)
        
        # Round of 16
        random.shuffle(round16_teams)
        quarterfinal_teams = []
        for i in range(0, len(round16_teams), 2):
            if i + 1 < len(round16_teams):
                home, away = round16_teams[i], round16_teams[i + 1]
                match_num += 1
                match_id = self.generate_match_id("Round16", match_id)
                
                winner = self._simulate_knockout_match(home, away, match_id, "Round of 16")
                knockout_matches.append(Match(
                    match_id=match_id,
                    round_name="Round of 16",
                    home_team=home,
                    away_team=away,
                    is_played=True,
                    winner=winner,
                    is_neutral=True
                ))
                quarterfinal_teams.append(winner)
        
        # Quarterfinals
        semifinal_teams = []
        for i in range(0, len(quarterfinal_teams), 2):
            if i + 1 < len(quarterfinal_teams):
                home, away = quarterfinal_teams[i], quarterfinal_teams[i + 1]
                match_num += 1
                match_id = self.generate_match_id("Quarterfinal", match_id)
                
                winner = self._simulate_knockout_match(home, away, match_id, "Quarterfinal")
                knockout_matches.append(Match(
                    match_id=match_id,
                    round_name="Quarterfinal",
                    home_team=home,
                    away_team=away,
                    is_played=True,
                    winner=winner,
                    is_neutral=True
                ))
                semifinal_teams.append(winner)
        
        # Semifinals
        final_teams = []
        for i in range(0, len(semifinal_teams), 2):
            if i + 1 < len(semifinal_teams):
                home, away = semifinal_teams[i], semifinal_teams[i + 1]
                match_num += 1
                match_id = self.generate_match_id("Semifinal", match_id)
                
                winner = self._simulate_knockout_match(home, away, match_id, "Semifinal")
                knockout_matches.append(Match(
                    match_id=match_id,
                    round_name="Semifinal",
                    home_team=home,
                    away_team=away,
                    is_played=True,
                    winner=winner,
                    is_neutral=True
                ))
                final_teams.append(winner)
        
        # Third place match
        if len(final_teams) == 2:
            match_num += 1
            match_id = self.generate_match_id("ThirdPlace", match_id)
            
            # Losers of semifinals play for third place
            third_place_match = [
                m for m in knockout_matches if m.round_name == "Semifinal" 
                and m.winner not in final_teams
            ]
            
            if len(third_place_match) >= 2:
                loser1 = [m.home_team if m.away_team in final_teams else m.away_team 
                         for m in third_place_match if m.winner in final_teams][0]
                loser2 = [m.away_team if m.home_team in final_teams else m.home_team 
                         for m in third_place_match if m.winner in final_teams][0]
                
                third_winner = self._simulate_knockout_match(loser1, loser2, match_id, "Third Place")
                knockout_matches.append(Match(
                    match_id=match_id,
                    round_name="Third Place",
                    home_team=loser1,
                    away_team=loser2,
                    is_played=True,
                    winner=third_winner,
                    is_neutral=True
                ))
        
        # Final
        if len(final_teams) == 2:
            match_num += 1
            match_id = self.generate_match_id("Final", match_id)
            
            winner = self._simulate_knockout_match(final_teams[0], final_teams[1], 
                                                   match_id, "Final")
            knockout_matches.append(Match(
                match_id=match_id,
                round_name="Final",
                home_team=final_teams[0],
                away_team=final_teams[1],
                is_played=True,
                winner=winner,
                is_neutral=True
            ))
            
            return winner, knockout_matches
        
        return None, knockout_matches
    
    def _simulate_knockout_match(self, home_team: str, away_team: str,
                                  match_id: str, round_name: str) -> str:
        """Simulate a single knockout match."""
        home_data = TEAM_DATA.get(home_team, {})
        away_data = TEAM_DATA.get(away_team, {})
        
        if self.use_ml:
            pred = self.predictor.predict_match(home_data, away_data, is_neutral=True)
            home_goals, away_goals = self._score_from_prediction(pred)
        else:
            home_elo = home_data.get('elo', 1500)
            away_elo = away_data.get('elo', 1500)
            home_goals, away_goals = simulate_score(home_elo, away_elo, home_advantage=25)
        
        # Handle draw in knockout
        if home_goals == away_goals:
            # Extra time
            home_extra = np.random.randint(0, 2)
            away_extra = np.random.randint(0, 2)
            home_goals += home_extra
            away_goals += away_extra
            
            # Penalties if still tied
            if home_goals == away_goals:
                # Simple penalty simulation
                home_pen = np.random.randint(3, 6)
                away_pen = np.random.randint(3, 6)
                
                while home_pen == away_pen:
                    home_pen += np.random.randint(0, 2)
                    away_pen += np.random.randint(0, 2)
                
                return home_team if home_pen > away_pen else away_team
        
        return home_team if home_goals > away_goals else away_team
    
    def simulate_tournament(self, place_bets: bool = True, 
                           auto_bet_players: List[str] = None) -> Dict:
        """
        Simulate a complete tournament.
        
        Args:
            place_bets: Whether to place bets
            auto_bet_players: List of players to auto-bet for
        
        Returns:
            Dictionary with tournament results
        """
        # Reset state
        self._setup_groups()
        if place_bets:
            self.betting_engine.reset()
        
        # Simulate group stage
        qualified = self.simulate_group_stage()
        
        # Get best third place teams
        third_place = self._get_best_third_place(qualified)
        
        # Simulate knockout stage
        winner, knockout_matches = self.simulate_knockout_stage(qualified, third_place)
        
        # Auto-bet if requested
        if place_bets and auto_bet_players:
            for player in auto_bet_players:
                try:
                    self.betting_engine.auto_place_bets(player, [])
                except:
                    pass
        
        return {
            'winner': winner,
            'qualified': qualified,
            'third_place': third_place,
            'group_standings': {
                g: s.teams for g, s in self.group_standings.items()
            },
            'knockout_matches': knockout_matches,
            'betting_summary': self.betting_engine.get_all_players_summary()
        }
    
    def monte_carlo_simulation(self, n_iterations: int = 100,
                               place_bets: bool = True) -> Dict:
        """
        Run Monte Carlo simulation of the tournament.
        
        Args:
            n_iterations: Number of tournament simulations
            place_bets: Whether to track betting results
        
        Returns:
            Dictionary with Monte Carlo results
        """
        from collections import Counter
        
        winners = Counter()
        top4 = Counter()
        group_winners = Counter()
        qualified_32 = Counter()
        
        betting_results = {
            'You': {'wins': 0, 'profit': 0, 'roi': 0},
            'Friend': {'wins': 0, 'profit': 0, 'roi': 0}
        }
        
        for i in range(n_iterations):
            if self.verbose and i % 10 == 0:
                print(f"Simulation {i + 1}/{n_iterations}")
            
            # Reset for new simulation
            self._setup_groups()
            if place_bets:
                self.betting_engine.reset()
            
            # Run simulation
            result = self.simulate_tournament(place_bets=place_bets)
            
            # Track winners
            winners[result['winner']] += 1
            
            # Track top 4 (simplified - need to track all semi-finalists)
            # For now, just track group winners
            for group, teams in result['qualified'].items():
                group_winners[teams[0]] += 1
                for t in teams[:2]:  # Top 2 from each group
                    qualified_32[t] += 1
        
        # Calculate probabilities
        n = n_iterations
        champion_probs = {team: count / n for team, count in winners.most_common(10)}
        group_winner_probs = {team: count / n for team, count in group_winners.most_common(10)}
        qualified_probs = {team: count / n for team, count in qualified_32.most_common(20)}
        
        return {
            'n_iterations': n_iterations,
            'champion_probabilities': champion_probs,
            'group_winner_probabilities': group_winner_probs,
            'qualified_probabilities': qualified_probs,
            'betting_results': betting_results
        }
    
    def get_bracket_view(self) -> str:
        """Generate a text representation of the tournament bracket."""
        lines = []
        lines.append("=" * 60)
        lines.append("WORLD CUP 2026 TOURNAMENT BRACKET")
        lines.append("=" * 60)
        
        for group_name, standings in self.group_standings.items():
            lines.append(f"\n--- Group {group_name} ---")
            for i, team in enumerate(standings.teams):
                lines.append(f"  {i+1}. {team['team']} - {team['pts']}pts ({team['gf']}-{team['ga']})")
        
        return "\n".join(lines)


class MonteCarloAnalyzer:
    """Analyzer for Monte Carlo simulation results."""
    
    def __init__(self, simulator: TournamentSimulator):
        self.simulator = simulator
    
    def run_analysis(self, n_iterations: int = 500) -> Dict:
        """Run comprehensive Monte Carlo analysis."""
        return self.simulator.monte_carlo_simulation(n_iterations)
    
    def get_champion_probabilities(self) -> pd.DataFrame:
        """Get champion probabilities as DataFrame."""
        results = self.run_analysis(100)
        
        data = []
        for team, prob in results['champion_probabilities'].items():
            data.append({
                'Team': team,
                'Champion_Probability': f"{prob*100:.1f}%"
            })
        
        return pd.DataFrame(data).sort_values('Champion_Probability', ascending=False)
    
    def compare_betting_strategies(self, strategies: List[str] = None) -> Dict:
        """Compare different betting strategies."""
        if strategies is None:
            strategies = ['proportional', 'fixed', 'value']
        
        results = {}
        for strategy in strategies:
            self.simulator._setup_groups()
            self.simulator.betting_engine.reset()
            
            for i in range(50):
                self.simulator.simulate_tournament(
                    place_bets=True,
                    auto_bet_players=['You', 'Friend']
                )
            
            summary = self.simulator.betting_engine.get_all_players_summary()
            results[strategy] = summary.to_dict('records')
        
        return results

