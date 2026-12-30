import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Nav from './components/Nav.jsx'
import Home from './pages/Home.jsx'
import Create from './pages/Create.jsx'
import MapPage from './pages/MapPage.jsx'
import ReviewPage from './pages/ReviewPage.jsx'
import Tip from './pages/Tip'
import TipThanks from './pages/TipThanks'
import Onboarding from './pages/Onboarding.jsx'

// These pages have their own look, so their text should not pick up the site's yellow.
function OwnColors({ children }) {
  return <div style={{ display: 'contents', color: 'var(--black)' }}>{children}</div>
}

export default function App() {
  return (
    <>
      <Nav />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/create" element={<Create />} />
        <Route path="/map" element={<OwnColors><MapPage /></OwnColors>} />
        <Route path="/review" element={<ReviewPage />} />
        <Route path="/tip" element={<Tip />} />
        <Route path="/tip/thanks" element={<TipThanks />} />
        <Route path="/onboarding" element={<OwnColors><Onboarding /></OwnColors>} />
      </Routes>
    </>
  )
}
