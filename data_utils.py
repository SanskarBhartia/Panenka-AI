"""
Data utilities for the World Cup 2026 Simulator.
Contains team data, venue information, and helper functions.
"""

import pandas as pd
import numpy as np
from typing import Dict, List, Tuple, Optional
from dataclasses import dataclass


# All 48 teams from the 2026 World Cup with FIFA rankings (simulated)
TEAM_DATA = {
    # Pot 1 (Hosts + Top ranked)
    'Spain': {'fifa_rank': 1, 'elo': 1850, 'confederation': 'UEFA', 'pot': 1},
    'Argentina': {'fifa_rank': 2, 'elo': 1820, 'confederation': 'CONMEBOL', 'pot': 1},
    'France': {'fifa_rank': 3, 'elo': 1810, 'confederation': 'UEFA', 'pot': 1},
    'England': {'fifa_rank': 4, 'elo': 1790, 'confederation': 'UEFA', 'pot': 1},
    'Brazil': {'fifa_rank': 5, 'elo': 1830, 'confederation': 'CONMEBOL', 'pot': 1},
    'Belgium': {'fifa_rank': 6, 'elo': 1770, 'confederation': 'UEFA', 'pot': 1},
    'Portugal': {'fifa_rank': 7, 'elo': 1780, 'confederation': 'UEFA', 'pot': 1},
    'Netherlands': {'fifa_rank': 8, 'elo': 1760, 'confederation': 'UEFA', 'pot': 1},
    'Germany': {'fifa_rank': 9, 'elo': 1750, 'confederation': 'UEFA', 'pot': 1},
    'Italy': {'fifa_rank': 10, 'elo': 1740, 'confederation': 'UEFA', 'pot': 1},
    'Mexico': {'fifa_rank': 11, 'elo': 1700, 'confederation': 'CONCACAF', 'pot': 1, 'is_host': True},
    'USA': {'fifa_rank': 12, 'elo': 1690, 'confederation': 'CONCACAF', 'pot': 1, 'is_host': True},
    
    # Pot 2
    'Croatia': {'fifa_rank': 13, 'elo': 1720, 'confederation': 'UEFA', 'pot': 2},
    'Uruguay': {'fifa_rank': 14, 'elo': 1710, 'confederation': 'CONMEBOL', 'pot': 2},
    'Japan': {'fifa_rank': 15, 'elo': 1700, 'confederation': 'AFC', 'pot': 2},
    'Morocco': {'fifa_rank': 16, 'elo': 1690, 'confederation': 'CAF', 'pot': 2},
    'Switzerland': {'fifa_rank': 17, 'elo': 1680, 'confederation': 'UEFA', 'pot': 2},
    'Korea Republic': {'fifa_rank': 18, 'elo': 1670, 'confederation': 'AFC', 'pot': 2},
    'Senegal': {'fifa_rank': 19, 'elo': 1660, 'confederation': 'CAF', 'pot': 2},
    'Iran': {'fifa_rank': 20, 'elo': 1650, 'confederation': 'AFC', 'pot': 2},
    'Colombia': {'fifa_rank': 21, 'elo': 1680, 'confederation': 'CONMEBOL', 'pot': 2},
    'Denmark': {'fifa_rank': 22, 'elo': 1670, 'confederation': 'UEFA', 'pot': 2},
    'Canada': {'fifa_rank': 23, 'elo': 1600, 'confederation': 'CONCACAF', 'pot': 2, 'is_host': True},
    
    # Pot 3
    'Australia': {'fifa_rank': 24, 'elo': 1640, 'confederation': 'AFC', 'pot': 3},
    'Poland': {'fifa_rank': 25, 'elo': 1630, 'confederation': 'UEFA', 'pot': 3},
    'Austria': {'fifa_rank': 26, 'elo': 1620, 'confederation': 'UEFA', 'pot': 3},
    'Egypt': {'fifa_rank': 27, 'elo': 1610, 'confederation': 'CAF', 'pot': 3},
    'Tunisia': {'fifa_rank': 28, 'elo': 1600, 'confederation': 'CAF', 'pot': 3},
    'Nigeria': {'fifa_rank': 29, 'elo': 1590, 'confederation': 'CAF', 'pot': 3},
    'Ghana': {'fifa_rank': 30, 'elo': 1580, 'confederation': 'CAF', 'pot': 3},
    'Algeria': {'fifa_rank': 31, 'elo': 1570, 'confederation': 'CAF', 'pot': 3},
    'Ecuador': {'fifa_rank': 32, 'elo': 1600, 'confederation': 'CONMEBOL', 'pot': 3},
    'Ivory Coast': {'fifa_rank': 33, 'elo': 1560, 'confederation': 'CAF', 'pot': 3},
    'Scotland': {'fifa_rank': 34, 'elo': 1550, 'confederation': 'UEFA', 'pot': 3},
    'Cape Verde': {'fifa_rank': 35, 'elo': 1540, 'confederation': 'CAF', 'pot': 3},
    
    # Pot 4
    'South Africa': {'fifa_rank': 36, 'elo': 1530, 'confederation': 'CAF', 'pot': 4},
    'Qatar': {'fifa_rank': 37, 'elo': 1520, 'confederation': 'AFC', 'pot': 4},
    'Saudi Arabia': {'fifa_rank': 38, 'elo': 1510, 'confederation': 'AFC', 'pot': 4},
    'Paraguay': {'fifa_rank': 39, 'elo': 1550, 'confederation': 'CONMEBOL', 'pot': 4},
    'Uzbekistan': {'fifa_rank': 40, 'elo': 1500, 'confederation': 'AFC', 'pot': 4},
    'Jordan': {'fifa_rank': 41, 'elo': 1490, 'confederation': 'AFC', 'pot': 4},
    'New Zealand': {'fifa_rank': 42, 'elo': 1480, 'confederation': 'OFC', 'pot': 4},
    'Panama': {'fifa_rank': 43, 'elo': 1470, 'confederation': 'CONCACAF', 'pot': 4},
    'Haiti': {'fifa_rank': 44, 'elo': 1460, 'confederation': 'CONCACAF', 'pot': 4},
    'Curaçao': {'fifa_rank': 45, 'elo': 1450, 'confederation': 'CONCACAF', 'pot': 4},
    'Norway': {'fifa_rank': 46, 'elo': 1550, 'confederation': 'UEFA', 'pot': 3},
    'South Korea': {'fifa_rank': 47, 'elo': 1670, 'confederation': 'AFC', 'pot': 2},
    
    # UEFA Path Winners (added to complete all groups)
    'Turkey': {'fifa_rank': 48, 'elo': 1580, 'confederation': 'UEFA', 'pot': 4},
    'Ukraine': {'fifa_rank': 49, 'elo': 1570, 'confederation': 'UEFA', 'pot': 4},
    'Iraq': {'fifa_rank': 50, 'elo': 1540, 'confederation': 'AFC', 'pot': 4},
    'DR Congo': {'fifa_rank': 51, 'elo': 1520, 'confederation': 'CAF', 'pot': 4},
}


