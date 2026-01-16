"""User Authentication System for World Cup 2026 Betting Platform."""

import hashlib
import secrets
import json
import os
from datetime import datetime
from typing import Dict, Optional, List
from dataclasses import dataclass, field
from enum import Enum
import uuid


class UserRole(Enum):
    USER = "user"
    VIP = "vip"
    ADMIN = "admin"


class TransactionType(Enum):
    DEPOSIT = "deposit"
    WITHDRAWAL = "withdrawal"
    BET_WON = "bet_won"
    BET_LOST = "bet_lost"
    BONUS = "bonus"
    REFERRAL = "referral"


class TransactionStatus(Enum):
    PENDING = "pending"
    COMPLETED = "completed"
    FAILED = "failed"


@dataclass
class Transaction:
    id: str
    user_id: str
    type: TransactionType
    amount: float
    currency: str = "USD"
    status: TransactionStatus = TransactionStatus.PENDING
    description: str = ""
    method: str = ""
    created_at: datetime = field(default_factory=datetime.now)


@dataclass
class User:
    id: str
    username: str
    email: str
    password_hash: str = ""
    salt: str = ""
    created_at: datetime = field(default_factory=datetime.now)
    last_login: Optional[datetime] = None
    is_verified: bool = False
    is_active: bool = True
    role: UserRole = UserRole.USER
    auth_provider: str = "email"
    display_name: str = ""
    avatar: str = ""
    balance: float = 0.0
    bonus_balance: float = 0.0
    total_deposited: float = 0.0
    total_withdrawn: float = 0.0
    total_wagered: float = 0.0
    total_won: float = 0.0
    bets_placed: int = 0
    bets_won: int = 0
    biggest_win: float = 0.0
    current_streak: int = 0
    longest_streak: int = 0
    login_attempts: int = 0
    referrer_id: Optional[str] = None
    referral_code: str = ""
    referred_users: List[str] = field(default_factory=list)
    vip_level: int = 0
    loyalty_points: int = 0


