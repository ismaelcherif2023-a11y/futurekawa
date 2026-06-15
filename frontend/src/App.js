import React from 'react';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Lots from './pages/Lots';
import LotDetail from './pages/LotDetail';
import Alertes from './pages/Alertes';
import './App.css';

function Navbar() {
  return (
    <nav className="navbar">
      <div className="brand">🌿 FutureKawa</div>
      <div className="nav-links">
        <NavLink to="/" end>Dashboard</NavLink>
        <NavLink to="/lots">Lots</NavLink>
        <NavLink to="/alertes">Alertes</NavLink>
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <main className="main">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/lots" element={<Lots />} />
          <Route path="/lots/:pays/:lotId" element={<LotDetail />} />
          <Route path="/alertes" element={<Alertes />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}
