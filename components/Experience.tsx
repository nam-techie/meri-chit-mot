import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { MagicParticles } from './MagicParticles';
import { GestureType } from '../types';

interface ExperienceProps {
  gesture: GestureType;
}

export const Experience: React.FC<ExperienceProps> = ({ gesture }) => {
  return (
    <Canvas
      camera={{ position: [0, 0, 30], fov: 45 }}
      dpr={[1, 2]} // Handle high DPI screens
      gl={{ antialias: false, alpha: false, stencil: false, depth: true }}
    >
      <color attach="background" args={['#000000']} />
      
      <Suspense fallback={null}>
        <MagicParticles gesture={gesture} />
      </Suspense>

      <EffectComposer enableNormalPass={false} multisampling={0}>
        <Bloom 
          luminanceThreshold={0.9} // Only very bright things glow
          mipmapBlur 
          intensity={1.5} 
          radius={0.6}
        />
        <Vignette eskil={false} offset={0.1} darkness={0.6} />
      </EffectComposer>

      <OrbitControls 
        enablePan={false} 
        enableZoom={true} 
        minDistance={10} 
        maxDistance={60}
        autoRotate={gesture === 'IDLE'}
        autoRotateSpeed={0.5}
      />
    </Canvas>
  );
};