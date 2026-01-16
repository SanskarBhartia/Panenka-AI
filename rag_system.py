"""
RAG (Retrieval-Augmented Generation) System for World Cup 2026.
Uses sentence-transformers for embeddings and FAISS for fast retrieval.
"""

import os
import numpy as np
import pandas as pd
from typing import Dict, List, Tuple, Optional
from dataclasses import dataclass
import warnings
warnings.filterwarnings('ignore')

# Import ML libraries
try:
    from sentence_transformers import SentenceTransformer
    HAS_ST = True
except ImportError:
    HAS_ST = False
    print("sentence-transformers not available")

try:
    import faiss
    HAS_FAISS = True
except ImportError:
    HAS_FAISS = False
    print("FAISS not available")


@dataclass
class KnowledgeSnippet:
    """Container for retrieved knowledge snippets."""
    text: str
    source: str
    relevance_score: float
    topic: str


class RAGSystem:
    """Retrieval-Augmented Generation system for World Cup knowledge."""
    
    def __init__(self, knowledge_base_path: str = None, embedding_model: str = 'all-MiniLM-L6-v2'):
        """
        Initialize the RAG system.
        
        Args:
            knowledge_base_path: Path to the knowledge base file (information.txt)
            embedding_model: Name of the sentence-transformer model to use
        """
        self.embedding_model_name = embedding_model
        self.knowledge_base_path = knowledge_base_path
        self.knowledge_base = []
        self.embeddings = None
        self.faiss_index = None
        self.embedding_model = None
        self.is_initialized = False
        
        # Initialize components
        self._init_embeddings()
    
    def _init_embeddings(self):
        """Initialize the embedding model."""
        if not HAS_ST:
            print("Cannot initialize RAG: sentence-transformers not available")
            return
        
        try:
            self.embedding_model = SentenceTransformer(self.embedding_model_name)
            print(f"Embedding model '{self.embedding_model_name}' loaded successfully")
        except Exception as e:
            print(f"Error loading embedding model: {e}")
            self.embedding_model = None
    
    def load_knowledge_base(self, text_content: str = None):
        """
        Load and chunk the knowledge base.
        
        Args:
            text_content: Direct text content (if provided)
            knowledge_base_path: Path to knowledge base file
        """
        if text_content is None and self.knowledge_base_path is None:
            raise ValueError("Either text_content or knowledge_base_path must be provided")
        
        if text_content is None:
            with open(self.knowledge_base_path, 'r', encoding='utf-8') as f:
                text_content = f.read()
        
        # Chunk the knowledge base by topics
        self.knowledge_base = self._chunk_knowledge(text_content)
        print(f"Loaded {len(self.knowledge_base)} knowledge snippets")
        
        # Create embeddings
        self._create_embeddings()
        
        self.is_initialized = True
    
    def _chunk_knowledge(self, text: str) -> List[Dict]:
        """Chunk the knowledge base into semantic segments."""
        chunks = []
        
        # Split by major sections
        section_markers = [
            'FORMAT AND EXPANSION',
            'HOST SELECTION AND BIDDING',
            'VENUES AND CITIES',
            'TEAMS AND QUALIFICATION',
            'DRAW, GROUPS, AND SEEDING',
            'FINAL GROUPS',
            'MATCH SCHEDULE AND STRUCTURE',
            'DISCIPLINE AND SUSPENSIONS',
            'MARKETING, BRANDING, AND BROADCASTING',
            'SPONSORS',
            'FAN FESTIVALS AND TICKETS',
            'PRIZE MONEY',
            'CONCERNS AND CONTROVERSIES'
        ]
        
        current_section = 'General'
        current_chunk = ""
        
        lines = text.split('\n')
        for line in lines:
            line = line.strip()
            
            # Check if this is a section header
            is_header = False
            for marker in section_markers:
                if marker in line.upper():
                    if current_chunk:
                        chunks.append({
                            'text': current_chunk.strip(),
                            'topic': current_section,
                            'source': 'information.txt'
                        })
                    current_section = marker
                    current_chunk = line + "\n"
                    is_header = True
                    break
            
            if not is_header and line:
                current_chunk += line + "\n"
        
        # Add final chunk
        if current_chunk:
            chunks.append({
                'text': current_chunk.strip(),
                'topic': current_section,
                'source': 'information.txt'
            })
        
        # Further chunk long sections
        final_chunks = []
        for chunk in chunks:
            if len(chunk['text']) > 1000:
                # Split into smaller chunks
                sub_chunks = self._split_chunk(chunk['text'], chunk['topic'], chunk['source'])
                final_chunks.extend(sub_chunks)
            else:
                final_chunks.append(chunk)
        
        return final_chunks
    
    def _split_chunk(self, text: str, topic: str, source: str, max_length: int = 500) -> List[Dict]:
        """Split a large chunk into smaller, coherent pieces."""
        sentences = text.replace('\n', ' ').split('. ')
        chunks = []
        current_chunk = ""
        
        for sentence in sentences:
            if len(current_chunk) + len(sentence) < max_length:
                current_chunk += sentence + ". "
            else:
                if current_chunk:
                    chunks.append({
                        'text': current_chunk.strip(),
                        'topic': topic,
                        'source': source
                    })
                current_chunk = sentence + ". "
        
        if current_chunk:
            chunks.append({
                'text': current_chunk.strip(),
                'topic': topic,
                'source': source
            })
        
        return chunks
    
    def _create_embeddings(self):
        """Create embeddings for all knowledge snippets."""
        if not HAS_FAISS or self.embedding_model is None:
            print("Cannot create embeddings: missing dependencies")
            return
        
        texts = [chunk['text'] for chunk in self.knowledge_base]
        
        # Create embeddings
        self.embeddings = self.embedding_model.encode(
            texts, 
            convert_to_numpy=True,
            show_progress_bar=True
        )
        
        # Normalize embeddings
        self.embeddings = self.embeddings / np.linalg.norm(self.embeddings, axis=1, keepdims=True)
        
        # Create FAISS index
        dimension = self.embeddings.shape[1]
        self.faiss_index = faiss.IndexFlatIP(dimension)
        self.faiss_index.add(self.embeddings)
        
        print(f"Created FAISS index with {self.faiss_index.ntotal} vectors")
    
    def retrieve(self, query: str, top_k: int = 5) -> List[KnowledgeSnippet]:
        """
        Retrieve relevant knowledge snippets for a query.
        
        Args:
            query: Search query
            top_k: Number of results to return
        
        Returns:
            List of relevant KnowledgeSnippet objects
        """
        if not self.is_initialized:
            raise ValueError("RAG system not initialized. Call load_knowledge_base first.")
        
        if self.embedding_model is None or self.faiss_index is None:
            # Fallback to simple text search
            return self._simple_search(query, top_k)
        
        # Encode query
        query_embedding = self.embedding_model.encode([query], convert_to_numpy=True)
        query_embedding = query_embedding / np.linalg.norm(query_embedding, axis=1, keepdims=True)
        
        # Search
        scores, indices = self.faiss_index.search(query_embedding, top_k)
        
        # Build results
        results = []
        for i, (score, idx) in enumerate(zip(scores[0], indices[0])):
            if idx < len(self.knowledge_base):
                snippet = self.knowledge_base[idx]
                results.append(KnowledgeSnippet(
                    text=snippet['text'],
                    source=snippet['source'],
                    relevance_score=float(score),
                    topic=snippet['topic']
                ))
        
        return results
    
    def _simple_search(self, query: str, top_k: int) -> List[KnowledgeSnippet]:
        """Simple keyword-based search fallback."""
        query_lower = query.lower()
        query_words = set(query_lower.split())
        
        scored_chunks = []
        for chunk in self.knowledge_base:
            text_lower = chunk['text'].lower()
            # Simple TF-based scoring
            score = sum(1 for word in query_words if word in text_lower)
            scored_chunks.append((score, chunk))
        
        scored_chunks.sort(reverse=True, key=lambda x: x[0])
        
        results = []
        for score, chunk in scored_chunks[:top_k]:
            results.append(KnowledgeSnippet(
                text=chunk['text'],
                source=chunk['source'],
                relevance_score=score / max(len(query_words), 1),
                topic=chunk['topic']
            ))
        
        return results
    
    def get_match_context(self, home_team: str, away_team: str, 
                          venue: str = None) -> Dict:
        """
        Get contextual information for a specific match.
        
        Args:
            home_team: Home team name
            away_team: Away team name
            venue: Match venue (optional)
        
        Returns:
            Dictionary with relevant context snippets
        """
        # Build context-specific queries
        queries = []
        
        # Team-specific queries
        queries.append(f"{home_team} World Cup 2026")
        queries.append(f"{away_team} World Cup 2026")
        
        # Venue query
        if venue:
            queries.append(f"{venue} World Cup 2026 matches")
        
        # General queries
        queries.append("World Cup 2026 hosts venues")
        queries.append("World Cup 2026 schedule format")
        
        # Retrieve all relevant information
        all_results = []
        for query in queries:
            results = self.retrieve(query, top_k=3)
            all_results.extend(results)
        
        # Deduplicate and score
        seen_texts = set()
        final_results = []
        for result in all_results:
            # Create a simple hash of the text
            text_hash = hash(result.text[:100])
            if text_hash not in seen_texts:
                seen_texts.add(text_hash)
                final_results.append(result)
        
        # Organize by topic
        context_by_topic = {}
        for result in final_results[:10]:  # Limit to top 10
            if result.topic not in context_by_topic:
                context_by_topic[result.topic] = []
            context_by_topic[result.topic].append(result)
        
        return {
            'home_team': home_team,
            'away_team': away_team,
            'venue': venue,
            'context_by_topic': context_by_topic,
            'all_snippets': final_results[:10]
        }
    
    def get_suspension_info(self, teams: List[str]) -> List[KnowledgeSnippet]:
        """Get suspension information for specified teams."""
        query = "suspension World Cup 2026"
        results = self.retrieve(query, top_k=10)
        
        # Filter for relevant teams
        relevant = []
        for result in results:
            for team in teams:
                if team.lower() in result.text.lower():
                    relevant.append(result)
                    break
        
        return relevant
    
    def get_venue_info(self, venue_name: str) -> List[KnowledgeSnippet]:
        """Get information about a specific venue."""
        results = self.retrieve(f"{venue_name} stadium World Cup 2026", top_k=5)
        return results
    
    def generate_match_summary(self, home_team: str, away_team: str, 
                               venue: str = None) -> str:
        """
        Generate a summary of relevant information for a match.
        
        Args:
            home_team: Home team name
            away_team: Away team name
            venue: Match venue
        
        Returns:
            Summary string
        """
        context = self.get_match_context(home_team, away_team, venue)
        
        summary_parts = [f"### Match Context: {home_team} vs {away_team}"]
        
        if venue:
            summary_parts.append(f"\n**Venue:** {venue}")
        
        summary_parts.append("\n**Relevant Information:**")
        
        for topic, snippets in context['context_by_topic'].items():
            summary_parts.append(f"\n#### {topic}")
            for snippet in snippets[:2]:  # Max 2 per topic
                # Truncate if too long
                text = snippet.text[:300] + "..." if len(snippet.text) > 300 else snippet.text
                summary_parts.append(f"- {text}")
        
        return "\n".join(summary_parts)


def create_rag_from_file(file_path: str) -> RAGSystem:
    """Create and initialize a RAG system from a file."""
    rag = RAGSystem(knowledge_base_path=file_path)
    rag.load_knowledge_base()
    return rag


if __name__ == "__main__":
    # Test the RAG system
    rag = RAGSystem(knowledge_base_path="information.txt")
    rag.load_knowledge_base()
    
    # Test retrieval
    results = rag.retrieve("Mexico vs South Africa opening match", top_k=3)
    print("\nTop results for 'Mexico vs South Africa opening match':")
    for i, r in enumerate(results):
        print(f"\n{i+1}. [{r.topic}] (Score: {r.relevance_score:.3f})")
        print(f"   {r.text[:200]}...")