# Final Groups from information.txt
GROUPS = {
    'A': ['Mexico', 'South Africa', 'South Korea', 'Denmark'],  # Denmark as UEFA Path D winner
    'B': ['Canada', 'Italy', 'Qatar', 'Switzerland'],
    'C': ['Brazil', 'Morocco', 'Haiti', 'Scotland'],
    'D': ['USA', 'Paraguay', 'Australia', 'Turkey'],  # Turkey as UEFA Path C winner
    'E': ['Germany', 'Curaçao', 'Ivory Coast', 'Ecuador'],
    'F': ['Netherlands', 'Japan', 'Ukraine', 'Tunisia'],  # Ukraine as UEFA Path B winner
    'G': ['Belgium', 'Egypt', 'Iran', 'New Zealand'],
    'H': ['Spain', 'Cape Verde', 'Saudi Arabia', 'Uruguay'],
    'I': ['France', 'Senegal', 'Iraq', 'Norway'],  # Iraq as Inter-confederation Path 2 winner
    'J': ['Argentina', 'Algeria', 'Austria', 'Jordan'],
    'K': ['Portugal', 'DR Congo', 'Uzbekistan', 'Colombia'],  # DR Congo as Inter-confederation Path 1 winner
    'L': ['England', 'Croatia', 'Ghana', 'Panama'],
}


# Venues and cities
VENUES = {
    'Estadio Banorte': {'city': 'Mexico City', 'country': 'Mexico', 'capacity': 83000, 'latitude': 19.4326, 'longitude': -99.1332},
    'AT&T Stadium': {'city': 'Dallas (Arlington)', 'country': 'USA', 'capacity': 94000, 'latitude': 32.7473, 'longitude': -97.0944},
    'MetLife Stadium': {'city': 'New York/New Jersey', 'country': 'USA', 'capacity': 82500, 'latitude': 40.8135, 'longitude': -74.0744},
    'Mercedes-Benz Stadium': {'city': 'Atlanta', 'country': 'USA', 'capacity': 75000, 'latitude': 33.7553, 'longitude': -84.4010},
    'GEHA Field at Arrowhead': {'city': 'Kansas City', 'country': 'USA', 'capacity': 73000, 'latitude': 39.0489, 'longitude': -94.4839},
    'NRG Stadium': {'city': 'Houston', 'country': 'USA', 'capacity': 72000, 'latitude': 29.6852, 'longitude': -95.4102},
    "Levi's Stadium": {'city': 'San Francisco Bay Area', 'country': 'USA', 'capacity': 71000, 'latitude': 37.4030, 'longitude': -121.9703},
    'SoFi Stadium': {'city': 'Los Angeles', 'country': 'USA', 'capacity': 70000, 'latitude': 33.9533, 'longitude': -118.3347},
    'Lincoln Financial Field': {'city': 'Philadelphia', 'country': 'USA', 'capacity': 69000, 'latitude': 39.9012, 'longitude': -75.1680},
    'Lumen Field': {'city': 'Seattle', 'country': 'USA', 'capacity': 69000, 'latitude': 47.5952, 'longitude': -122.3316},
    'Gillette Stadium': {'city': 'Boston', 'country': 'USA', 'capacity': 65000, 'latitude': 42.0909, 'longitude': -71.2643},
    'Hard Rock Stadium': {'city': 'Miami', 'country': 'USA', 'capacity': 65000, 'latitude': 25.9579, 'longitude': -80.2389},
    'Estadio BBVA': {'city': 'Monterrey', 'country': 'Mexico', 'capacity': 53500, 'latitude': 25.6100, 'longitude': -100.2489},
    'Estadio Akron': {'city': 'Guadalajara', 'country': 'Mexico', 'capacity': 48000, 'latitude': 20.7094, 'longitude': -103.4115},
    'BC Place': {'city': 'Vancouver', 'country': 'Canada', 'capacity': 54000, 'latitude': 49.2771, 'longitude': -123.1117},
    'BMO Field': {'city': 'Toronto', 'country': 'Canada', 'capacity': 45500, 'latitude': 43.6435, 'longitude': -79.4191},
}


