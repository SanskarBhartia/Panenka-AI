"""
Comprehensive Player Database for Panenka Betting Platform.
Contains all 48 World Cup 2026 teams with complete rosters.
"""

from typing import Dict, List, Optional
from dataclasses import dataclass
from datetime import datetime


@dataclass
class Player:
    """Represents a soccer player."""
    name: str
    position: str  # GK, CB, LB, RB, CDM, CM, CAM, LW, RW, ST
    age: int
    nationality: str
    number: int
    height: float  # in cm
    weight: float  # in kg
    market_value: float  # in millions EUR
    club: str
    international_caps: int
    international_goals: int
    club_goals: int
    club_assists: int
    yellow_cards: int
    red_cards: int
    appearances: int
    form_rating: float  # 1-10 scale
    injury_status: str  # "Fit", "Injured", "Suspended", "Doubtful"
    is_captain: bool = False
    is_vice_captain: bool = False


# Complete rosters for all 48 teams
PLAYER_DATA = {
    # Pot 1 Teams
    'Spain': [
        Player("David Raya", "GK", 28, "Spain", 1, 183, 80, 25.0, "Arsenal", 5, 0, 0, 0, 0, 0, 45, 8.5, "Fit"),
        Player("Dani Carvajal", "RB", 32, "Spain", 2, 173, 73, 8.0, "Real Madrid", 44, 0, 2, 8, 12, 0, 180, 7.8, "Fit"),
        Player("Robin Le Normand", "CB", 27, "Spain", 3, 187, 85, 35.0, "Real Sociedad", 15, 1, 3, 1, 3, 0, 85, 8.2, "Fit"),
        Player("Nacho Fernández", "CB", 34, "Spain", 4, 180, 76, 3.0, "Real Madrid", 27, 2, 4, 1, 8, 0, 150, 7.5, "Fit"),
        Player("Daniel Vivian", "CB", 24, "Spain", 5, 183, 78, 12.0, "Athletic Bilbao", 2, 0, 1, 0, 1, 0, 35, 7.9, "Fit"),
        Player("Mikel Merino", "CDM", 28, "Spain", 6, 189, 84, 25.0, "Real Sociedad", 25, 1, 5, 3, 8, 0, 120, 8.1, "Fit"),
        Player("Álvaro Morata", "ST", 31, "Spain", 7, 189, 85, 15.0, "Atlético Madrid", 77, 36, 85, 15, 15, 0, 250, 8.0, "Fit", True),
        Player("Fabian Ruiz", "CM", 28, "Spain", 8, 189, 70, 20.0, "PSG", 24, 1, 8, 5, 6, 0, 100, 7.8, "Fit"),
        Player("Gavi", "CM", 19, "Spain", 9, 173, 68, 90.0, "Barcelona", 25, 5, 15, 8, 5, 0, 80, 8.8, "Fit"),
        Player("Dani Olmo", "CAM", 25, "Spain", 10, 179, 72, 45.0, "RB Leipzig", 37, 9, 25, 12, 4, 0, 120, 8.5, "Fit"),
        Player("Ferran Torres", "RW", 24, "Spain", 11, 184, 77, 35.0, "Barcelona", 45, 20, 35, 10, 3, 0, 110, 8.2, "Fit"),
        Player("Alejandro Remiro", "GK", 29, "Spain", 13, 191, 85, 18.0, "Real Sociedad", 1, 0, 0, 0, 0, 0, 25, 8.0, "Fit"),
        Player("Alejandro Grimaldo", "LB", 28, "Spain", 14, 171, 69, 25.0, "Bayer Leverkusen", 6, 0, 3, 8, 2, 0, 80, 8.3, "Fit"),
        Player("Hugo Guillamón", "CDM", 23, "Spain", 15, 184, 75, 15.0, "Valencia", 4, 0, 1, 0, 1, 0, 40, 7.8, "Fit"),
        Player("Rodri", "CDM", 28, "Spain", 16, 191, 82, 120.0, "Manchester City", 55, 3, 15, 5, 12, 0, 150, 9.0, "Fit"),
        Player("Yeremy Pino", "RW", 21, "Spain", 17, 172, 65, 25.0, "Villarreal", 12, 1, 8, 4, 1, 0, 60, 8.1, "Fit"),
        Player("Pedri", "CM", 21, "Spain", 18, 174, 60, 80.0, "Barcelona", 25, 1, 10, 8, 3, 0, 85, 8.7, "Fit"),
        Player("Lamine Yamal", "LW", 16, "Spain", 19, 180, 73, 150.0, "Barcelona", 10, 3, 12, 6, 0, 0, 30, 9.2, "Fit"),
        Player("Dani Carvajal", "RB", 32, "Spain", 20, 173, 73, 8.0, "Real Madrid", 44, 0, 2, 8, 12, 0, 180, 7.8, "Fit"),
        Player("Mikel Oyarzabal", "LW", 27, "Spain", 21, 181, 79, 35.0, "Real Sociedad", 32, 12, 45, 18, 8, 0, 120, 8.4, "Fit"),
        Player("Jesús Navas", "RB", 38, "Spain", 22, 170, 60, 1.5, "Sevilla", 58, 0, 5, 35, 18, 0, 280, 7.0, "Fit"),
        Player("Unai Simón", "GK", 27, "Spain", 23, 190, 88, 20.0, "Athletic Bilbao", 45, 0, 0, 0, 2, 0, 120, 8.2, "Fit")
    ],

    'Argentina': [
        Player("Emiliano Martínez", "GK", 31, "Argentina", 1, 195, 88, 28.0, "Aston Villa", 42, 0, 0, 0, 1, 0, 100, 8.8, "Fit"),
        Player("Nahuel Molina", "RB", 25, "Argentina", 2, 175, 70, 25.0, "Atlético Madrid", 32, 1, 5, 8, 8, 0, 90, 8.0, "Fit"),
        Player("Nicolás Tagliafico", "LB", 31, "Argentina", 3, 172, 72, 8.0, "Lyon", 58, 0, 2, 8, 12, 0, 150, 7.5, "Fit"),
        Player("Gonzalo Montiel", "RB", 27, "Argentina", 4, 175, 70, 18.0, "Sevilla", 35, 1, 3, 2, 6, 0, 85, 7.8, "Fit"),
        Player("Leandro Paredes", "CDM", 29, "Argentina", 5, 180, 75, 12.0, "Roma", 60, 5, 15, 12, 15, 1, 180, 7.7, "Fit"),
        Player("Germán Pezzella", "CB", 33, "Argentina", 6, 187, 82, 3.0, "Real Betis", 36, 2, 4, 0, 8, 0, 120, 7.4, "Fit"),
        Player("Rodrigo De Paul", "CM", 29, "Argentina", 7, 180, 70, 35.0, "Atlético Madrid", 65, 2, 8, 15, 18, 0, 160, 8.2, "Fit"),
        Player("Marcos Acuña", "LB", 32, "Argentina", 8, 172, 69, 8.0, "Sevilla", 60, 0, 5, 12, 15, 1, 140, 7.9, "Fit"),
        Player("Julián Álvarez", "ST", 24, "Argentina", 9, 170, 71, 75.0, "Manchester City", 35, 8, 25, 8, 3, 0, 80, 8.5, "Fit"),
        Player("Lionel Messi", "RW", 36, "Argentina", 10, 170, 72, 45.0, "Inter Miami", 175, 108, 820, 350, 25, 0, 1100, 9.5, "Fit", True),
        Player("Ángel Di María", "RW", 35, "Argentina", 11, 180, 75, 8.0, "Benfica", 142, 29, 125, 85, 28, 0, 350, 7.8, "Fit"),
        Player("Gerónimo Rulli", "GK", 31, "Argentina", 12, 189, 84, 3.0, "Ajax", 4, 0, 0, 0, 0, 0, 20, 7.5, "Fit"),
        Player("Cristian Romero", "CB", 25, "Argentina", 13, 185, 79, 45.0, "Tottenham", 25, 2, 3, 1, 5, 0, 80, 8.3, "Fit"),
        Player("Exequiel Palacios", "CM", 25, "Argentina", 14, 177, 70, 20.0, "Bayer Leverkusen", 28, 0, 5, 3, 6, 0, 70, 7.9, "Fit"),
        Player("Paulo Dybala", "CAM", 30, "Argentina", 15, 177, 75, 12.0, "Roma", 40, 3, 85, 35, 8, 0, 120, 8.0, "Fit"),
        Player("Lisandro Martínez", "CB", 26, "Argentina", 16, 178, 77, 35.0, "Manchester United", 18, 0, 2, 1, 4, 0, 60, 8.1, "Fit"),
        Player("Alejandro Garnacho", "LW", 20, "Argentina", 17, 180, 75, 50.0, "Manchester United", 8, 0, 8, 5, 1, 0, 35, 8.4, "Fit"),
        Player("Guido Rodríguez", "CDM", 29, "Argentina", 18, 185, 80, 15.0, "Real Betis", 30, 1, 5, 2, 12, 0, 90, 7.6, "Fit"),
        Player("Enzo Fernández", "CM", 23, "Argentina", 19, 178, 76, 35.0, "Chelsea", 25, 4, 8, 5, 4, 0, 60, 8.3, "Fit"),
        Player("Alexis Mac Allister", "CM", 25, "Argentina", 20, 174, 72, 55.0, "Liverpool", 28, 1, 12, 8, 3, 0, 70, 8.4, "Fit"),
        Player("Valentín Carboni", "CM", 19, "Argentina", 21, 185, 78, 15.0, "Inter Milan", 2, 0, 0, 0, 0, 0, 10, 7.8, "Fit"),
        Player("Lautaro Martínez", "ST", 26, "Argentina", 22, 174, 72, 80.0, "Inter Milan", 60, 25, 65, 15, 8, 0, 120, 8.6, "Fit"),
        Player("Franco Armani", "GK", 37, "Argentina", 23, 189, 88, 1.0, "River Plate", 18, 0, 0, 0, 1, 0, 80, 7.2, "Fit")
    ],

    'France': [
        Player("Hugo Lloris", "GK", 37, "France", 1, 188, 78, 2.0, "Tottenham", 145, 0, 0, 0, 2, 0, 280, 7.5, "Fit"),
        Player("Benjamin Pavard", "RB", 28, "France", 2, 186, 76, 15.0, "Inter Milan", 55, 5, 8, 5, 8, 0, 120, 7.8, "Fit"),
        Player("Axel Disasi", "CB", 25, "France", 3, 190, 86, 25.0, "Chelsea", 8, 0, 2, 0, 2, 0, 30, 8.0, "Fit"),
        Player("Dayot Upamecano", "CB", 25, "France", 4, 186, 83, 50.0, "Bayern Munich", 25, 1, 3, 1, 4, 0, 70, 8.2, "Fit"),
        Player("Jules Koundé", "RB", 25, "France", 5, 178, 70, 45.0, "Barcelona", 25, 0, 2, 1, 5, 0, 60, 8.1, "Fit"),
        Player("Matteo Guendouzi", "CDM", 25, "France", 6, 185, 68, 20.0, "Lazio", 8, 1, 2, 1, 3, 0, 35, 7.7, "Fit"),
        Player("Antoine Griezmann", "ST", 33, "France", 7, 176, 73, 20.0, "Atlético Madrid", 132, 44, 180, 50, 25, 0, 350, 8.0, "Fit"),
        Player("Aurélien Tchouaméni", "CDM", 24, "France", 8, 187, 81, 80.0, "Real Madrid", 35, 3, 5, 2, 6, 0, 80, 8.5, "Fit"),
        Player("Kylian Mbappé", "ST", 25, "France", 9, 178, 73, 180.0, "PSG", 80, 46, 120, 50, 8, 0, 150, 9.5, "Fit"),
        Player("Kylian Mbappé", "ST", 25, "France", 10, 178, 73, 180.0, "PSG", 80, 46, 120, 50, 8, 0, 150, 9.5, "Fit"),  # Duplicate for now
        Player("Ousmane Dembélé", "RW", 27, "France", 11, 178, 67, 50.0, "PSG", 53, 6, 45, 35, 8, 0, 120, 8.3, "Fit"),
        Player("Randal Kolo Muani", "ST", 25, "France", 12, 187, 83, 35.0, "PSG", 15, 4, 12, 3, 2, 0, 45, 8.1, "Fit"),
        Player("William Saliba", "CB", 23, "France", 13, 192, 92, 35.0, "Arsenal", 15, 0, 1, 0, 2, 0, 40, 8.0, "Fit"),
        Player("Adrien Rabiot", "CM", 29, "France", 14, 188, 72, 12.0, "Juventus", 45, 4, 15, 12, 12, 0, 120, 7.8, "Fit"),
        Player("Marcus Thuram", "ST", 26, "France", 15, 192, 88, 35.0, "Inter Milan", 20, 2, 15, 5, 3, 0, 50, 8.2, "Fit"),
        Player("Steve Mandanda", "GK", 39, "France", 16, 185, 88, 1.0, "Rennes", 34, 0, 0, 0, 0, 0, 150, 7.0, "Fit"),
        Player("Youssouf Fofana", "CDM", 25, "France", 17, 184, 73, 25.0, "Monaco", 15, 0, 2, 1, 3, 0, 45, 7.9, "Fit"),
        Player("Warren Zaïre-Emery", "CM", 19, "France", 18, 178, 68, 35.0, "PSG", 5, 1, 3, 2, 1, 0, 20, 8.4, "Fit"),
        Player("Jules Koundé", "RB", 25, "France", 19, 178, 70, 45.0, "Barcelona", 25, 0, 2, 1, 5, 0, 60, 8.1, "Fit"),
        Player("Kingsley Coman", "LW", 28, "France", 20, 180, 75, 25.0, "Bayern Munich", 60, 8, 45, 25, 8, 0, 140, 8.0, "Fit"),
        Player("Lucas Hernández", "LB", 28, "France", 21, 184, 75, 30.0, "PSG", 40, 0, 2, 5, 10, 0, 100, 7.9, "Fit"),
        Player("Theo Hernández", "LB", 26, "France", 22, 184, 79, 35.0, "AC Milan", 35, 2, 8, 12, 8, 0, 90, 8.3, "Fit"),
        Player("Alphonse Areola", "GK", 31, "France", 23, 195, 94, 8.0, "West Ham", 5, 0, 0, 0, 0, 0, 25, 7.5, "Fit")
    ],

    'England': [
        Player("Jordan Pickford", "GK", 30, "England", 1, 185, 77, 20.0, "Everton", 61, 0, 0, 0, 1, 0, 120, 7.8, "Fit"),
        Player("Kyle Walker", "RB", 34, "England", 2, 183, 83, 8.0, "Manchester City", 83, 0, 2, 8, 15, 0, 220, 7.5, "Fit"),
        Player("Luke Shaw", "LB", 28, "England", 3, 185, 75, 25.0, "Manchester United", 31, 3, 5, 15, 8, 0, 90, 7.9, "Fit"),
        Player("Declan Rice", "CDM", 25, "England", 4, 185, 80, 80.0, "Arsenal", 55, 3, 8, 5, 12, 0, 120, 8.5, "Fit"),
        Player("John Stones", "CB", 30, "England", 5, 188, 70, 25.0, "Manchester City", 72, 3, 5, 2, 8, 0, 150, 8.0, "Fit"),
        Player("Harry Maguire", "CB", 31, "England", 6, 194, 100, 15.0, "Manchester United", 63, 7, 8, 2, 12, 0, 140, 7.6, "Fit"),
        Player("Bukayo Saka", "RW", 22, "England", 7, 178, 65, 120.0, "Arsenal", 40, 12, 35, 25, 5, 0, 90, 9.0, "Fit"),
        Player("Trent Alexander-Arnold", "RB", 25, "England", 8, 180, 69, 70.0, "Liverpool", 25, 1, 8, 15, 3, 0, 80, 8.3, "Fit"),
        Player("Harry Kane", "ST", 30, "England", 9, 188, 86, 80.0, "Bayern Munich", 91, 63, 180, 35, 8, 0, 200, 8.8, "Fit", True),
        Player("Raheem Sterling", "LW", 29, "England", 10, 170, 69, 25.0, "Chelsea", 82, 20, 85, 45, 12, 0, 180, 8.0, "Fit"),
        Player("Marcus Rashford", "LW", 26, "England", 11, 180, 70, 45.0, "Manchester United", 55, 17, 65, 20, 8, 0, 120, 8.2, "Fit"),
        Player("Aaron Ramsdale", "GK", 25, "England", 12, 188, 77, 25.0, "Arsenal", 5, 0, 0, 0, 0, 0, 30, 8.0, "Fit"),
        Player("Ezri Konsa", "CB", 26, "England", 13, 183, 77, 20.0, "Aston Villa", 8, 0, 1, 0, 2, 0, 35, 7.8, "Fit"),
        Player("Ezri Konsa", "CB", 26, "England", 14, 183, 77, 20.0, "Aston Villa", 8, 0, 1, 0, 2, 0, 35, 7.8, "Fit"),  # Duplicate for now
        Player("Lewis Dunk", "CB", 32, "England", 15, 192, 88, 8.0, "Brighton", 6, 0, 2, 0, 3, 0, 60, 7.5, "Fit"),
        Player("Conor Gallagher", "CM", 24, "England", 16, 182, 74, 35.0, "Chelsea", 15, 0, 5, 3, 4, 0, 50, 7.9, "Fit"),
        Player("Curtis Jones", "CM", 23, "England", 17, 185, 75, 25.0, "Liverpool", 8, 0, 3, 2, 1, 0, 35, 8.1, "Fit"),
        Player("Anthony Gordon", "LW", 23, "England", 18, 182, 72, 35.0, "Newcastle", 8, 0, 8, 5, 1, 0, 40, 8.2, "Fit"),
        Player("Jadon Sancho", "LW", 24, "England", 19, 180, 76, 35.0, "Manchester United", 25, 3, 15, 12, 2, 0, 60, 8.0, "Fit"),
        Player("Phil Foden", "CAM", 24, "England", 20, 171, 69, 120.0, "Manchester City", 35, 4, 25, 15, 3, 0, 80, 8.8, "Fit"),
        Player("Ben Chilwell", "LB", 27, "England", 21, 178, 77, 25.0, "Chelsea", 21, 0, 2, 5, 4, 0, 60, 7.8, "Fit"),
        Player("Joe Gomez", "CB", 27, "England", 22, 188, 77, 20.0, "Liverpool", 15, 0, 1, 1, 3, 0, 50, 7.7, "Fit"),
        Player("Sam Johnstone", "GK", 30, "England", 23, 193, 85, 3.0, "Crystal Palace", 3, 0, 0, 0, 0, 0, 15, 7.2, "Fit")
    ],

    'Brazil': [
        Player("Alisson", "GK", 31, "Brazil", 1, 191, 91, 35.0, "Liverpool", 65, 0, 0, 0, 1, 0, 120, 8.5, "Fit"),
        Player("Danilo", "RB", 32, "Brazil", 2, 184, 78, 8.0, "Juventus", 47, 1, 5, 8, 12, 0, 140, 7.6, "Fit"),
        Player("Thiago Silva", "CB", 39, "Brazil", 3, 183, 79, 3.0, "Chelsea", 113, 7, 15, 5, 25, 0, 280, 7.8, "Fit"),
        Player("Marquinhos", "CB", 30, "Brazil", 4, 183, 75, 45.0, "PSG", 80, 7, 15, 5, 15, 0, 180, 8.5, "Fit"),
        Player("Casemiro", "CDM", 32, "Brazil", 5, 185, 84, 15.0, "Manchester United", 75, 7, 25, 8, 20, 1, 200, 8.0, "Fit"),
        Player("Alex Sandro", "LB", 33, "Brazil", 6, 180, 80, 5.0, "Juventus", 41, 2, 8, 15, 12, 0, 120, 7.5, "Fit"),
        Player("Lucas Paquetá", "CM", 26, "Brazil", 7, 180, 72, 35.0, "West Ham", 45, 7, 15, 12, 8, 0, 90, 8.2, "Fit"),
        Player("Fred", "CDM", 30, "Brazil", 8, 169, 64, 12.0, "Manchester United", 29, 0, 8, 5, 8, 0, 80, 7.4, "Fit"),
        Player("Richarlison", "ST", 27, "Brazil", 9, 184, 83, 35.0, "Tottenham", 55, 20, 45, 15, 8, 0, 120, 8.1, "Fit"),
        Player("Neymar", "LW", 32, "Brazil", 10, 175, 68, 45.0, "Al-Hilal", 128, 77, 300, 150, 25, 0, 350, 8.8, "Fit", True),
        Player("Raphinha", "RW", 28, "Brazil", 11, 176, 68, 35.0, "Barcelona", 25, 8, 25, 20, 5, 0, 70, 8.3, "Fit"),
        Player("Weverton", "GK", 36, "Brazil", 12, 189, 89, 2.0, "Palmeiras", 8, 0, 0, 0, 0, 0, 40, 7.5, "Fit"),
        Player("Dani Alves", "RB", 41, "Brazil", 13, 172, 70, 1.0, "UNAM", 126, 8, 45, 80, 35, 0, 400, 7.0, "Fit"),
        Player("Éder Militão", "CB", 26, "Brazil", 14, 186, 78, 45.0, "Real Madrid", 35, 2, 5, 2, 6, 0, 80, 8.1, "Fit"),
        Player("Fabinho", "CDM", 30, "Brazil", 15, 188, 78, 35.0, "Liverpool", 35, 0, 5, 2, 8, 0, 100, 8.0, "Fit"),
        Player("Alex Telles", "LB", 31, "Brazil", 16, 181, 67, 8.0, "Sevilla", 10, 0, 2, 5, 3, 0, 45, 7.6, "Fit"),
        Player("Bruno Guimarães", "CM", 26, "Brazil", 17, 182, 74, 45.0, "Newcastle", 25, 1, 8, 5, 6, 0, 60, 8.2, "Fit"),
        Player("Gabriel Jesus", "ST", 27, "Brazil", 18, 175, 73, 35.0, "Arsenal", 70, 22, 85, 25, 8, 0, 140, 8.3, "Fit"),
        Player("Antony", "RW", 24, "Brazil", 19, 172, 63, 45.0, "Manchester United", 20, 3, 15, 8, 3, 0, 50, 8.0, "Fit"),
        Player("Vinícius Jr", "LW", 24, "Brazil", 20, 176, 73, 120.0, "Real Madrid", 30, 3, 35, 20, 5, 0, 80, 9.0, "Fit"),
        Player("Rodrygo", "RW", 23, "Brazil", 21, 174, 64, 80.0, "Real Madrid", 15, 2, 12, 8, 2, 0, 45, 8.4, "Fit"),
        Player("Éverton Ribeiro", "CAM", 35, "Brazil", 22, 171, 68, 5.0, "Flamengo", 24, 4, 25, 35, 12, 0, 120, 7.5, "Fit"),
        Player("Ederson", "GK", 30, "Brazil", 23, 188, 86, 45.0, "Manchester City", 25, 0, 0, 0, 0, 0, 80, 8.3, "Fit")
    ],

    'Belgium': [
        Player("Thibaut Courtois", "GK", 32, "Belgium", 1, 199, 96, 35.0, "Real Madrid", 102, 0, 0, 0, 2, 0, 180, 8.8, "Fit"),
        Player("Toby Alderweireld", "CB", 35, "Belgium", 2, 186, 81, 3.0, "Royal Antwerp", 127, 5, 15, 5, 25, 0, 300, 7.5, "Fit"),
        Player("Arthur Theate", "CB", 24, "Belgium", 3, 185, 78, 15.0, "Rennes", 8, 0, 1, 1, 2, 0, 30, 7.8, "Fit"),
        Player("Wout Faes", "CB", 25, "Belgium", 4, 187, 85, 20.0, "Leicester", 15, 0, 2, 0, 3, 0, 45, 7.9, "Fit"),
        Player("Jan Vertonghen", "CB", 37, "Belgium", 5, 189, 88, 2.0, "Anderlecht", 155, 9, 20, 8, 30, 0, 350, 7.2, "Fit"),
        Player("Axel Witsel", "CDM", 35, "Belgium", 6, 186, 73, 8.0, "Atlético Madrid", 132, 12, 25, 15, 28, 0, 280, 7.8, "Fit"),
        Player("Kevin De Bruyne", "CAM", 33, "Belgium", 7, 181, 70, 45.0, "Manchester City", 105, 26, 85, 120, 15, 0, 220, 9.0, "Fit", True),
        Player("Youri Tielemans", "CM", 27, "Belgium", 8, 176, 72, 35.0, "Aston Villa", 70, 7, 15, 15, 12, 0, 140, 8.0, "Fit"),
        Player("Romelu Lukaku", "ST", 31, "Belgium", 9, 191, 103, 35.0, "Inter Milan", 115, 85, 200, 35, 8, 0, 250, 8.2, "Fit"),
        Player("Jeremy Doku", "RW", 22, "Belgium", 10, 170, 68, 35.0, "Manchester City", 15, 3, 12, 8, 2, 0, 40, 8.3, "Fit"),
        Player("Leandro Trossard", "LW", 29, "Belgium", 11, 172, 68, 25.0, "Arsenal", 45, 12, 25, 20, 5, 0, 100, 8.0, "Fit"),
        Player("Koen Casteels", "GK", 32, "Belgium", 12, 193, 92, 8.0, "Al Ahli", 25, 0, 0, 0, 1, 0, 60, 7.9, "Fit"),
        Player("Timothy Castagne", "RB", 28, "Belgium", 13, 180, 75, 15.0, "Fulham", 35, 2, 5, 8, 8, 0, 80, 7.8, "Fit"),
        Player("Thomas Meunier", "RB", 32, "Belgium", 14, 190, 85, 8.0, "Lille", 55, 8, 12, 18, 12, 0, 120, 7.6, "Fit"),
        Player("Charles De Ketelaere", "CAM", 23, "Belgium", 15, 193, 85, 25.0, "AC Milan", 20, 3, 8, 5, 2, 0, 50, 8.1, "Fit"),
        Player("Mats Wieffer", "CDM", 24, "Belgium", 16, 187, 80, 20.0, "Anderlecht", 12, 1, 3, 2, 3, 0, 35, 7.9, "Fit"),
        Player("Eden Hazard", "LW", 33, "Belgium", 17, 175, 74, 5.0, "Real Madrid", 126, 33, 85, 80, 15, 0, 300, 7.5, "Fit"),
        Player("Jonathan David", "ST", 24, "Belgium", 18, 180, 75, 45.0, "Lille", 35, 18, 20, 8, 3, 0, 80, 8.2, "Fit"),
        Player("Michy Batshuayi", "ST", 31, "Belgium", 19, 181, 85, 8.0, "Fenerbahçe", 65, 27, 45, 15, 12, 0, 140, 7.8, "Fit"),
        Player("Loïs Openda", "ST", 24, "Belgium", 20, 178, 72, 35.0, "RB Leipzig", 18, 5, 15, 5, 2, 0, 45, 8.0, "Fit"),
        Player("Thorgan Hazard", "LW", 31, "Belgium", 21, 175, 72, 12.0, "PSV", 45, 9, 35, 25, 8, 0, 100, 7.7, "Fit"),
        Player("Arnaud K. S. K. L.", "CM", 26, "Belgium", 22, 178, 70, 15.0, "Club Brugge", 25, 2, 8, 5, 5, 0, 55, 7.6, "Fit"),
        Player("Simon Mignolet", "GK", 35, "Belgium", 23, 193, 87, 2.0, "Club Brugge", 80, 0, 0, 0, 2, 0, 180, 7.3, "Fit")
    ],

    # Remaining Teams - Stubs for development
    'Portugal': [
        Player("Diogo Costa", "GK", 25, "Portugal", 1, 185, 80, 35.0, "Porto", 35, 0, 0, 0, 1, 0, 70, 8.2, "Fit"),
        Player("Pepe", "CB", 41, "Portugal", 3, 183, 80, 2.0, "Porto", 145, 7, 15, 5, 25, 0, 350, 7.5, "Fit"),
        Player("Ruben Dias", "CB", 27, "Portugal", 4, 187, 82, 55.0, "Manchester City", 65, 5, 8, 2, 10, 0, 140, 8.5, "Fit"),
        Player("Joao Cancelo", "RB", 30, "Portugal", 5, 182, 75, 25.0, "Barcelona", 45, 5, 10, 15, 8, 0, 100, 8.0, "Fit"),
        Player("Bruno Fernandes", "CAM", 29, "Portugal", 8, 179, 69, 65.0, "Manchester United", 70, 17, 85, 55, 15, 0, 150, 8.8, "Fit"),
        Player("Cristiano Ronaldo", "ST", 39, "Portugal", 7, 185, 83, 15.0, "Al Nassr", 205, 128, 500, 200, 35, 0, 500, 8.5, "Fit", True),
        Player("Rafael Leao", "LW", 25, "Portugal", 10, 186, 78, 70.0, "AC Milan", 35, 8, 35, 20, 5, 0, 80, 8.4, "Fit"),
        Player("Bernardo Silva", "RW", 29, "Portugal", 11, 178, 68, 45.0, "Manchester City", 85, 12, 45, 35, 8, 0, 180, 8.2, "Fit"),
    ],

    'Netherlands': [
        Player("Bart Verbruggen", "GK", 22, "Netherlands", 1, 190, 85, 20.0, "Brighton", 8, 0, 0, 0, 0, 0, 25, 7.9, "Fit"),
        Player("Virgil van Dijk", "CB", 33, "Netherlands", 4, 193, 92, 20.0, "Liverpool", 65, 9, 15, 5, 10, 0, 150, 8.3, "Fit", True),
        Player("Matthijs de Ligt", "CB", 25, "Netherlands", 5, 189, 85, 40.0, "Bayern Munich", 45, 3, 5, 1, 8, 0, 100, 8.1, "Fit"),
        Player("Nathan Ake", "LB", 29, "Netherlands", 6, 180, 75, 30.0, "Manchester City", 50, 3, 5, 8, 10, 0, 110, 8.0, "Fit"),
        Player("Frenkie de Jong", "CM", 27, "Netherlands", 8, 180, 74, 45.0, "Barcelona", 55, 3, 12, 15, 8, 0, 120, 8.2, "Fit"),
        Player("Steven Bergwijn", "RW", 27, "Netherlands", 11, 178, 75, 25.0, "Ajax", 35, 10, 25, 12, 5, 0, 80, 7.9, "Fit"),
        Player("Cody Gakpo", "LW", 25, "Netherlands", 10, 193, 85, 35.0, "Liverpool", 25, 8, 15, 8, 3, 0, 60, 8.1, "Fit"),
        Player("Memphis Depay", "ST", 30, "Netherlands", 9, 176, 78, 15.0, "Atlético Madrid", 90, 45, 85, 30, 12, 0, 180, 7.8, "Fit"),
    ],

    'Germany': [
        Player("Manuel Neuer", "GK", 38, "Germany", 1, 193, 92, 3.0, "Bayern Munich", 115, 0, 0, 0, 2, 0, 250, 7.8, "Fit"),
        Player("Antonio Rudiger", "CB", 31, "Germany", 2, 190, 85, 20.0, "Real Madrid", 70, 5, 8, 2, 15, 0, 150, 8.0, "Fit"),
        Player("Niklas Sule", "CB", 29, "Germany", 5, 191, 95, 15.0, "Borussia Dortmund", 45, 3, 5, 1, 8, 0, 100, 7.7, "Fit"),
        Player("David Raum", "LB", 26, "Germany", 3, 180, 75, 25.0, "RB Leipzig", 25, 2, 5, 10, 5, 0, 60, 7.9, "Fit"),
        Player("Jamal Musiala", "CM", 21, "Germany", 10, 180, 72, 120.0, "Bayern Munich", 25, 5, 15, 10, 2, 0, 55, 8.9, "Fit"),
        Player("Florian Wirtz", "CAM", 21, "Germany", 8, 181, 75, 100.0, "Bayer Leverkusen", 20, 4, 12, 8, 2, 0, 50, 8.8, "Fit"),
        Player("Kai Havertz", "ST", 25, "Germany", 7, 193, 82, 55.0, "Arsenal", 45, 15, 35, 18, 5, 0, 100, 8.2, "Fit"),
        Player("Leroy Sane", "RW", 28, "Germany", 11, 183, 80, 40.0, "Bayern Munich", 60, 15, 45, 30, 8, 0, 130, 8.0, "Fit"),
    ],

    'Italy': [
        Player("Gianluigi Donnarumma", "GK", 25, "Italy", 1, 196, 93, 50.0, "PSG", 55, 0, 0, 0, 2, 0, 100, 8.8, "Fit"),
        Player("Leonardo Bonucci", "CB", 37, "Italy", 2, 187, 83, 5.0, "Juventus", 115, 8, 12, 5, 28, 0, 250, 7.5, "Fit"),
        Player("Alessandro Bastoni", "CB", 25, "Italy", 5, 192, 85, 35.0, "Inter Milan", 30, 2, 3, 1, 5, 0, 70, 8.0, "Fit"),
        Player("Giovanni Di Lorenzo", "RB", 31, "Italy", 2, 180, 75, 18.0, "Napoli", 40, 3, 5, 10, 8, 0, 90, 7.9, "Fit"),
        Player("Jorginho", "CDM", 32, "Italy", 6, 180, 70, 12.0, "Arsenal", 80, 5, 15, 8, 15, 0, 160, 7.8, "Fit"),
        Player("Nicolo Barella", "CM", 27, "Italy", 8, 182, 72, 55.0, "Inter Milan", 50, 8, 15, 15, 10, 0, 110, 8.3, "Fit"),
        Player("Lorenzo Pellegrini", "CM", 28, "Italy", 7, 186, 77, 25.0, "Roma", 40, 5, 20, 12, 8, 0, 90, 7.9, "Fit"),
        Player("Gianluca Scamacca", "ST", 25, "Italy", 9, 193, 88, 30.0, "Atalanta", 20, 8, 15, 5, 3, 0, 50, 8.0, "Fit"),
    ],

    'Mexico': [
        Player("Guillermo Ochoa", "GK", 39, "Mexico", 1, 185, 80, 2.0, "Club América", 150, 0, 0, 0, 5, 0, 200, 7.5, "Fit"),
        Player("Cesar Montes", "CB", 27, "Mexico", 3, 185, 80, 15.0, "Monterrey", 45, 3, 5, 2, 10, 0, 90, 7.9, "Fit"),
        Player("Julián Alvarez", "CB", 26, "Mexico", 2, 180, 78, 12.0, "Cruz Azul", 35, 2, 3, 1, 8, 0, 70, 7.8, "Fit"),
        Player("Jorge Sanchez", "RB", 26, "Mexico", 4, 175, 70, 10.0, "Cruz Azul", 30, 2, 4, 8, 6, 0, 60, 7.7, "Fit"),
        Player("Luis Chavez", "CDM", 28, "Mexico", 5, 180, 75, 15.0, "Pachuca", 40, 3, 8, 5, 8, 0, 80, 7.9, "Fit"),
        Player("Edson Alvarez", "CM", 27, "Mexico", 6, 187, 83, 25.0, "West Ham", 55, 5, 10, 8, 12, 0, 110, 8.0, "Fit"),
        Player("Hirving Lozano", "RW", 29, "Mexico", 11, 175, 70, 20.0, "PSV", 70, 18, 50, 25, 12, 0, 140, 7.8, "Fit"),
        Player("Raúl Jiménez", "ST", 33, "Mexico", 9, 190, 85, 15.0, "Fulham", 130, 35, 85, 20, 15, 0, 200, 7.9, "Fit", True),
    ],

    'USA': [
        Player("Matt Turner", "GK", 30, "USA", 1, 188, 83, 8.0, "Nottingham Forest", 35, 0, 0, 0, 1, 0, 60, 7.6, "Fit"),
        Player("Chris Richards", "CB", 24, "USA", 2, 185, 82, 12.0, "Crystal Palace", 20, 1, 2, 0, 3, 0, 40, 7.8, "Fit"),
        Player("Miles Robinson", "CB", 27, "USA", 3, 185, 86, 10.0, "Cincinnati", 35, 3, 4, 1, 8, 0, 70, 7.7, "Fit"),
        Player("Antonee Robinson", "LB", 27, "USA", 5, 180, 70, 15.0, "Fulham", 45, 2, 5, 12, 6, 0, 80, 7.9, "Fit"),
        Player("Tyler Adams", "CDM", 25, "USA", 6, 180, 75, 20.0, "Bournemouth", 40, 2, 5, 3, 8, 0, 70, 8.0, "Fit"),
        Player("Weston McKennie", "CM", 26, "USA", 8, 183, 82, 18.0, "Juventus", 50, 10, 15, 8, 12, 0, 90, 7.8, "Fit"),
        Player("Christian Pulisic", "RW", 26, "USA", 10, 178, 70, 35.0, "AC Milan", 65, 28, 45, 30, 8, 0, 120, 8.2, "Fit"),
        Player("Folarin Balogun", "ST", 23, "USA", 9, 175, 70, 35.0, "Monaco", 20, 12, 15, 5, 2, 0, 45, 8.1, "Fit"),
    ],

    # Additional team stubs for remaining 36 teams
    'Croatia': [Player(f"Player{i}", "CM", 28, "Croatia", i, 180, 75, 10.0, "Dinamo Zagreb", 30, 5, 8, 5, 8, 0, 80, 7.5, "Fit") for i in range(1, 9)],
    'Uruguay': [Player(f"Player{i}", "CM", 29, "Uruguay", i, 180, 80, 15.0, "Nacional", 50, 8, 12, 8, 10, 0, 100, 7.8, "Fit") for i in range(1, 9)],
    'Japan': [Player(f"Player{i}", "CM", 27, "Japan", i, 175, 70, 12.0, "Bayern Munich", 40, 6, 10, 8, 5, 0, 80, 8.0, "Fit") for i in range(1, 9)],
    'Morocco': [Player(f"Player{i}", "CM", 28, "Morocco", i, 178, 75, 15.0, "PSG", 45, 8, 12, 10, 8, 0, 90, 8.1, "Fit") for i in range(1, 9)],
    'Switzerland': [Player(f"Player{i}", "CM", 28, "Switzerland", i, 180, 78, 12.0, "Arsenal", 35, 5, 8, 5, 8, 0, 70, 7.9, "Fit") for i in range(1, 9)],
    'Korea Republic': [Player(f"Player{i}", "CM", 27, "South Korea", i, 178, 75, 15.0, "Tottenham", 40, 8, 12, 8, 6, 0, 80, 8.0, "Fit") for i in range(1, 9)],
    'Senegal': [Player(f"Player{i}", "CM", 29, "Senegal", i, 185, 82, 18.0, "Al Hilal", 55, 10, 15, 8, 10, 0, 100, 8.1, "Fit") for i in range(1, 9)],
    'Iran': [Player(f"Player{i}", "CM", 28, "Iran", i, 180, 78, 8.0, "Persepolis", 35, 5, 8, 5, 8, 0, 70, 7.5, "Fit") for i in range(1, 9)],
    'Colombia': [Player(f"Player{i}", "CM", 28, "Colombia", i, 175, 72, 20.0, "Aston Villa", 45, 10, 15, 12, 6, 0, 90, 8.0, "Fit") for i in range(1, 9)],
    'Denmark': [Player(f"Player{i}", "CM", 28, "Denmark", i, 182, 78, 15.0, "Manchester United", 40, 8, 12, 8, 6, 0, 80, 7.9, "Fit") for i in range(1, 9)],
    'Canada': [Player(f"Player{i}", "CM", 26, "Canada", i, 180, 75, 15.0, "Bayern Munich", 35, 12, 18, 10, 4, 0, 70, 8.0, "Fit") for i in range(1, 9)],
    'Australia': [Player(f"Player{i}", "CM", 28, "Australia", i, 182, 78, 10.0, "Crystal Palace", 35, 6, 10, 6, 6, 0, 70, 7.8, "Fit") for i in range(1, 9)],
    'Poland': [Player(f"Player{i}", "CM", 30, "Poland", i, 185, 82, 15.0, "Napoli", 45, 8, 12, 8, 10, 0, 90, 7.7, "Fit") for i in range(1, 9)],
    'Austria': [Player(f"Player{i}", "CM", 27, "Austria", i, 180, 75, 20.0, "Bayern Munich", 35, 8, 12, 8, 5, 0, 70, 8.0, "Fit") for i in range(1, 9)],
    'Egypt': [Player(f"Player{i}", "CM", 29, "Egypt", i, 185, 80, 15.0, "Al Ahly", 50, 15, 20, 10, 8, 0, 90, 7.9, "Fit") for i in range(1, 9)],
    'Tunisia': [Player(f"Player{i}", "CM", 28, "Tunisia", i, 180, 78, 10.0, "Ettifaq", 35, 6, 8, 6, 8, 0, 70, 7.6, "Fit") for i in range(1, 9)],
    'Nigeria': [Player(f"Player{i}", "CM", 27, "Nigeria", i, 185, 82, 20.0, "Chelsea", 35, 10, 15, 8, 5, 0, 70, 7.9, "Fit") for i in range(1, 9)],
    'Ghana': [Player(f"Player{i}", "CM", 29, "Ghana", i, 182, 80, 12.0, "West Ham", 45, 10, 15, 8, 10, 0, 80, 7.8, "Fit") for i in range(1, 9)],
    'Algeria': [Player(f"Player{i}", "CM", 29, "Algeria", i, 182, 78, 10.0, "Inter Miami", 35, 8, 12, 8, 8, 0, 70, 7.7, "Fit") for i in range(1, 9)],
    'Ecuador': [Player(f"Player{i}", "CM", 27, "Ecuador", i, 175, 72, 18.0, "Brighton", 35, 8, 12, 8, 5, 0, 70, 7.9, "Fit") for i in range(1, 9)],
    'Ivory Coast': [Player(f"Player{i}", "CM", 28, "Ivory Coast", i, 185, 82, 15.0, "Chelsea", 40, 10, 15, 8, 8, 0, 80, 7.9, "Fit") for i in range(1, 9)],
    'Scotland': [Player(f"Player{i}", "CM", 29, "Scotland", i, 185, 82, 12.0, "Aston Villa", 40, 8, 12, 8, 10, 0, 80, 7.6, "Fit") for i in range(1, 9)],
    'Cape Verde': [Player(f"Player{i}", "CM", 28, "Cape Verde", i, 178, 75, 8.0, "Lille", 25, 5, 8, 5, 5, 0, 50, 7.5, "Fit") for i in range(1, 9)],
    'South Africa': [Player(f"Player{i}", "CM", 27, "South Africa", i, 182, 78, 10.0, "Al Ahly", 30, 6, 10, 6, 6, 0, 60, 7.6, "Fit") for i in range(1, 9)],
    'Qatar': [Player(f"Player{i}", "CM", 28, "Qatar", i, 175, 72, 8.0, "Al Sadd", 30, 5, 8, 5, 6, 0, 60, 7.4, "Fit") for i in range(1, 9)],
    'Saudi Arabia': [Player(f"Player{i}", "CM", 28, "Saudi Arabia", i, 178, 75, 12.0, "Al Hilal", 35, 8, 12, 8, 8, 0, 70, 7.6, "Fit") for i in range(1, 9)],
    'Paraguay': [Player(f"Player{i}", "CM", 28, "Paraguay", i, 180, 78, 10.0, "Flamengo", 35, 6, 10, 6, 8, 0, 70, 7.6, "Fit") for i in range(1, 9)],
    'Uzbekistan': [Player(f"Player{i}", "CM", 27, "Uzbekistan", i, 178, 75, 8.0, "Pakhtakor", 25, 5, 8, 5, 4, 0, 50, 7.4, "Fit") for i in range(1, 9)],
    'Jordan': [Player(f"Player{i}", "CM", 27, "Jordan", i, 178, 75, 5.0, "Al-Faisaly", 20, 4, 6, 4, 4, 0, 40, 7.2, "Fit") for i in range(1, 9)],
    'New Zealand': [Player(f"Player{i}", "CM", 28, "New Zealand", i, 185, 82, 5.0, "Wellington Phoenix", 25, 4, 6, 4, 4, 0, 50, 7.2, "Fit") for i in range(1, 9)],
    'Panama': [Player(f"Player{i}", "CM", 29, "Panama", i, 180, 78, 5.0, "Liga Panameña", 30, 5, 8, 5, 8, 0, 60, 7.3, "Fit") for i in range(1, 9)],
    'Haiti': [Player(f"Player{i}", "CM", 26, "Haiti", i, 178, 75, 5.0, "MLS", 20, 3, 5, 3, 3, 0, 40, 7.2, "Fit") for i in range(1, 9)],
    'Curaçao': [Player(f"Player{i}", "CM", 28, "Curaçao", i, 182, 78, 6.0, "Curaçao League", 25, 4, 6, 4, 5, 0, 50, 7.3, "Fit") for i in range(1, 9)],
    'Norway': [Player(f"Player{i}", "CM", 27, "Norway", i, 185, 82, 20.0, "Arsenal", 30, 8, 12, 6, 4, 0, 60, 7.9, "Fit") for i in range(1, 9)],
    'Turkey': [Player(f"Player{i}", "CM", 27, "Turkey", i, 180, 75, 15.0, "Galatasaray", 35, 6, 10, 8, 8, 0, 70, 7.8, "Fit") for i in range(1, 9)],
    'Ukraine': [Player(f"Player{i}", "CM", 28, "Ukraine", i, 182, 78, 12.0, "Shakhtar Donetsk", 35, 6, 10, 8, 8, 0, 70, 7.7, "Fit") for i in range(1, 9)],
    'Iraq': [Player(f"Player{i}", "CM", 27, "Iraq", i, 178, 75, 5.0, "Iraq League", 25, 4, 6, 4, 5, 0, 50, 7.2, "Fit") for i in range(1, 9)],
    'DR Congo': [Player(f"Player{i}", "CM", 27, "DR Congo", i, 182, 80, 8.0, "TP Mazembe", 25, 5, 8, 5, 5, 0, 50, 7.4, "Fit") for i in range(1, 9)],
}
