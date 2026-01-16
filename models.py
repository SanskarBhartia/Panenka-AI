"""
Machine Learning models for World Cup 2026 match prediction.
Includes Logistic Regression, Random Forest, XGBoost.
Note: LSTM/GRU disabled due to TensorFlow compatibility issues.
"""

import numpy as np
import pandas as pd
from typing import Dict, List, Tuple, Optional
from dataclasses import dataclass
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report
import warnings
warnings.filterwarnings('ignore')

# Try to import XGBoost
HAS_XGB = False
try:
    import xgboost as xgb
    HAS_XGB = True
except ImportError:
    print("XGBoost not available.")

# LSTM/GRU disabled for now due to TensorFlow compatibility
# They can be re-enabled if TensorFlow works properly
USE_DL = False


@dataclass
class MatchFeatures:
    """Container for match features used for prediction."""
    home_elo: float
    away_elo: float
    elo_diff: float
    home_rank: float
    away_rank: float
    rank_diff: float
    home_advantage: float = 50.0
    is_neutral: bool = False
    home_is_host: bool = False
    confederation_bonus: float = 0.0


class MatchPredictor:
    """Main class for match prediction using ensemble of ML models."""
    
    def __init__(self, use_dl: bool = False):
        """
        Initialize the match predictor with all models.
        
        Args:
            use_dl: Whether to include deep learning models (currently disabled)
        """
        global USE_DL
        USE_DL = use_dl and False  # Disabled for now
        self.scaler = StandardScaler()
        self.models = {}
        self.is_trained = False
        
        # Initialize ML models
        self._init_ml_models()
    
    def _init_ml_models(self):
        """Initialize traditional ML models."""
        self.models['logistic'] = LogisticRegression(
            C=1.0, max_iter=1000, random_state=42
        )
        self.models['random_forest'] = RandomForestClassifier(
            n_estimators=100, max_depth=10, random_state=42, n_jobs=-1
        )
        self.models['gradient_boosting'] = GradientBoostingClassifier(
            n_estimators=100, max_depth=5, random_state=42
        )
        # XGBoost disabled for compatibility (requires specific label encoding)
        # Can be enabled with proper label preprocessing if needed
    
    def extract_features(self, home_team: Dict, away_team: Dict, 
                         venue: Dict = None, is_neutral: bool = False) -> np.ndarray:
        """
        Extract features for a match prediction.
        
        Args:
            home_team: Dictionary with home team stats
            away_team: Dictionary with away team stats
            venue: Optional venue information
            is_neutral: Whether match is at neutral venue
        
        Returns:
            Feature array for prediction
        """
        home_elo = home_team.get('elo', 1500)
        away_elo = away_team.get('elo', 1500)
        home_rank = home_team.get('fifa_rank', 50)
        away_rank = away_team.get('fifa_rank', 50)
        
        # Calculate features
        elo_diff = home_elo - away_elo
        rank_diff = away_rank - home_rank  # Positive if home is higher ranked
        
        # Home advantage (varies by venue)
        home_advantage = 50.0
        if venue and venue.get('country') == home_team.get('confederation', ''):
            home_advantage += 25
        if is_neutral:
            home_advantage = 0
        
        # Confederation bonus
        conf_bonus = 0
        if home_team.get('confederation') == away_team.get('confederation'):
            conf_bonus = 10 if home_team.get('confederation') == 'CONMEBOL' else 5
        
        features = np.array([
            home_elo / 2000,  # Normalized ELO
            away_elo / 2000,
            elo_diff / 400,  # Normalized ELO difference
            home_rank / 100,  # Normalized FIFA rank
            away_rank / 100,
            rank_diff / 50,
            home_advantage / 100,
            1.0 if is_neutral else 0.0,
            1.0 if home_team.get('is_host', False) else 0.0,
            conf_bonus / 50
        ])
        
        return features
    
    def create_training_data(self, matches: List[Dict]) -> Tuple[np.ndarray, np.ndarray]:
        """
        Create training data from historical match results.
        
        Args:
            matches: List of match dictionaries with home_team, away_team, result
        
        Returns:
            X: Feature matrix
            y: Target labels (0=away win, 1=draw, 2=home win)
        """
        X = []
        y = []
        
        for match in matches:
            features = self.extract_features(
                match['home_team'],
                match['away_team'],
                match.get('venue'),
                match.get('is_neutral', False)
            )
            X.append(features)
            
            # Convert result to label
            result = match['result']  # 'home', 'away', 'draw'
            if result == 'home':
                y.append(2)
            elif result == 'draw':
                y.append(1)
            else:
                y.append(0)
        
        return np.array(X), np.array(y)
    
    def train(self, X: np.ndarray, y: np.ndarray, verbose: bool = False):
        """
        Train all models.
        
        Args:
            X: Feature matrix
            y: Target labels
            verbose: Verbose output
        """
        # Scale features
        X_scaled = self.scaler.fit_transform(X)
        
        # Train ML models
        for name, model in self.models.items():
            if name in ['logistic', 'random_forest', 'gradient_boosting', 'xgboost']:
                if verbose:
                    print(f"Training {name}...")
                model.fit(X_scaled, y)
        
        self.is_trained = True
        
        if verbose:
            # Evaluate models
            y_pred = self.predict_proba(X_scaled).argmax(axis=1)
            accuracy = accuracy_score(y, y_pred)
            print(f"Overall ensemble accuracy: {accuracy:.3f}")
    
    def predict_proba(self, X: np.ndarray) -> np.ndarray:
        """
        Get ensemble probability predictions.
        
        Args:
            X: Feature matrix (scaled)
        
        Returns:
            Probability array for [away_win, draw, home_win]
        """
        if not self.is_trained:
            raise ValueError("Models not trained yet")
        
        X_scaled = self.scaler.transform(X)
        
        # Collect predictions from all models
        predictions = []
        weights = {
            'logistic': 0.25,
            'random_forest': 0.35,
            'gradient_boosting': 0.40
        }
        
        for name, model in self.models.items():
            if name in ['logistic', 'random_forest', 'gradient_boosting']:
                pred = model.predict_proba(X_scaled)
                
                # Handle different class orders
                if pred.shape[1] == 2:
                    # Binary classifier - need to convert to 3-class
                    # sklearn's predict_proba returns [P(class 0), P(class 1)]
                    # For our labels: 0=away, 1=draw, 2=home
                    # If we have [0, 2] missing 1, we need to infer
                    new_pred = np.zeros((len(pred), 3))
                    new_pred[:, 0] = pred[:, 0]  # away win
                    new_pred[:, 2] = pred[:, 1]  # home win
                    # Set draw probability based on remaining
                    new_pred[:, 1] = 1 - new_pred[:, 0] - new_pred[:, 2]
                    new_pred[:, 1] = np.maximum(0, new_pred[:, 1])
                    new_pred = new_pred / new_pred.sum(axis=1, keepdims=True)
                    pred = new_pred
                
                predictions.append((name, pred, weights.get(name, 0.1)))
        
        # Weighted ensemble
        total_weight = sum(w for _, _, w in predictions)
        ensemble_pred = np.zeros((len(X_scaled), 3))
        
        for name, pred, weight in predictions:
            ensemble_pred += pred * (weight / total_weight)
        
        # Ensure probabilities sum to 1
        ensemble_pred = ensemble_pred / ensemble_pred.sum(axis=1, keepdims=True)
        
        return ensemble_pred
    
    def predict_match(self, home_team: Dict, away_team: Dict, 
                      venue: Dict = None, is_neutral: bool = False) -> Dict:
        """
        Predict a single match outcome.
        
        Args:
            home_team: Home team stats
            away_team: Away team stats
            venue: Optional venue info
            is_neutral: Neutral venue flag
        
        Returns:
            Dictionary with prediction probabilities and expected outcome
        """
        features = self.extract_features(home_team, away_team, venue, is_neutral)
        features = features.reshape(1, -1)
        
        proba = self.predict_proba(features)[0]
        
        # Calculate expected goals
        elo_diff = home_team.get('elo', 1500) - away_team.get('elo', 1500)
        base_goals = 1.5
        
        expected_home_goals = base_goals + elo_diff / 200 + (50 if not is_neutral else 0) / 100
        expected_away_goals = base_goals - elo_diff / 200
        
        return {
            'home_win_prob': float(proba[2]),
            'draw_prob': float(proba[1]),
            'away_win_prob': float(proba[0]),
            'expected_home_goals': float(max(0, expected_home_goals)),
            'expected_away_goals': float(max(0, expected_away_goals)),
            'recommended_bet': self._get_recommended_bet(proba),
            'confidence': float(max(proba))
        }
    
    def _get_recommended_bet(self, proba: np.ndarray) -> str:
        """Get recommended bet based on probabilities."""
        if proba[2] > 0.45:
            return 'Home Win'
        elif proba[1] > 0.35:
            return 'Draw'
        elif proba[0] > 0.40:
            return 'Away Win'
        else:
            return 'No Strong Opinion'
    
    def get_feature_importance(self, feature_names: List[str]) -> Dict:
        """Get feature importance from Random Forest model."""
        if 'random_forest' not in self.models:
            return {}
        
        importances = self.models['random_forest'].feature_importances_
        return dict(zip(feature_names, importances))


