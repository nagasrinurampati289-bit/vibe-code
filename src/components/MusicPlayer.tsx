import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, SkipForward, SkipBack, Volume2, Music2 } from 'lucide-react';
import { Track } from '../types';

interface MusicPlayerProps {
  tracks: Track[];
  onTrackChange: (track: Track) => void;
}

export const MusicPlayer: React.FC<MusicPlayerProps> = ({ tracks, onTrackChange }) => {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  
  const currentTrack = tracks[currentTrackIndex];

  useEffect(() => {
    onTrackChange(currentTrack);
  }, [currentTrack, onTrackChange]);

  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play().catch(e => console.log('Autoplay blocked', e));
    } else {
      audioRef.current?.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateProgress = () => {
      setProgress((audio.currentTime / audio.duration) * 100 || 0);
    };

    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('ended', handleNext);
    
    return () => {
      audio.removeEventListener('timeupdate', updateProgress);
      audio.removeEventListener('ended', handleNext);
    };
  }, [currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % tracks.length);
    setProgress(0);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + tracks.length) % tracks.length);
    setProgress(0);
  };

  return (
    <div className="w-full max-w-sm mx-auto bg-zinc-900/40 backdrop-blur-md border border-zinc-800 rounded-3xl p-6 relative overflow-hidden group">
      {/* Background Glow */}
      <div 
        className="absolute -top-24 -left-24 w-48 h-48 rounded-full blur-[100px] opacity-20 transition-all duration-1000"
        style={{ backgroundColor: currentTrack.color }}
      />
      
      {/* Visualizer Lines */}
      <div className="flex items-center justify-center gap-1.5 mb-8 h-12">
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            animate={{ 
              height: isPlaying ? [12, Math.random() * 40 + 8, 12] : 12
            }}
            transition={{ 
              repeat: Infinity, 
              duration: 0.5 + Math.random() * 0.5,
              ease: "easeInOut"
            }}
            className="w-1 rounded-full opacity-40"
            style={{ backgroundColor: currentTrack.color }}
          />
        ))}
      </div>

      {/* Album Art & Info */}
      <div className="relative z-10 flex flex-col items-center">
        <motion.div 
          key={currentTrack.id}
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-48 h-48 rounded-2xl overflow-hidden mb-6 shadow-2xl bg-zinc-800 relative"
        >
           <img 
            src={currentTrack.cover} 
            alt={currentTrack.title}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <AnimatePresence>
            {!isPlaying && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex items-center justify-center bg-black/20"
              >
                <Pause className="text-white opacity-20" size={64} />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <div className="text-center mb-6">
          <motion.h2 
            key={`${currentTrack.id}-title`}
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-xl font-bold tracking-tight mb-1"
          >
            {currentTrack.title}
          </motion.h2>
          <motion.p 
            key={`${currentTrack.id}-artist`}
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-zinc-500 font-medium text-sm"
          >
            {currentTrack.artist}
          </motion.p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-8 px-2">
        <div className="h-1 bg-zinc-800 rounded-full w-full overflow-hidden">
          <motion.div 
             className="h-full rounded-full transition-colors duration-500"
             style={{ 
               width: `${progress}%`,
               backgroundColor: currentTrack.color,
               boxShadow: `0 0 10px ${currentTrack.color}`
             }}
          />
        </div>
        <div className="flex justify-between mt-2 font-mono text-[10px] text-zinc-600 uppercase tracking-tighter">
          <span>{Math.floor(audioRef.current?.currentTime || 0)}s</span>
          <span>{Math.floor(audioRef.current?.duration || 0)}s</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-10 relative z-10">
        <button onClick={handlePrev} className="text-zinc-400 hover:text-white transition-colors">
          <SkipBack size={24} fill="currentColor" className="opacity-80" />
        </button>
        
        <motion.button 
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={togglePlay}
          className="w-16 h-16 rounded-full flex items-center justify-center transition-all duration-500"
          style={{ 
            backgroundColor: currentTrack.color, 
            color: '#000',
            boxShadow: `0 0 30px ${currentTrack.color}33`
          }}
        >
          {isPlaying ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-1" />}
        </motion.button>
        
        <button onClick={handleNext} className="text-zinc-400 hover:text-white transition-colors">
          <SkipForward size={24} fill="currentColor" className="opacity-80" />
        </button>
      </div>

      <audio 
        ref={audioRef} 
        src={currentTrack.url} 
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

      {/* Mode Indicator */}
      <div className="mt-8 flex justify-between items-center px-4">
        <div className="flex items-center gap-2 text-zinc-600">
           <Music2 size={16} />
           <span className="text-[10px] font-bold uppercase tracking-widest">Lo-Fi Engine</span>
        </div>
        <div className="flex items-center gap-2 text-zinc-600">
           <Volume2 size={16} />
           <div className="w-12 h-1 bg-zinc-800 rounded-full" />
        </div>
      </div>
    </div>
  );
};
