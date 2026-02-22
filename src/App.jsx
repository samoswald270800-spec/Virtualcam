import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Host from './pages/Host';
import Receiver from './pages/Receiver';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/host" element={<Host />} />
        <Route path="/receive/:roomId" element={<Receiver />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