class SimplePredictor:
    """Simple baseline predictor using ELO ratings only."""
    
    def __init__(self, home_advantage: float = 50):
        self.home_advantage = home_advantage
    
    def predict_match(self, home_elo: int, away_elo: int) -> Dict:
        """
        Predict match using ELO ratings.
        
        Args:
            home_elo: Home team ELO
            away_elo: Away team ELO
        
        Returns:
            Prediction dictionary
        """
        # Calculate win probability using ELO formula
        adjusted_home_elo = home_elo + self.home_advantage
        home_win_prob = 1 / (1 + 10 ** ((away_elo - adjusted_home_elo) / 400))
        away_win_prob = 1 / (1 + 10 ** ((adjusted_home_elo - away_elo) / 400))
        draw_prob = 1 - home_win_prob - away_win_prob
        
        # Normalize to ensure sum = 1
        total = home_win_prob + away_win_prob + draw_prob
        home_win_prob /= total
        away_win_prob /= total
        draw_prob /= total
        
        # Expected goals
        elo_diff = home_elo - away_elo
        expected_home_goals = 1.5 + elo_diff / 200 + self.home_advantage / 100
        expected_away_goals = 1.5 - elo_diff / 200
        
        return {
            'home_win_prob': home_win_prob,
            'draw_prob': draw_prob,
            'away_win_prob': away_win_prob,
            'expected_home_goals': max(0, expected_home_goals),
            'expected_away_goals': max(0, expected_away_goals),
            'predicted_winner': 'home' if home_win_prob > away_win_prob else 'away'
        }


