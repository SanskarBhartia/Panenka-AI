"""
Streamlit Dashboard for World Cup 2026 Simulator.
Interactive interface for tournament simulation, predictions, and betting.
"""

import streamlit as st
import pandas as pd
import numpy as np
import plotly.express as px
import plotly.graph_objects as go
from plotly.subplots import make_subplots
import time
import sys
import os
from datetime import datetime
import json
import hashlib
import secrets

# Add project root to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from data_utils import (
    GROUPS, VENUES, TEAM_DATA, get_team, get_all_teams,
    get_group_teams, create_team_dataframe, simulate_score
)
from models import MatchPredictor, SimplePredictor, generate_synthetic_matches
from rag_system import RAGSystem
from betting_engine import (
    BettingEngine, BetType, BetStatus, BettingStrategy,
    calculate_parlay_odds, calculate_kelly_criterion
)
from simulation import TournamentSimulator, MonteCarloAnalyzer
from auth_user import AuthSystem, User


# Page configuration
st.set_page_config(
    page_title="World Cup 2026 Simulator",
    page_icon="⚽",
    layout="wide",
    initial_sidebar_state="expanded"
)


@st.cache_resource
def load_rag_system():
    """Load RAG system with caching."""
    rag = RAGSystem(knowledge_base_path="information.txt")
    try:
        with open("information.txt", 'r', encoding='utf-8') as f:
            text_content = f.read()
        rag.load_knowledge_base(text_content)
    except Exception as e:
        st.warning(f"Could not load RAG system: {e}")
    return rag


@st.cache_resource
def load_predictor():
    """Load ML predictor with caching."""
    predictor = MatchPredictor(use_dl=True)
    try:
        synthetic_matches = generate_synthetic_matches(500)
        X, y = predictor.create_training_data(synthetic_matches)
        predictor.train(X, y)
    except Exception as e:
        st.warning(f"Could not train ML predictor: {e}")
        predictor = SimplePredictor()
    return predictor


@st.cache_resource
def get_auth_system():
    """Get authentication system instance."""
    return AuthSystem()


