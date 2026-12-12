import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Servers from './pages/Servers';
import Recommendations from './pages/Recommendations';

function App() {
  return (
    <BrowserRouter>
      <div className="container">
        <h1>Cloud Waste Finder</h1>
        <Navbar />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/servers" element={<Servers />} />
          <Route path="/recommendations" element={<Recommendations />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;