# Host cities with regional clustering
REGION_CLUSTERS = {
    'Western': ['Vancouver', 'Seattle', 'San Francisco Bay Area', 'Los Angeles'],
    'Central': ['Guadalajara', 'Mexico City', 'Monterrey', 'Houston', 'Dallas', 'Kansas City'],
    'Eastern': ['Atlanta', 'Miami', 'Toronto', 'Boston', 'Philadelphia', 'New York/New Jersey'],
}


# Match schedule phases
MATCH_DAYS = {
    'Group Stage MD1': '2026-06-11',
    'Group Stage MD2': '2026-06-18',
    'Group Stage MD3': '2026-06-24',
    'Round of 32': '2026-06-28',
    'Round of 16': '2024-07-04',
    'Quarterfinals': '2026-07-09',
    'Semifinals': '2026-07-14',
    'Third Place': '2026-07-18',
    'Final': '2026-07-19',
}


@dataclass
class Team:
    """Represents a team in the tournament."""
    name: str
    fifa_rank: int
    elo: int
    confederation: str
    pot: int
    is_host: bool = False
    group: str = None
    points: int = 0
    goals_for: int = 0
    goals_against: int = 0
    wins: int = 0
    draws: int = 0
    losses: int = 0
    
    def reset_stats(self):
        """Reset tournament statistics."""
        self.points = 0
        self.goals_for = 0
        self.goals_against = 0
        self.wins = 0
        self.draws = 0
        self.losses = 0


def get_team(name: str) -> Team:
    """Get a Team object by name."""
    if name not in TEAM_DATA:
        raise ValueError(f"Team {name} not found")
    data = TEAM_DATA[name]
    return Team(
        name=name,
        fifa_rank=data['fifa_rank'],
        elo=data['elo'],
        confederation=data['confederation'],
        pot=data['pot'],
        is_host=data.get('host', False),
        group=next((g for g, teams in GROUPS.items() if name in teams), None)
    )


def get_all_teams() -> List[Team]:
    """Get all 48 teams as Team objects."""
    return [get_team(name) for name in TEAM_DATA.keys()]


def get_group_teams(group: str) -> List[Team]:
    """Get all teams in a specific group."""
    return [get_team(name) for name in GROUPS.get(group, [])]


def create_team_dataframe() -> pd.DataFrame:
    """Create a DataFrame with all team information."""
    data = []
    for name, info in TEAM_DATA.items():
        group = next((g for g, teams in GROUPS.items() if name in teams), None)
        data.append({
            'Team': name,
            'FIFA_Rank': info['fifa_rank'],
            'ELO': info['elo'],
            'Confederation': info['confederation'],
            'Pot': info['pot'],
            'Is_Host': info.get('host', False),
            'Group': group,
        })
    return pd.DataFrame(data)


def get_venue_info(venue_name: str) -> Dict:
    """Get venue information."""
    return VENUES.get(venue_name, {})


def simulate_score(home_elo: int, away_elo: int, home_advantage: float = 50) -> Tuple[int, int]:
    """
    Simulate a match score based on ELO ratings.
    
    Args:
        home_elo: Home team's ELO rating
        away_elo: Away team's ELO rating
        home_advantage: ELO advantage for home team (default 50)
    
    Returns:
        Tuple of (home_goals, away_goals)
    """
    # Calculate expected score
    expected_home = 1 / (1 + 10 ** ((away_elo - (home_elo + home_advantage)) / 400))
    
    # Generate goals using Poisson distribution
    lambda_home = 1.5 + (home_elo - away_elo) / 200 + home_advantage / 100
    lambda_away = 1.5 + (away_elo - home_elo) / 200
    
    # Add some randomness
    lambda_home = max(0.1, lambda_home + np.random.normal(0, 0.5))
    lambda_away = max(0.1, lambda_away + np.random.normal(0, 0.5))
    
    home_goals = np.random.poisson(lambda_home)
    away_goals = np.random.poisson(lambda_away)
    
    return home_goals, away_goals

