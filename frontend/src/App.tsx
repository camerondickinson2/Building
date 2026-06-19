import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import IndustriesList from './pages/IndustriesList';
import IndustryDetail from './pages/IndustryDetail';
import Compare from './pages/Compare';
import Analytics from './pages/Analytics';
import InviteIndustry from './pages/InviteIndustry';

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen">
        <Sidebar />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/industries" element={<IndustriesList />} />
          <Route path="/industries/:id" element={<IndustryDetail />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/invite" element={<InviteIndustry />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
