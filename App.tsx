import React, { useEffect, useRef, useState } from 'react';
import { Experience } from './components/Experience';
import { HUD } from './components/HUD';
import { createHandLandmarker, detectHandGesture } from './services/vision';
import { GestureType } from './types';

const App: React.FC = () => {
  const [gesture, setGesture] = useState<GestureType>('IDLE');
  const [loading, setLoading] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastVideoTime = useRef(-1);
  const requestRef = useRef<number>(0);
  
  // Stability Buffer
  // Reduced to 4 for snappier response (less lag), while still smoothing minor jitter.
  const HISTORY_SIZE = 4; 
  const gestureHistory = useRef<GestureType[]>([]);

  useEffect(() => {
    let handLandmarker: any;
    let stream: MediaStream;

    const startWebcam = async () => {
      try {
        handLandmarker = await createHandLandmarker();
        setLoading(false);

        stream = await navigator.mediaDevices.getUserMedia({ 
          video: { 
            width: { ideal: 640 }, 
            height: { ideal: 480 },
            frameRate: { ideal: 30 } 
          } 
        });
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.addEventListener('loadeddata', predictWebcam);
        }
      } catch (err) {
        console.error("Error accessing webcam or loading model:", err);
        setLoading(false); 
      }
    };

    const predictWebcam = () => {
      if (!handLandmarker || !videoRef.current) return;
      
      let startTimeMs = performance.now();
      
      if (videoRef.current.currentTime !== lastVideoTime.current) {
        lastVideoTime.current = videoRef.current.currentTime;
        const results = handLandmarker.detectForVideo(videoRef.current, startTimeMs);
        
        let rawGesture: GestureType = 'IDLE';

        if (results.landmarks && results.landmarks.length > 0) {
           rawGesture = detectHandGesture(results.landmarks);
        }

        // --- SMOOTHING LOGIC (Majority Vote) ---
        gestureHistory.current.push(rawGesture);
        if (gestureHistory.current.length > HISTORY_SIZE) {
          gestureHistory.current.shift();
        }

        const closedCount = gestureHistory.current.filter(g => g === 'CLOSED').length;
        const twoFingersCount = gestureHistory.current.filter(g => g === 'TWO_FINGERS').length;
        const openCount = gestureHistory.current.filter(g => g === 'OPEN').length;
        
        // Threshold for change (Majority wins)
        const threshold = Math.ceil(HISTORY_SIZE / 2); 

        if (closedCount >= threshold) {
          setGesture('CLOSED');
        } else if (twoFingersCount >= threshold) {
          setGesture('TWO_FINGERS');
        } else if (openCount >= threshold) {
          setGesture('OPEN');
        } else {
           // If mostly idle, check if it's overwhelming
           const idleCount = gestureHistory.current.filter(g => g === 'IDLE').length;
           if (idleCount >= threshold) setGesture('IDLE');
           // Otherwise keep previous state
        } 
      }
      requestRef.current = requestAnimationFrame(predictWebcam);
    };

    startWebcam();

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden">
      {/* Hidden Video for CV */}
      <video 
        ref={videoRef} 
        className="absolute top-0 left-0 opacity-0 pointer-events-none w-px h-px" 
        autoPlay 
        playsInline 
        muted
      />

      {/* 3D Scene */}
      <div className="absolute inset-0 z-0">
        <Experience gesture={gesture} />
      </div>

      {/* UI Overlay */}
      <HUD gesture={gesture} loading={loading} />
    </div>
  );
};

export default App;