def show_login_register(auth_system):
    """Show login/register screen."""
    st.markdown("""
    <div style="text-align: center; margin-bottom: 2rem;">
        <h1 style="color: #1E90FF; font-size: 3rem;">🏆 World Cup 2026</h1>
        <h2 style="color: #2E8B57;">Betting Platform</h2>
    </div>
    """, unsafe_allow_html=True)

    tab1, tab2 = st.tabs(["🔐 Login", "📝 Register"])

    with tab1:
        st.markdown("### Login to Your Account")

        login_method = st.radio("Login Method", ["Email/Password", "Gmail"], horizontal=True)

        if login_method == "Email/Password":
            with st.form("login_form"):
                username = st.text_input("Username or Email")
                password = st.text_input("Password", type="password")
                submitted = st.form_submit_button("🔐 Login")

                if submitted:
                    if not username or not password:
                        st.error("Please fill all fields")
                    else:
                        success, message, session_id = auth_system.login(username, password)
                        if success:
                            st.session_state.auth_session = session_id
                            st.session_state.current_user = auth_system.get_user_by_session(session_id)
                            st.success(message)
                            st.rerun()
                        else:
                            st.error(message)

        else:  # Gmail login
            st.markdown("### Sign in with Gmail")
            st.markdown("Click below to sign in with your Gmail account:")

            # Gmail OAuth simulation (in real app, this would integrate with Google OAuth)
            gmail_email = st.text_input("Enter your Gmail address", placeholder="your.email@gmail.com")
            gmail_name = st.text_input("Display Name", placeholder="Your Name")

            if st.button("🔵 Sign in with Gmail", type="primary"):
                if not gmail_email or not gmail_name:
                    st.error("Please enter your Gmail and display name")
                elif not gmail_email.endswith('@gmail.com'):
                    st.error("Please enter a valid Gmail address")
                else:
                    # Check if Gmail user exists, if not create account
                    user_exists = False
                    for u in auth_system.users.values():
                        if u.email == gmail_email and u.auth_provider == "gmail":
                            user_exists = True
                            break

                    if not user_exists:
                        # Auto-register Gmail user
                        success, msg, user = auth_system.signup(
                            username="", email=gmail_email, password=None,
                            is_gmail=True, gmail_name=gmail_name
                        )
                        if not success:
                            st.error(msg)
                            return

                    # Login Gmail user
                    success, message, session_id = auth_system.login(gmail_email, is_gmail=True)
                    if success:
                        st.session_state.auth_session = session_id
                        st.session_state.current_user = auth_system.get_user_by_session(session_id)
                        st.success(f"Welcome back, {gmail_name}!")
                        st.rerun()
                    else:
                        st.error(message)

    with tab2:
        st.markdown("### Create New Account")

        reg_method = st.radio("Registration Method", ["Email/Password", "Gmail"], horizontal=True, key="reg_method")

        if reg_method == "Email/Password":
            with st.form("register_form"):
                reg_username = st.text_input("Username")
                reg_email = st.text_input("Email")
                reg_password = st.text_input("Password", type="password")
                reg_confirm = st.text_input("Confirm Password", type="password")
                reg_referrer = st.text_input("Referral Code (Optional)", placeholder="Enter referral code")
                submitted = st.form_submit_button("📝 Register")

                if submitted:
                    if not reg_username or not reg_email or not reg_password:
                        st.error("Please fill all required fields")
                    elif reg_password != reg_confirm:
                        st.error("Passwords do not match")
                    elif len(reg_password) < 8:
                        st.error("Password must be at least 8 characters")
                    else:
                        success, message, user = auth_system.signup(
                            reg_username, reg_email, reg_password, reg_referrer
                        )
                        if success:
                            st.success(message)
                            st.info("You can now login with your credentials")
                        else:
                            st.error(message)

        else:  # Gmail registration
            st.markdown("### Register with Gmail")
            st.markdown("Create an account using your Gmail:")

            reg_gmail = st.text_input("Gmail Address", placeholder="your.email@gmail.com", key="reg_gmail")
            reg_gmail_name = st.text_input("Display Name", placeholder="Your Name", key="reg_gmail_name")
            reg_gmail_referrer = st.text_input("Referral Code (Optional)", placeholder="Enter referral code", key="reg_gmail_referrer")

            if st.button("🔵 Register with Gmail", type="primary", key="gmail_reg_btn"):
                if not reg_gmail or not reg_gmail_name:
                    st.error("Please enter your Gmail and display name")
                elif not reg_gmail.endswith('@gmail.com'):
                    st.error("Please enter a valid Gmail address")
                else:
                    success, message, user = auth_system.signup(
                        "", reg_gmail, None, reg_gmail_referrer,
                        is_gmail=True, gmail_name=reg_gmail_name
                    )
                    if success:
                        st.success(message)
                        st.info("Account created! You can now sign in with Gmail")
                    else:
                        st.error(message)

    # Demo accounts
    with st.expander("🎮 Demo Accounts"):
        st.markdown("Try these demo accounts:")
        col1, col2 = st.columns(2)
        with col1:
            if st.button("👤 Demo User"):
                # Create demo user if doesn't exist
                demo_exists = any(u.username == "demo" for u in auth_system.users.values())
                if not demo_exists:
                    auth_system.signup("demo", "demo@example.com", "demo123")
                success, message, session_id = auth_system.login("demo", "demo123")
                if success:
                    st.session_state.auth_session = session_id
                    st.session_state.current_user = auth_system.get_user_by_session(session_id)
                    st.success("Logged in as Demo User!")
                    st.rerun()
        with col2:
            if st.button("👑 Demo VIP"):
                # Create demo VIP if doesn't exist
                vip_exists = any(u.username == "vip" for u in auth_system.users.values())
                if not vip_exists:
                    success, _, user = auth_system.signup("vip", "vip@example.com", "vip123")
                    if success:
                        user.vip_level = 5
                        user.balance = 5000
                        auth_system._save_data()
                success, message, session_id = auth_system.login("vip", "vip123")
                if success:
                    st.session_state.auth_session = session_id
                    st.session_state.current_user = auth_system.get_user_by_session(session_id)
                    st.success("Logged in as VIP User!")
                    st.rerun()


