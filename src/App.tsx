/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Sidebar } from "./components/Sidebar";
import { Navbar } from "./components/Navbar";
import { MobileNav } from "./components/MobileNav";
import { PlayerControls } from "./components/PlayerControls";
import { AudioPlayer } from "./components/AudioPlayer";
import { Home } from "./pages/Home";
import { Search } from "./pages/Search";
import { Playlist } from "./pages/Playlist";
import { Library } from "./pages/Library";
import { Feed } from "./pages/Feed";
import { ExpandedPlayer } from "./components/ExpandedPlayer";
import { Modal } from "./components/Modal";
import { AuthProvider } from "./context/AuthContext";

export default function App() {
  return (
    <AuthProvider>
      <Router>
      <div className="flex flex-col h-screen bg-black text-white overflow-hidden font-sans">
        <div className="flex flex-1 overflow-hidden">
          <div className="hidden md:block">
            <Sidebar />
          </div>
          
          <main className="flex-1 flex flex-col relative overflow-hidden">
            {/* Background Gradient */}
            <div className="absolute inset-0 bg-gradient-to-b from-orange-900/20 to-black pointer-events-none" />
            
            <Navbar />
            
            <div className="flex-1 overflow-y-auto scrollbar-hide relative z-10 pb-32 md:pb-8">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/feed" element={<Feed />} />
                <Route path="/search" element={<Search />} />
                <Route path="/playlist/:id" element={<Playlist />} />
                <Route path="/library" element={<Library />} />
              </Routes>
            </div>
          </main>
        </div>

        <div className="fixed bottom-0 left-0 right-0 z-50 flex flex-col">
          <PlayerControls />
          <MobileNav />
        </div>
        
        <AudioPlayer />
        <ExpandedPlayer />
        <Modal />
      </div>
    </Router>
    </AuthProvider>
  );
}
