import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import { useStore } from './store';
import Layout from './components/Layout';
import Home from './pages/Home';
import Groups from './pages/Groups';
import Draft from './pages/Draft';
import MyTeam from './pages/MyTeam';
import Schedule from './pages/Schedule';
import Profile from './pages/Profile';

function App() {
  const { fetchGroups, fetchMatches, fetchPlayers, fetchLeagues, fetchVenues } = useStore();

  useEffect(() => {
    // Initial data fetch
    fetchGroups();
    fetchMatches();
    fetchPlayers();
    fetchLeagues();
    fetchVenues();
  }, []);

  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/groups" element={<Groups />} />
          <Route path="/draft" element={<Draft />} />
          <Route path="/myteam" element={<MyTeam />} />
          <Route path="/schedule" element={<Schedule />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;

