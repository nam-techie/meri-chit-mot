import React, { useEffect, useRef } from 'react';
import { GestureType } from '../types';

interface HUDProps {
  gesture: GestureType;
  loading: boolean;
}

// Local MP3 placed in /public; served from the root path at runtime.
const CHRISTMAS_MUSIC = "/All_I_Want_for_Christmas_Is_You.mp3";

export const HUD: React.FC<HUDProps> = ({ gesture, loading }) => {
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.autoplay = true;
    audioRef.current.play().catch(e => {
      console.error("Tự động phát nhạc thất bại, cần tương tác người dùng:", e);
    });
  }, []);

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
        <div className="w-12 md:w-24" />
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