class AuthSystem:
    """Authentication and user management system."""
    
    def __init__(self, data_dir: str = "user_data"):
        self.data_dir = data_dir
        self.users: Dict[str, User] = {}
        self.sessions: Dict[str, str] = {}
        self.transactions: Dict[str, List[Transaction]] = {}
        os.makedirs(data_dir, exist_ok=True)
        self._load_data()
    
    def _hash_password(self, password: str, salt: str) -> str:
        """Hash password using PBKDF2."""
        return hashlib.pbkdf2_hmac(
            'sha256', password.encode(), salt.encode(), 100000
        ).hex()
    
    def _generate_salt(self) -> str:
        """Generate a random salt."""
        return secrets.token_hex(32)
    
    def _generate_referral_code(self, username: str) -> str:
        """Generate unique referral code."""
        return f"{username[:6].upper()}{secrets.token_hex(4).upper()}"
    
    def _generate_session_id(self) -> str:
        """Generate secure session ID."""
        return secrets.token_urlsafe(32)
    
    def signup(self, username: str, email: str, password: str = None,
               referrer_code: str = None, is_gmail: bool = False, 
               gmail_name: str = None) -> tuple:
        """
        Create a new user account.
        
        Returns:
            tuple: (success: bool, message: str, user: User or None)
        """
        # Check if email already registered
        for user in self.users.values():
            if user.email.lower() == email.lower():
                return False, "Email already registered", None
        
        # Check username (only for non-Gmail signup)
        if not is_gmail:
            for user in self.users.values():
                if user.username.lower() == username.lower():
                    return False, "Username already exists", None
        
        # Handle referral
        referrer_id = None
        if referrer_code:
            for uid, user in self.users.items():
                if user.referral_code == referrer_code:
                    referrer_id = uid
                    user.balance += 50.0
                    user.loyalty_points += 500
                    user.referred_users.append(uid)
                    break
        
        if is_gmail:
            # Gmail signup - use email prefix as username
            base_username = email.split('@')[0]
            username = base_username
            counter = 1
            while any(u.username.lower() == username.lower() for u in self.users.values()):
                username = f"{base_username}{counter}"
                counter += 1
            
            user = User(
                id=str(uuid.uuid4()),
                username=username,
                email=email.lower(),
                password_hash="",
                salt="",
                auth_provider="gmail",
                display_name=gmail_name or username,
                referral_code=self._generate_referral_code(username)
            )
            # Gmail bonus
            user.balance += 100.0
        else:
            # Regular email signup
            if len(password) < 8:
                return False, "Password must be at least 8 characters", None
            
            salt = self._generate_salt()
            user = User(
                id=str(uuid.uuid4()),
                username=username,
                email=email.lower(),
                password_hash=self._hash_password(password, salt),
                salt=salt,
                auth_provider="email",
                display_name=username,
                referral_code=self._generate_referral_code(username)
            )
            # Signup bonus
            user.balance += 100.0
        
        if referrer_id:
            user.referrer_id = referrer_id
        
        self.users[user.id] = user
        self._save_data()
        
        return True, f"Welcome {user.display_name}! You received $100 bonus!", user
    
    def login(self, username: str, password: str = None,
              is_gmail: bool = False) -> tuple:
        """
        Authenticate user.
        
        Returns:
            tuple: (success: bool, message: str, session_id: str or None)
        """
        user = None
        
        if is_gmail:
            # Gmail login - find user by email with gmail provider
            for u in self.users.values():
                if u.email.lower() == username.lower() and u.auth_provider == "gmail":
                    user = u
                    break
        else:
            # Regular login - find user by username
            for u in self.users.values():
                if u.username.lower() == username.lower():
                    user = u
                    break
        
        if not user:
            return False, "Account not found", None
        
        if not user.is_active:
            return False, "Account has been deactivated", None
        
        # Verify password for non-Gmail login
        if not is_gmail and password:
            if self._hash_password(password, user.salt) != user.password_hash:
                user.login_attempts += 1
                if user.login_attempts >= 5:
                    user.is_active = False
                self._save_data()
                return False, "Invalid username or password", None
        
        # Reset login attempts and create session
        user.login_attempts = 0
        user.last_login = datetime.now()
        
        session_id = self._generate_session_id()
        self.sessions[session_id] = user.id
        self._save_data()
        
        return True, f"Welcome back, {user.display_name}!", session_id
    
    def logout(self, session_id: str) -> bool:
        """Invalidate a session."""
        if session_id in self.sessions:
            del self.sessions[session_id]
            self._save_data()
            return True
        return False
    
    def get_user_by_session(self, session_id: str) -> Optional[User]:
        """Get user from session ID."""
        user_id = self.sessions.get(session_id)
        return self.users.get(user_id) if user_id else None
    
    def deposit(self, user_id: str, amount: float, 
                method: str = "card") -> tuple:
        """
        Add funds to user account.
        
        Returns:
            tuple: (success: bool, message: str, transaction: Transaction or None)
        """
        user = self.users.get(user_id)
        if not user:
            return False, "User not found", None
        
        if amount < 10:
            return False, "Minimum deposit is $10", None
        
        user.balance += amount
        user.total_deposited += amount
        user.loyalty_points += int(amount)
        
        # Create transaction record
        transaction = Transaction(
            id=str(uuid.uuid4()),
            user_id=user_id,
            type=TransactionType.DEPOSIT,
            amount=amount,
            method=method,
            status=TransactionStatus.COMPLETED,
            description=f"Deposit via {method}"
        )
        
        if user_id not in self.transactions:
            self.transactions[user_id] = []
        self.transactions[user_id].append(transaction)
        
        self._save_data()
        return True, f"Successfully deposited ${amount:.2f}", transaction
    
    def withdraw(self, user_id: str, amount: float,
                 method: str = "bank") -> tuple:
        """
        Withdraw funds from user account.
        
        Returns:
            tuple: (success: bool, message: str, transaction: Transaction or None)
        """
        user = self.users.get(user_id)
        if not user:
            return False, "User not found", None
        
        if amount < 20:
            return False, "Minimum withdrawal is $20", None
        
        if user.balance < amount:
            return False, "Insufficient balance", None
        
        user.balance -= amount
        user.total_withdrawn += amount
        
        # Create transaction record
        transaction = Transaction(
            id=str(uuid.uuid4()),
            user_id=user_id,
            type=TransactionType.WITHDRAWAL,
            amount=amount,
            method=method,
            status=TransactionStatus.PENDING,
            description=f"Withdrawal via {method}"
        )
        
        if user_id not in self.transactions:
            self.transactions[user_id] = []
        self.transactions[user_id].append(transaction)
        
        self._save_data()
        return True, f"Withdrawal of ${amount:.2f} initiated", transaction
    
    def get_balance(self, user_id: str) -> Dict:
        """Get user balance information."""
        user = self.users.get(user_id)
        if not user:
            return {'error': 'User not found'}
        
        return {
            'balance': user.balance,
            'bonus_balance': user.bonus_balance,
            'total_deposited': user.total_deposited,
            'loyalty_points': user.loyalty_points,
            'vip_level': user.vip_level,
            'vip_progress': (user.loyalty_points % 1000) / 10
        }
    
    def update_stats(self, user_id: str, bet_amount: float, 
                     won: bool, winnings: float):
        """Update user statistics after a bet."""
        user = self.users.get(user_id)
        if not user:
            return
        
        user.bets_placed += 1
        user.total_wagered += bet_amount
        user.loyalty_points += int(bet_amount * 0.1)
        
        if won:
            user.bets_won += 1
            user.total_won += winnings
            user.balance += winnings
            user.current_streak += 1
            user.longest_streak = max(user.longest_streak, user.current_streak)
            if winnings > user.biggest_win:
                user.biggest_win = winnings
        else:
            user.current_streak = 0
        
        # Update VIP level based on loyalty points
        user.vip_level = min(10, user.loyalty_points // 1000)
        
        self._save_data()
    
    def get_leaderboard(self, sort_by: str = 'profit', 
                        limit: int = 10) -> List[Dict]:
        """Get player leaderboard."""
        leaderboard = []
        
        for user in self.users.values():
            if user.is_active and user.bets_placed > 0:
                win_rate = (user.bets_won / user.bets_placed * 100) if user.bets_placed > 0 else 0
                leaderboard.append({
                    'username': user.username,
                    'display_name': user.display_name,
                    'balance': user.balance,
                    'profit': user.total_won - user.total_wagered,
                    'win_rate': win_rate,
                    'bets_won': user.bets_won,
                    'bets_placed': user.bets_placed,
                    'current_streak': user.current_streak,
                    'vip_level': user.vip_level,
                    'loyalty_points': user.loyalty_points
                })
        
        sort_keys = {
            'profit': lambda x: x['profit'],
            'win_rate': lambda x: x['win_rate'],
            'streak': lambda x: x['current_streak'],
            'bets': lambda x: x['bets_won'],
            'loyalty': lambda x: x['loyalty_points']
        }
        
        key = sort_keys.get(sort_by, lambda x: x['profit'])
        leaderboard.sort(key=key, reverse=True)
        
        return leaderboard[:limit]
    
    def get_transactions(self, user_id: str, limit: int = 50) -> List[Dict]:
        """Get user transaction history."""
        user_transactions = self.transactions.get(user_id, [])
        
        transactions_data = []
        for t in user_transactions[-limit:]:
            transactions_data.append({
                'id': t.id,
                'type': t.type.value,
                'amount': t.amount,
                'status': t.status.value,
                'description': t.description,
                'created_at': t.created_at.strftime('%Y-%m-%d %H:%M')
            })
        
        return transactions_data[::-1]
    
    def _save_data(self):
        """Save all data to files."""
        # Save users
        users_data = {}
        for uid, user in self.users.items():
            users_data[uid] = {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'password_hash': user.password_hash,
                'salt': user.salt,
                'is_verified': user.is_verified,
                'is_active': user.is_active,
                'role': user.role.value,
                'auth_provider': user.auth_provider,
                'display_name': user.display_name,
                'avatar': user.avatar,
                'balance': user.balance,
                'bonus_balance': user.bonus_balance,
                'total_deposited': user.total_deposited,
                'total_withdrawn': user.total_withdrawn,
                'total_wagered': user.total_wagered,
                'total_won': user.total_won,
                'bets_placed': user.bets_placed,
                'bets_won': user.bets_won,
                'biggest_win': user.biggest_win,
                'current_streak': user.current_streak,
                'longest_streak': user.longest_streak,
                'login_attempts': user.login_attempts,
                'referrer_id': user.referrer_id,
                'referral_code': user.referral_code,
                'referred_users': user.referred_users,
                'vip_level': user.vip_level,
                'loyalty_points': user.loyalty_points,
                'created_at': user.created_at.isoformat(),
                'last_login': user.last_login.isoformat() if user.last_login else None
            }
        
        with open(os.path.join(self.data_dir, "users.json"), 'w') as f:
            json.dump(users_data, f, indent=2, default=str)
        
        # Save sessions
        with open(os.path.join(self.data_dir, "sessions.json"), 'w') as f:
            json.dump(self.sessions, f)
    
    def _load_data(self):
        """Load data from files."""
        users_file = os.path.join(self.data_dir, "users.json")
        
        if os.path.exists(users_file):
            with open(users_file, 'r') as f:
                users_data = json.load(f)
                
                for uid, data in users_data.items():
                    user = User(
                        id=data['id'],
                        username=data['username'],
                        email=data['email'],
                        password_hash=data.get('password_hash', ''),
                        salt=data.get('salt', ''),
                        is_verified=data.get('is_verified', False),
                        is_active=data.get('is_active', True),
                        role=UserRole(data.get('role', 'user')),
                        auth_provider=data.get('auth_provider', 'email'),
                        display_name=data.get('display_name', ''),
                        avatar=data.get('avatar', ''),
                        balance=data.get('balance', 0.0),
                        bonus_balance=data.get('bonus_balance', 0.0),
                        total_deposited=data.get('total_deposited', 0.0),
                        total_withdrawn=data.get('total_withdrawn', 0.0),
                        total_wagered=data.get('total_wagered', 0.0),
                        total_won=data.get('total_won', 0.0),
                        bets_placed=data.get('bets_placed', 0),
                        bets_won=data.get('bets_won', 0),
                        biggest_win=data.get('biggest_win', 0.0),
                        current_streak=data.get('current_streak', 0),
                        longest_streak=data.get('longest_streak', 0),
                        login_attempts=data.get('login_attempts', 0),
                        referrer_id=data.get('referrer_id'),
                        referral_code=data.get('referral_code', ''),
                        referred_users=data.get('referred_users', []),
                        vip_level=data.get('vip_level', 0),
                        loyalty_points=data.get('loyalty_points', 0)
                    )
                    
                    if data.get('last_login'):
                        user.last_login = datetime.fromisoformat(data['last_login'])
                    if data.get('created_at'):
                        user.created_at = datetime.fromisoformat(data['created_at'])
                    
                    self.users[uid] = user
        
        # Load sessions
        sessions_file = os.path.join(self.data_dir, "sessions.json")
        if os.path.exists(sessions_file):
            with open(sessions_file, 'r') as f:
                self.sessions = json.load(f)
    
    def reset(self):
        """Reset all data."""
        self.users = {}
        self.sessions = {}
        self.transactions = {}
        self._save_data()


# Demo function
def demo_auth_system():
    """Demonstrate authentication system."""
    auth = AuthSystem()
    
    # Signup with email
    success, msg, user = auth.signup(
        username="testuser",
        email="test@example.com",
        password="password123",
        referrer_code=None
    )
    print(f"Signup: {msg}")
    
    # Login
    success, msg, session_id = auth.login(
        username="testuser",
        password="password123"
    )
    print(f"Login: {msg}")
    
    if session_id and user:
        # Deposit
        auth.deposit(user.id, 500, "card")
        
        # Get balance
        balance = auth.get_balance(user.id)
        print(f"Balance: ${balance['balance']:.2f}")
        
        # Update stats
        auth.update_stats(user.id, 100, True, 250)
        
        # Get leaderboard
        leaderboard = auth.get_leaderboard()
        print(f"Leaderboard: {len(leaderboard)} players")
    
    return auth

if __name__ == "__main__":
    demo_auth_system()

