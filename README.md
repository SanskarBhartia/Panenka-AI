# 🏆 World Cup 2026 Simulator

A comprehensive interactive simulator for the 2026 FIFA World Cup featuring ML/DL predictions, RAG-powered context, automated betting, and Monte Carlo simulations.

## Features

### 🤖 ML/DL Predictions
- **Logistic Regression**: Baseline linear model
- **Random Forest**: Ensemble tree-based model
- **XGBoost**: Gradient boosting for accuracy
- **LSTM/GRU**: Deep learning for sequential patterns

### 🧠 RAG Knowledge System
- **Sentence Transformers**: Embeddings for semantic search
- **FAISS**: Fast vector similarity search
- **Context Retrieval**: Venue, history, suspensions, and more

### 💰 Betting Engine
- **Multi-player support**: You and Friend (customizable)
- **Auto-betting**: Proportional, fixed, and value strategies
- **ROI Tracking**: Win/loss, profit, and return on investment

### 🎲 Tournament Simulation
- **Full World Cup**: Group stage → Knockout → Final
- **Monte Carlo**: 100+ simulations for probabilities
- **Realistic Scoring**: ELO-based match outcomes

## Installation

```bash
# Clone or navigate to the project directory
cd wager.ai

# Create virtual environment
python -m venv st_env
source st_env/bin/activate  # On Windows: st_env\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

## Usage

### 1. Jupyter Notebook (play.ipynb)

```bash
# Activate virtual environment
source st_env/bin/activate

# Launch Jupyter
jupyter notebook play.ipynb
```

Run the notebook cells to:
- Train ML models
- Generate predictions
- Run Monte Carlo simulations
- View visualizations

### 2. Streamlit Dashboard (Recommended)

```bash
# Activate virtual environment
source st_env/bin/activate

# Launch dashboard
streamlit run app.py
```

The dashboard provides:
- **Tournament Tab**: Simulate full tournaments with one click
- **Predictions Tab**: Get ML predictions for any matchup
- **Betting Tab**: Place bets and track results
- **RAG Context Tab**: Query knowledge base for match context
- **Analytics Tab**: Monte Carlo analysis and visualizations

## Project Structure

```
wager.ai/
├── play.ipynb           # Main execution notebook
├── app.py               # Streamlit dashboard
├── requirements.txt     # Python dependencies
├── README.md            # This file
├── information.txt      # RAG knowledge base
│
├── data_utils.py        # Team data, venues, scoring
├── models.py            # ML/DL prediction models
├── rag_system.py        # RAG with FAISS + sentence-transformers
├── betting_engine.py    # Betting system for multiple players
└── simulation.py        # Tournament simulation engine
```

## Key Classes

### MatchPredictor
```python
from models import MatchPredictor

predictor = MatchPredictor(use_dl=True)
predictor.train(X, y)
prediction = predictor.predict_match(home_team, away_team)
# Returns: home_win_prob, draw_prob, away_win_prob, expected_goals
```

### RAGSystem
```python
from rag_system import RAGSystem

rag = RAGSystem(knowledge_base_path="information.txt")
rag.load_knowledge_base()
results = rag.retrieve("Mexico opening match", top_k=5)
context = rag.get_match_context("Mexico", "South Africa", "Estadio Banorte")
```

### BettingEngine
```python
from betting_engine import BettingEngine, BetType

engine = BettingEngine()
engine.place_bet("You", "match_1", BetType.HOME_WIN, "Spain", 100, 2.5)
engine.auto_place_bets("You", predictions, strategy="proportional")
summary = engine.get_all_players_summary()
```

### TournamentSimulator
```python
from simulation import TournamentSimulator

simulator = TournamentSimulator(use_ml=True)
results = simulator.simulate_tournament()
mc_results = simulator.monte_carlo_simulation(n_iterations=500)
```

## Groups (2026 World Cup)

| Group | Teams |
|-------|-------|
| A | Mexico, South Africa, South Korea, Denmark |
| B | Canada, Italy, Qatar, Switzerland |
| C | Brazil, Morocco, Haiti, Scotland |
| D | USA, Paraguay, Australia, Turkey |
| E | Germany, Curaçao, Ivory Coast, Ecuador |
| F | Netherlands, Japan, Ukraine, Tunisia |
| G | Belgium, Egypt, Iran, New Zealand |
| H | Spain, Cape Verde, Saudi Arabia, Uruguay |
| I | France, Senegal, Iraq, Norway |
| J | Argentina, Algeria, Austria, Jordan |
| K | Portugal, DR Congo, Uzbekistan, Colombia |
| L | England, Croatia, Ghana, Panama |

## Betting Strategies

1. **Proportional**: Bet a fixed fraction of current bankroll
2. **Fixed**: Bet a fixed amount on each match
3. **Value**: Bet more when expected value is higher

## Monte Carlo Output

The Monte Carlo simulation provides:
- Champion probabilities for each team
- Group winner probabilities
- Round of 32 qualification probabilities
- Betting ROI analysis

## License

MIT License

## Contributing

Contributions welcome! Please read the contributing guidelines first.

