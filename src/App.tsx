import { useState } from 'react';
import { SnakeGame } from './components/SnakeGame';
import { MusicPlayer } from './components/MusicPlayer';
import { TRACKS } from './constants';
import { Track } from './types';
import { motion } from 'motion/react';
import { Hexagon, Zap, Github, Twitter } from 'lucide-react';

export default function App() {
  const [currentTrack, setCurrentTrack] = useState<Track>(TRACKS[0]);

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-neon-pink selection:text-white flex flex-col overflow-x-hidden">
      {/* Background Decorative Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div 
          className="absolute -top-[20%] -right-[10%] w-[60%] h-[60%] rounded-full opacity-10 blur-[150px] transition-colors duration-1000"
          style={{ backgroundColor: currentTrack.color }}
        />
        <div 
          className="absolute -bottom-[10%] -left-[10%] w-[50%] h-[50%] rounded-full opacity-5 blur-[150px] transition-colors duration-1000"
          style={{ backgroundColor: currentTrack.color }}
        />
        {/* Scanline Effect */}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 contrast-150 brightness-50 mix-blend-overlay" />
      </div>

      {/* Navigation / Header */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-6 border-b border-zinc-900/50 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div 
            className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-500 shadow-lg"
            style={{ backgroundColor: currentTrack.color, boxShadow: `0 0 20px ${currentTrack.color}33` }}
          >
            <Hexagon size={24} className="text-black" fill="currentColor" />
          </div>
          <div>
            <h1 className="text-xl font-black uppercase tracking-tighter leading-none italic">Neon Pulse</h1>
            <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-zinc-500">Slither & Beats</span>
          </div>
        </div>
        
        <div className="hidden md:flex items-center gap-8">
          {['Arcade', 'Jukebox', 'Network', 'Info'].map((item) => (
            <a key={item} href="#" className="text-xs font-bold uppercase tracking-widest text-zinc-500 hover:text-white transition-colors duration-300">
              {item}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <button className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full border border-zinc-800 text-[10px] uppercase font-bold tracking-widest hover:border-zinc-700 transition-all">
            <Zap size={14} className="text-yellow-400" />
            Connect
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="relative z-10 flex-grow flex flex-col lg:flex-row items-center justify-center gap-12 lg:gap-24 px-6 py-12">
        
        {/* Game Pane */}
        <motion.section 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="order-2 lg:order-1"
        >
          <div className="mb-4 flex items-center gap-2">
             <div className="w-1 h-4 bg-neon-pink rounded-full" />
             <h3 className="text-[10px] font-mono uppercase tracking-[0.4em] text-zinc-500">Core Engine 01</h3>
          </div>
          <SnakeGame accentColor={currentTrack.color} />
        </motion.section>

        {/* Vertical Divider (Desktop) */}
        <div className="hidden lg:block w-px h-96 bg-gradient-to-b from-transparent via-zinc-800 to-transparent opacity-50" />

        {/* Music Pane */}
        <motion.section 
           initial={{ opacity: 0, x: 20 }}
           animate={{ opacity: 1, x: 0 }}
           className="order-1 lg:order-2"
        >
           <div className="mb-4 flex items-center gap-2 lg:justify-end">
             <h3 className="text-[10px] font-mono uppercase tracking-[0.4em] text-zinc-500">Audio Stream 02</h3>
             <div className="w-1 h-4 bg-neon-blue rounded-full" />
          </div>
          <MusicPlayer tracks={TRACKS} onTrackChange={setCurrentTrack} />
        </motion.section>

      </main>

      {/* Footer Area */}
      <footer className="relative z-10 px-8 py-10 border-t border-zinc-900/50 flex flex-col md:flex-row items-center justify-between gap-8 bg-black/40">
        <div className="flex flex-col gap-2 max-w-xs text-center md:text-left">
          <p className="text-xs text-zinc-500 font-mono leading-relaxed uppercase tracking-tight">
            Experimental Arcade Interface v1.0.4. Built with React + Tailwind + Motion. Powered by Artificial Beats.
          </p>
        </div>

        <div className="flex items-center gap-6">
          <a href="#" className="p-3 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700 transition-all">
            <Github size={20} />
          </a>
          <a href="#" className="p-3 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700 transition-all">
            <Twitter size={20} />
          </a>
        </div>
        
        <div className="flex flex-col md:items-end gap-1">
          <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-600">Local Protocol</span>
          <span className="text-xs font-bold font-mono text-glow-green" style={{ color: currentTrack.color }}>0.0.0.0:3000 / STABLE</span>
        </div>
      </footer>
    </div>
  );
}
