import React, { useState, useRef } from 'react';
import { GestureType } from '../types';

interface HUDProps {
  gesture: GestureType;
  loading: boolean;
}

// NOTE: Replace this URL with your direct MP3 link for "All I Want for Christmas Is You"
// Currently using a royalty-free Christmas instrumental as a placeholder.
const AUDIO_URL = "https://actions.google.com/sounds/v1/water/waves_crashing.ogg"; // Fallback sound or use a real christmas mp3 link here
// Better Christmas Example (Kevin MacLeod - Jingle Bells):
const CHRISTMAS_MUSIC = "https://upload.wikimedia.org/wikipedia/commons/e/e9/Jingle_Bells_%28Kevin_MacLeod%29_%28Source%29.oga";

export const HUD: React.FC<HUDProps> = ({ gesture, loading }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const toggleMusic = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(e => console.error("Audio play failed:", e));
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-8 z-10 text-white select-none">
      
      {/* Audio Element */}
      <audio ref={audioRef} loop src={CHRISTMAS_MUSIC} />

      {/* Top Bar: Title & Music Control */}
      <header className="w-full flex justify-between items-start mt-4 relative">
        {/* Spacer to center the title roughly */}
        <div className="w-12 md:w-24"></div>

        <div className="text-center">
          <h1 className="text-4xl md:text-6xl font-serif text-yellow-500 tracking-widest drop-shadow-[0_0_15px_rgba(255,215,0,0.5)]">
            MERRY CHRISTMAS
          </h1>
        </div>

        {/* Music Toggle Button */}
        <div className="w-12 md:w-24 flex justify-end">
          <button 
            onClick={toggleMusic}
            className="pointer-events-auto p-3 rounded-full border border-yellow-500/30 text-yellow-500 hover:bg-yellow-500/10 hover:border-yellow-500 transition-all duration-300 group"
            aria-label="Toggle Music"
          >
            {isPlaying ? (
              /* Speaker On Icon */
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 animate-pulse">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 0 1 0 12.728M16.463 8.288a5.25 5.25 0 0 1 0 7.424M6.75 8.25l4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z" />
              </svg>
            ) : (
              /* Speaker Off Icon */
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 opacity-60 group-hover:opacity-100">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 9.75 19.5 12m0 0 2.25 2.25M19.5 12l2.25-2.25M19.5 12l-2.25 2.25m-10.5-6 4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z" />
              </svg>
            )}
          </button>
        </div>
      </header>

      {/* Loading Indicator only (minimal) */}
      <div className="absolute top-1/2 left-0 w-full text-center -translate-y-1/2">
        {loading && (
          <div className="inline-block px-6 py-2 bg-black/50 backdrop-blur-md rounded-full border border-white/10 animate-pulse">
            <span className="text-cyan-400 text-sm">Initializing Magic...</span>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="w-full flex justify-center items-end pb-4">
        <a 
          href="https://portfolio.namtechie.id.vn/" 
          target="_blank" 
          rel="noreferrer"
          className="pointer-events-auto text-sm text-yellow-500/70 hover:text-yellow-300 transition-colors font-serif border-b border-yellow-500/20 pb-1 tracking-wider"
        >
          nam-techie
        </a>
      </footer>
    </div>
  );
};