def show_user_dashboard(auth_system, current_user):
    """Show the main user dashboard."""
    # Header with user info
    col1, col2, col3 = st.columns([2, 1, 1])
    with col1:
        st.markdown(f"## Welcome, {current_user.display_name}!")
        if current_user.auth_provider == "gmail":
            st.markdown("🔵 Gmail Account")
        else:
            st.markdown("📧 Email Account")
    with col2:
        balance = auth_system.get_balance(current_user.id)
        st.metric("Balance", f"${balance['balance']:.2f}")
    with col3:
        if st.button("🚪 Logout"):
            auth_system.logout(st.session_state.auth_session)
            del st.session_state.auth_session
            del st.session_state.current_user
            st.rerun()

    # User stats
    stats_col1, stats_col2, stats_col3, stats_col4 = st.columns(4)
    with stats_col1:
        st.metric("VIP Level", current_user.vip_level)
    with stats_col2:
        st.metric("Loyalty Points", current_user.loyalty_points)
    with stats_col3:
        st.metric("Win Rate", f"{(current_user.bets_won / max(current_user.bets_placed, 1)) * 100:.1f}%")
    with stats_col4:
        st.metric("Current Streak", current_user.current_streak)

    # Quick actions
    st.markdown("### Quick Actions")
    action_col1, action_col2, action_col3 = st.columns(3)

    with action_col1:
        if st.button("💰 Deposit Funds", type="primary"):
            st.session_state.show_deposit = True

    with action_col2:
        if st.button("🏦 Withdraw Funds"):
            st.session_state.show_withdraw = True

    with action_col3:
        if st.button("📊 View Stats"):
            st.session_state.show_stats = True

    # Deposit modal
    if st.session_state.get('show_deposit', False):
        with st.expander("💰 Deposit Funds", expanded=True):
            dep_amount = st.number_input("Amount ($)", min_value=10, value=100, step=10)
            dep_method = st.selectbox("Payment Method", ["Credit Card", "PayPal", "Bank Transfer"])

            dep_col1, dep_col2 = st.columns(2)
            with dep_col1:
                if st.button("✅ Confirm Deposit"):
                    success, message, _ = auth_system.deposit(current_user.id, dep_amount, dep_method.lower().replace(" ", "_"))
                    if success:
                        st.success(message)
                        st.session_state.show_deposit = False
                        st.rerun()
                    else:
                        st.error(message)
            with dep_col2:
                if st.button("❌ Cancel"):
                    st.session_state.show_deposit = False
                    st.rerun()

    # Withdraw modal
    if st.session_state.get('show_withdraw', False):
        with st.expander("🏦 Withdraw Funds", expanded=True):
            wd_amount = st.number_input("Amount ($)", min_value=20, max_value=float(balance['balance']), value=50, step=10)
            wd_method = st.selectbox("Withdrawal Method", ["Bank Transfer", "PayPal"])

            wd_col1, wd_col2 = st.columns(2)
            with wd_col1:
                if st.button("✅ Confirm Withdrawal"):
                    success, message, _ = auth_system.withdraw(current_user.id, wd_amount, wd_method.lower().replace(" ", "_"))
                    if success:
                        st.success(message)
                        st.session_state.show_withdraw = False
                        st.rerun()
                    else:
                        st.error(message)
            with wd_col2:
                if st.button("❌ Cancel"):
                    st.session_state.show_withdraw = False
                    st.rerun()

    # Stats modal
    if st.session_state.get('show_stats', False):
        with st.expander("📊 Your Statistics", expanded=True):
            user_stats = {
                'Total Deposited': f"${current_user.total_deposited:.2f}",
                'Total Withdrawn': f"${current_user.total_withdrawn:.2f}",
                'Total Wagered': f"${current_user.total_wagered:.2f}",
                'Total Won': f"${current_user.total_won:.2f}",
                'Profit/Loss': f"${current_user.total_won - current_user.total_wagered:.2f}",
                'Bets Placed': current_user.bets_placed,
                'Bets Won': current_user.bets_won,
                'Win Rate': f"{(current_user.bets_won / max(current_user.bets_placed, 1)) * 100:.1f}%",
                'Current Streak': current_user.current_streak,
                'Longest Streak': current_user.longest_streak,
                'Biggest Win': f"${current_user.biggest_win:.2f}",
                'VIP Level': current_user.vip_level,
                'Loyalty Points': current_user.loyalty_points,
                'Referral Code': current_user.referral_code
            }

            stats_df = pd.DataFrame(list(user_stats.items()), columns=['Metric', 'Value'])
            st.dataframe(stats_df, use_container_width=True)

            if st.button("❌ Close Stats"):
                st.session_state.show_stats = False
                st.rerun()

    st.markdown("---")