def generate_synthetic_matches(num_matches: int = 1000) -> List[Dict]:
    """Generate synthetic match data for training."""
    np.random.seed(42)
    matches = []
    
    # Teams with varying strengths
    teams = []
    for i in range(48):
        teams.append({
            'name': f'Team_{i}',
            'elo': np.random.normal(1600, 150),
            'fifa_rank': np.random.randint(1, 150),
            'confederation': np.random.choice(['UEFA', 'CONMEBOL', 'CONCACAF', 'CAF', 'AFC', 'OFC']),
            'is_host': i < 3
        })
    
    for _ in range(num_matches):
        home, away = np.random.choice(len(teams), 2, replace=False)
        
        # Simulate result based on ELO
        elo_diff = teams[home]['elo'] - teams[away]['elo']
        home_advantage = 50
        
        # Calculate win probabilities
        p_home = 1 / (1 + 10 ** ((teams[away]['elo'] - (teams[home]['elo'] + home_advantage)) / 400))
        p_away = 1 / (1 + 10 ** (((teams[home]['elo'] + home_advantage) - teams[away]['elo']) / 400))
        p_draw = 1 - p_home - p_away
        
        # Sample result
        r = np.random.random()
        if r < p_home:
            result = 'home'
        elif r < p_home + p_draw:
            result = 'draw'
        else:
            result = 'away'
        
        matches.append({
            'home_team': teams[home],
            'away_team': teams[away],
            'result': result,
            'is_neutral': np.random.random() < 0.2
        })
    
    return matches