def main():
    """Main function to run the Streamlit app."""

    # Initialize authentication system
    auth_system = get_auth_system()

    # Check if user is authenticated
    if 'auth_session' not in st.session_state or 'current_user' not in st.session_state:
        # Show login/register screen
        show_login_register(auth_system)
        return

    # Validate session
    current_user = auth_system.get_user_by_session(st.session_state.auth_session)
    if not current_user:
        # Session expired, show login
        del st.session_state.auth_session
        del st.session_state.current_user
        show_login_register(auth_system)
        return

    # Update current user in session state
    st.session_state.current_user = current_user

    # Show user dashboard header
    show_user_dashboard(auth_system, current_user)

    # Initialize session state for betting platform
    if 'betting_engine' not in st.session_state:
        st.session_state.betting_engine = BettingEngine(initial_bankroll=1000)
    if 'rag_system' not in st.session_state:
        st.session_state.rag_system = None
    if 'predictor' not in st.session_state:
        st.session_state.predictor = None
    if 'tournament_results' not in st.session_state:
        st.session_state.tournament_results = None
    if 'monte_carlo_results' not in st.session_state:
        st.session_state.monte_carlo_results = None

    # Sidebar
    with st.sidebar:
        st.title("⚙️ Settings")

        use_ml = st.checkbox("Use ML Predictions", value=True)
        verbose = st.checkbox("Verbose Output", value=False)

        st.markdown("---")
        st.markdown("👥 **Players**")

        betting_engine = st.session_state.betting_engine

        # Player management
        with st.expander("👤 Manage Players", expanded=True):
            st.markdown("**Add New Player**")
            new_player_name = st.text_input("New Player Name", placeholder="Enter name", key="new_name")
            new_player_bankroll = st.number_input("Initial Bankroll ($)", min_value=100, value=1000, step=100, key="new_bankroll")
            new_player_teams = st.multiselect("Favorite Teams", options=list(TEAM_DATA.keys()), key="new_teams")

            if st.button("➕ Add Player", key="btn_add"):
                try:
                    betting_engine.add_player(new_player_name, new_player_bankroll, new_player_teams)
                    st.success(f"Added: {new_player_name}")
                except ValueError as e:
                    st.error(str(e))

            st.markdown("---")
            st.markdown("**Remove Player**")
            all_players = betting_engine.get_all_player_names()
            removable = [p for p in all_players if p != "You"]
            if removable:
                remove_player = st.selectbox("Select Player to Remove", options=removable, key="remove_select")
                if st.button("🗑️ Remove Player", key="btn_remove"):
                    try:
                        stats = betting_engine.remove_player(remove_player)
                        st.success(f"Removed {remove_player}")
                    except ValueError as e:
                        st.error(str(e))

            st.markdown("---")
            st.markdown("💸 **Transfer Funds**")
            from_player = st.selectbox("From", options=all_players, key="transfer_from")
            to_options = [p for p in all_players if p != from_player]
            if to_options:
                to_player = st.selectbox("To", options=to_options, key="transfer_to")
                transfer_amount = st.number_input("Amount ($)", min_value=10, value=100, step=10, key="transfer_amount")

                if st.button("🔄 Transfer", key="btn_transfer"):
                    try:
                        betting_engine.transfer_bankroll(from_player, to_player, transfer_amount)
                        st.success(f"Transferred ${transfer_amount} from {from_player} to {to_player}")
                    except ValueError as e:
                        st.error(str(e))

        st.markdown("---")
        st.markdown("### 📊 Quick Stats")
        if st.session_state.tournament_results:
            winner = st.session_state.tournament_results.get('winner', 'TBD')
            st.info(f"🏆 Last Winner: **{winner}**")

        player_count = betting_engine.get_player_count()
        st.metric("Total Players", player_count)

        st.markdown("---")
        st.markdown("### ℹ️ About")
        st.markdown("""
        - **ML Models**: LR, RF, XGBoost
        - **RAG System**: FAISS + Sentence Transformers
        - **Monte Carlo**: 500+ simulations
        - **Betting**: Multi-player tracking
        """)

    # Main tabs
    tab1, tab2, tab3, tab4, tab5 = st.tabs([
        "🏆 Tournament",
        "📈 Predictions",
        "💰 Betting",
        "🧠 RAG Context",
        "📊 Analytics"
    ])
    
    # Tab 1: Tournament
    with tab1:
        st.markdown("## Tournament Simulation")
        
        col1, col2 = st.columns([2, 1])
        
        with col1:
            if st.button("▶️ Simulate Full Tournament", type="primary"):
                with st.spinner("Simulating..."):
                    if st.session_state.rag_system is None:
                        try:
                            st.session_state.rag_system = load_rag_system()
                        except:
                            pass
                    
                    if st.session_state.predictor is None:
                        try:
                            st.session_state.predictor = load_predictor()
                        except:
                            st.session_state.predictor = SimplePredictor()
                    
                    simulator = TournamentSimulator(use_ml=use_ml, verbose=verbose)
                    simulator.betting_engine = st.session_state.betting_engine
                    
                    all_players = st.session_state.betting_engine.get_all_player_names()
                    
                    results = simulator.simulate_tournament(
                        place_bets=True,
                        auto_bet_players=all_players
                    )
                    
                    st.session_state.tournament_results = results
                    st.session_state.betting_engine = simulator.betting_engine
                    
                    st.success(f"✅ Winner: **{results['winner']}**")
            
            if st.button("🎲 Monte Carlo (100x)"):
                with st.spinner("Running simulations..."):
                    simulator = TournamentSimulator(use_ml=use_ml, verbose=verbose)
                    mc_results = simulator.monte_carlo_simulation(n_iterations=100)
                    st.session_state.monte_carlo_results = mc_results
                    st.success("✅ Done!")
        
        with col2:
            st.markdown("### Groups")
            groups_df = create_team_dataframe()
            selected_groups = st.multiselect(
                "Select Groups",
                options=list(GROUPS.keys()),
                default=list(GROUPS.keys())[:4]
            )
            
            for group in selected_groups:
                teams = GROUPS[group]
                st.markdown(f"**Group {group}**: {', '.join(teams)}")
    
    # Display tournament results
    if st.session_state.tournament_results:
        results = st.session_state.tournament_results
        
        st.markdown("---")
        st.markdown(f"## 🏆 Champion: {results['winner']}")
        
        # Group standings
        st.markdown("### Group Standings")
        group_results = results.get('group_standings', {})
        
        for group_name, standings in sorted(group_results.items()):
            with st.expander(f"Group {group_name}"):
                df = pd.DataFrame(standings)
                df.index = range(1, len(df) + 1)
                st.dataframe(df, use_container_width=True)
        
        # Knockout
        knockout_matches = results.get('knockout_matches', [])
        if knockout_matches:
            st.markdown("### Knockout Stage")
            knockout_data = []
            for match in knockout_matches:
                if match.is_played:
                    knockout_data.append({
                        'Round': match.round_name,
                        'Home': match.home_team,
                        'Away': match.away_team,
                        'Score': f"{match.home_goals}-{match.away_goals}" if match.home_goals else "TBD",
                        'Winner': match.winner if match.winner else "-"
                    })
            
            if knockout_data:
                knockout_df = pd.DataFrame(knockout_data)
                st.dataframe(knockout_df, use_container_width=True)
    
    # Tab 2: Predictions
    with tab2:
        st.markdown("## Match Predictions")
        
        if st.session_state.predictor is None:
            try:
                st.session_state.predictor = load_predictor()
            except:
                st.session_state.predictor = SimplePredictor()
        
        predictor = st.session_state.predictor
        
        col1, col2 = st.columns(2)
        
        with col1:
            home_team = st.selectbox("Home Team", options=list(TEAM_DATA.keys()), index=0)
        
        with col2:
            away_team = st.selectbox("Away Team", options=list(TEAM_DATA.keys()), index=1)
        
        if home_team != away_team:
            is_neutral = st.checkbox("Neutral Venue")
            venue = st.selectbox("Venue", options=[""] + list(VENUES.keys()))
            
            if st.button("🔮 Predict"):
                home_data = TEAM_DATA.get(home_team, {})
                away_data = TEAM_DATA.get(away_team, {})
                venue_info = VENUES.get(venue) if venue else None
                
                pred = predictor.predict_match(home_data, away_data, venue_info, is_neutral)
                
                st.markdown("### Results")
                
                prob_col1, prob_col2, prob_col3 = st.columns(3)
                prob_col1.metric("Home Win", f"{pred['home_win_prob']*100:.1f}%")
                prob_col2.metric("Draw", f"{pred['draw_prob']*100:.1f}%")
                prob_col3.metric("Away Win", f"{pred['away_win_prob']*100:.1f}%")
                
                st.markdown(f"**Expected Score**: {pred['expected_home_goals']:.1f} - {pred['expected_away_goals']:.1f}")
                st.markdown(f"**Recommended Bet**: {pred['recommended_bet']}")
                st.markdown(f"**Confidence**: {pred['confidence']*100:.1f}%")
                
                # Kelly
                win_prob = max(pred['home_win_prob'], pred['away_win_prob'], pred['draw_prob'])
                odds = 1 / win_prob if win_prob > 0 else 3.0
                kelly = calculate_kelly_criterion(win_prob, odds, 0.5)
                st.markdown(f"**Kelly Criterion**: {kelly*100:.1f}% of bankroll")
                
                # Chart
                fig = go.Figure(data=[
                    go.Bar(name='Probability', 
                          x=['Home Win', 'Draw', 'Away Win'],
                          y=[pred['home_win_prob'], pred['draw_prob'], pred['away_win_prob']],
                          marker_color=['#2E8B57', '#FFD700', '#DC143C'])
                ])
                fig.update_layout(title="Match Prediction", yaxis_tickformat='.0%')
                st.plotly_chart(fig, use_container_width=True)
        
        st.markdown("---")
        st.markdown("### All Group Stage Predictions")
        
        if st.button("Predict All Group Matches"):
            predictions = []
            for group_name, teams in GROUPS.items():
                for i, home in enumerate(teams):
                    for j, away in enumerate(teams):
                        if i < j:
                            home_data = TEAM_DATA.get(home, {})
                            away_data = TEAM_DATA.get(away, {})
                            
                            pred = predictor.predict_match(home_data, away_data)
                            
                            predictions.append({
                                'Group': group_name,
                                'Home': home,
                                'Away': away,
                                'Home Win %': f"{pred['home_win_prob']*100:.1f}",
                                'Draw %': f"{pred['draw_prob']*100:.1f}",
                                'Away Win %': f"{pred['away_win_prob']*100:.1f}",
                                'Expected': f"{pred['expected_home_goals']:.1f}-{pred['expected_away_goals']:.1f}",
                                'Confidence': f"{pred['confidence']*100:.1f}"
                            })
            
            pred_df = pd.DataFrame(predictions)
            st.dataframe(pred_df, use_container_width=True)
            
            csv = pred_df.to_csv(index=False)
            st.download_button("Download CSV", csv, "predictions.csv", "text/csv")
    
    # Tab 3: Betting
    with tab3:
        st.markdown("## 💰 Betting Center")
        
        betting_engine = st.session_state.betting_engine
        
        # Leaderboard
        st.markdown("### 🏆 Leaderboard")
        leaderboard = betting_engine.get_leaderboard(sort_by='roi')
        if not leaderboard.empty:
            for i, row in leaderboard.iterrows():
                medal = ""
                if leaderboard.index[0] == i:
                    medal = "🥇"
                elif len(leaderboard) > 1 and leaderboard.index[1] == i:
                    medal = "🥈"
                elif len(leaderboard) > 2 and leaderboard.index[2] == i:
                    medal = "🥉"
                leaderboard.loc[i, 'name'] = f"{medal} {row['name']}"
            
            st.dataframe(leaderboard[['name', 'current_bankroll', 'profit', 'roi', 'win_rate', 'total_bets']], 
                        use_container_width=True)
        
        # Player tabs
        player_tabs = st.tabs([f"👤 {name}" for name in betting_engine.get_all_player_names()])
        
        for idx, (player_name, tab) in enumerate(zip(betting_engine.get_all_player_names(), player_tabs)):
            with tab:
                player_summary = betting_engine.get_player_summary(player_name)
                
                stat_cols = st.columns(6)
                stat_cols[0].metric("Bankroll", f"${player_summary['current_bankroll']:.2f}")
                stat_cols[1].metric("Profit", f"${player_summary['profit']:.2f}")
                stat_cols[2].metric("ROI", f"{player_summary['roi']:.1f}%")
                stat_cols[3].metric("Win Rate", f"{player_summary['win_rate']:.1f}%")
                stat_cols[4].metric("Total Bets", player_summary['total_bets'])
                stat_cols[5].metric("Streak", f"🔥 {player_summary['current_streak']}")
                
                # Settings
                with st.expander("⚙️ Player Settings"):
                    new_bankroll = st.number_input(
                        f"Bankroll for {player_name}", 
                        min_value=100, 
                        value=int(player_summary['current_bankroll']),
                        step=100,
                        key=f"bankroll_{player_name}"
                    )
                    new_fav_teams = st.multiselect(
                        f"Favorite Teams",
                        options=list(TEAM_DATA.keys()),
                        default=player_summary.get('favorite_teams', []),
                        key=f"fav_{player_name}"
                    )
                    
                    if st.button("💾 Save", key=f"save_{player_name}"):
                        betting_engine.update_player(player_name, bankroll=new_bankroll, favorite_teams=new_fav_teams)
                        st.success("Saved!")
                    
                    if st.button("🔄 Reset Stats", key=f"reset_{player_name}"):
                        betting_engine.reset_player(player_name)
                        st.success("Reset!")
                
                # Place bet
                st.markdown("#### 💸 Place Bet")
                
                bet_col1, bet_col2, bet_col3 = st.columns(3)
                
                with bet_col1:
                    bet_type = st.selectbox("Bet Type", options=[bt.value for bt in BetType], key=f"bt_{player_name}")
                with bet_col2:
                    selection = st.text_input("Selection", placeholder="Team or outcome", key=f"sel_{player_name}")
                with bet_col3:
                    bet_amount = st.number_input("Amount ($)", min_value=10, value=50, step=10, key=f"amt_{player_name}")
                
                odds = st.number_input("Odds", min_value=1.01, value=2.5, step=0.1, key=f"odds_{player_name}")
                match_id = st.text_input("Match ID", value=f"manual_{datetime.now().strftime('%H%M%S')}", key=f"mid_{player_name}")
                
                if st.button("💸 Place Bet", key=f"place_{player_name}"):
                    bet_type_enum = BetType(bet_type)
                    try:
                        bet = betting_engine.place_bet(
                            player_name=player_name,
                            match_id=match_id,
                            bet_type=bet_type_enum,
                            selection=selection,
                            amount=bet_amount,
                            odds=odds
                        )
                        st.success(f"✅ ${bet_amount} on {selection} @ {odds}")
                    except ValueError as e:
                        st.error(str(e))
                
                # Recent bets
                st.markdown("#### 📜 Recent Bets")
                player_bets = betting_engine.get_recent_bets(player_name, limit=10)
                
                if player_bets:
                    bets_df = pd.DataFrame(player_bets)
                    bets_df['timestamp'] = pd.to_datetime(bets_df['timestamp']).dt.strftime('%H:%M')
                    st.dataframe(
                        bets_df[['timestamp', 'bet_type', 'selection', 'amount', 'odds', 'status', 'winnings']],
                        use_container_width=True
                    )
                else:
                    st.info("No bets yet")
        
        # Auto-bet
        st.markdown("---")
        st.markdown("### 🤖 Auto-Betting")
        
        auto_col1, auto_col2, auto_col3 = st.columns(3)
        
        with auto_col1:
            auto_player = st.selectbox("Player", options=betting_engine.get_all_player_names(), key="auto_player")
        with auto_col2:
            auto_strategy = st.selectbox("Strategy", options=['proportional', 'fixed', 'martingale', 'fibonacci', 'value'])
        with auto_col3:
            auto_fraction = st.slider("Bet Fraction", 0.05, 0.3, 0.1)
        
        if st.button("🤖 Auto-Bet All Matches"):
            predictions = []
            for group_name, teams in GROUPS.items():
                for i, home in enumerate(teams):
                    for j, away in enumerate(teams):
                        if i < j:
                            home_data = TEAM_DATA.get(home, {})
                            away_data = TEAM_DATA.get(away, {})
                            
                            pred = predictor.predict_match(home_data, away_data)
                            pred['match_id'] = f"{group_name}_{home}_{away}"
                            pred['home_team'] = home
                            pred['away_team'] = away
                            predictions.append(pred)
            
            bets = betting_engine.auto_place_bets(
                player_name=auto_player,
                match_predictions=predictions,
                bet_strategy=auto_strategy,
                bet_fraction=auto_fraction
            )
            
            st.success(f"✅ Placed {len(bets)} auto-bets!")
        
        # Summary
        st.markdown("---")
        st.markdown("### 📊 Summary")
        summary_df = betting_engine.get_all_players_summary()
        st.dataframe(summary_df, use_container_width=True)
        
        # Pending
        st.markdown("#### ⏳ Pending Bets")
        pending = betting_engine.get_pending_bets()
        if pending:
            pending_df = pd.DataFrame([b.to_dict() for b in pending])
            st.dataframe(pending_df[['player', 'bet_type', 'selection', 'amount', 'odds', 'potential_payout']], 
                        use_container_width=True)
        else:
            st.info("No pending bets")
        
        # Export
        st.markdown("---")
        with st.expander("📁 Export/Import Data"):
            if st.button("📤 Export"):
                data = betting_engine.export_data()
                st.json(data)
                st.download_button("Download JSON", json.dumps(data, indent=2), "betting.json", "application/json")
            
            uploaded = st.file_uploader("📥 Import", type="json")
            if uploaded:
                data = json.load(uploaded)
                if betting_engine.import_data(data):
                    st.success("Imported!")
                else:
                    st.error("Failed")
    
    # Tab 4: RAG
    with tab4:
        st.markdown("## 🧠 RAG Knowledge Context")
        
        if st.session_state.rag_system is None:
            if st.button("Load RAG System"):
                with st.spinner("Loading..."):
                    st.session_state.rag_system = load_rag_system()
                    st.success("Loaded!")
        else:
            rag = st.session_state.rag_system
            
            query = st.text_input("Search Knowledge Base", placeholder="e.g., Mexico opening, venues, suspensions...")
            
            if st.button("🔍 Search"):
                if query:
                    results = rag.retrieve(query, top_k=5)
                    
                    st.markdown("### Results")
                    for i, result in enumerate(results):
                        with st.expander(f"Result {i+1} ({result.topic}) - Score: {result.relevance_score:.3f}"):
                            st.markdown(result.text)
            
            st.markdown("---")
            st.markdown("### Match Context")
            
            ctx_col1, ctx_col2 = st.columns(2)
            
            with ctx_col1:
                context_home = st.selectbox("Home Team", options=list(TEAM_DATA.keys()), key="ctx_home")
            with ctx_col2:
                context_away = st.selectbox("Away Team", options=list(TEAM_DATA.keys()), key="ctx_away")
            
            context_venue = st.selectbox("Venue", options=[""] + list(VENUES.keys()), key="ctx_venue")
            
            if st.button("Get Context"):
                context = rag.get_match_context(context_home, context_away, context_venue)
                
                st.markdown(f"## {context['home_team']} vs {context['away_team']}")
                if context['venue']:
                    st.markdown(f"**Venue**: {context['venue']}")
                
                for topic, snippets in context['context_by_topic'].items():
                    st.markdown(f"#### {topic}")
                    for snippet in snippets:
                        st.info(snippet.text[:500])
            
            st.markdown("---")
            st.markdown("### Suspensions")
            
            selected_teams_suspension = st.multiselect("Check Teams", options=list(TEAM_DATA.keys()), default=['Argentina', 'Ecuador'])
            
            if st.button("Get Suspension Info"):
                suspensions = rag.get_suspension_info(selected_teams_suspension)
                
                for susp in suspensions:
                    st.warning(susp.text[:300])
    
    # Tab 5: Analytics
    with tab5:
        st.markdown("## 📊 Analytics & Monte Carlo")
        
        mc_col1, mc_col2 = st.columns([3, 1])
        
        with mc_col1:
            mc_iterations = st.slider("Simulations", 50, 1000, 100)
        
        with mc_col2:
            if st.button("🎲 Run Monte Carlo"):
                with st.spinner("Running..."):
                    simulator = TournamentSimulator(use_ml=use_ml, verbose=verbose)
                    simulator.betting_engine = st.session_state.betting_engine
                    mc_results = simulator.monte_carlo_simulation(n_iterations=mc_iterations)
                    st.session_state.monte_carlo_results = mc_results
                    st.success("Done!")
        
        if st.session_state.monte_carlo_results:
            mc = st.session_state.monte_carlo_results
            
            st.markdown("### Champion Probabilities")
            
            champ_probs = mc.get('champion_probabilities', {})
            if champ_probs:
                champ_df = pd.DataFrame([
                    {'Team': team, 'Probability': prob * 100}
                    for team, prob in sorted(champ_probs.items(), key=lambda x: -x[1])[:15]
                ])
                
                fig = px.bar(champ_df, x='Probability', y='Team', orientation='h',
                            title='Champion Probability (%)', color='Probability',
                            color_continuous_scale='Blues')
                fig.update_layout(yaxis={'categoryorder': 'total ascending'})
                st.plotly_chart(fig, use_container_width=True)
            
            st.markdown("### Group Winner Probabilities")
            
            gw_probs = mc.get('group_winner_probabilities', {})
            if gw_probs:
                gw_df = pd.DataFrame([
                    {'Team': team, 'Probability': prob * 100}
                    for team, prob in sorted(gw_probs.items(), key=lambda x: -x[1])[:15]
                ])
                
                fig2 = px.bar(gw_df, x='Probability', y='Team', orientation='h',
                             title='Group Winner Probability (%)', color='Probability',
                             color_continuous_scale='Greens')
                fig2.update_layout(yaxis={'categoryorder': 'total ascending'})
                st.plotly_chart(fig2, use_container_width=True)
            
            st.markdown("### Qualified Probability")
            
            qual_probs = mc.get('qualified_probabilities', {})
            if qual_probs:
                qual_df = pd.DataFrame([
                    {'Team': team, 'Probability': prob * 100}
                    for team, prob in sorted(qual_probs.items(), key=lambda x: -x[1])[:24]
                ])
                
                fig3 = px.bar(qual_df, x='Probability', y='Team', orientation='h',
                             title='Qualified for Round of 32 (%)', color='Probability',
                             color_continuous_scale='Purples')
                fig3.update_layout(yaxis={'categoryorder': 'total ascending'})
                st.plotly_chart(fig3, use_container_width=True)
        
        # Betting stats
        st.markdown("---")
        st.markdown("### Betting Statistics")
        
        stats = betting_engine.get_betting_statistics()
        st.markdown(f"""
        - **Total Bets**: {stats['total_bets']}
        - **Settled**: {stats['settled_bets']} (Won: {stats['won_bets']}, Lost: {stats['lost_bets']})
        - **Win Rate**: {stats['overall_win_rate']:.1f}%
        - **Total Staked**: ${stats['total_staked']:.2f}
        - **Total Winnings**: ${stats['total_winnings']:.2f}
        - **Campaign Days**: {stats['campaign_days']}
        """)
        
        # Team comparison
        st.markdown("---")
        st.markdown("### Team Comparison")
        
        comp_col1, comp_col2 = st.columns(2)
        
        with comp_col1:
            team1 = st.selectbox("Team 1", options=list(TEAM_DATA.keys()), key="comp1")
        with comp_col2:
            team2 = st.selectbox("Team 2", options=list(TEAM_DATA.keys()), key="comp2")
        
        if st.button("Compare"):
            data1 = TEAM_DATA.get(team1, {})
            data2 = TEAM_DATA.get(team2, {})
            
            comp_df = pd.DataFrame({
                'Metric': ['FIFA Rank', 'ELO Rating', 'Confederation', 'Pot'],
                team1: [data1.get('fifa_rank', 'N/A'), data1.get('elo', 'N/A'), 
                       data1.get('confederation', 'N/A'), data1.get('pot', 'N/A')],
                team2: [data2.get('fifa_rank', 'N/A'), data2.get('elo', 'N/A'),
                       data2.get('confederation', 'N/A'), data2.get('pot', 'N/A')]
            })
            
            st.dataframe(comp_df, use_container_width=True)
            
            if st.session_state.predictor:
                pred = predictor.predict_match(data1, data2)
                st.markdown(f"**Prediction**: {pred['recommended_bet']} ({pred['confidence']*100:.1f}%)")


if __name__ == "__main__":
    main()

