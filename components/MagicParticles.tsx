import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ParticleSystemProps } from '../types';

const COUNT = 12000;
const DUMMY = new THREE.Object3D();

// Helper to check if a particle is part of the star at the top
const isStar = (index: number) => index < 200; 

const generateTreeData = () => {
  const positions = new Float32Array(COUNT * 3);
  const colors = new Float32Array(COUNT * 3);

  for (let i = 0; i < COUNT; i++) {
    let x, y, z, r, g, b;

    if (isStar(i)) {
      // Star Logic
      const STAR_Y = 6.8;
      const R_OUTER = 1.0;
      const R_INNER = 0.4;
      const Z_DEPTH = 0.4; 

      const faceIndex = i % 20; 
      const sector = Math.floor(faceIndex / 4); 
      const subFace = faceIndex % 4; 
      const angleStep = (Math.PI * 2) / 5;
      const angleStart = sector * angleStep + (Math.PI / 2); 
      const angleMid = angleStart + angleStep / 2;
      const angleEnd = angleStart + angleStep;

      const ax = Math.cos(angleStart) * R_OUTER, ay = Math.sin(angleStart) * R_OUTER + STAR_Y;
      const bx = Math.cos(angleMid) * R_INNER, by = Math.sin(angleMid) * R_INNER + STAR_Y;
      const cx = Math.cos(angleEnd) * R_OUTER, cy = Math.sin(angleEnd) * R_OUTER + STAR_Y;

      let v1x, v1y, v1z, v2x, v2y, v2z, v3x, v3y, v3z;
      // Define triangle vertices based on subFace (simplified for brevity)
      if (subFace === 0) { v1x=ax; v1y=ay; v1z=0; v2x=bx; v2y=by; v2z=0; v3x=0; v3y=STAR_Y; v3z=Z_DEPTH; }
      else if (subFace === 1) { v1x=bx; v1y=by; v1z=0; v2x=cx; v2y=cy; v2z=0; v3x=0; v3y=STAR_Y; v3z=Z_DEPTH; }
      else if (subFace === 2) { v1x=ax; v1y=ay; v1z=0; v2x=bx; v2y=by; v2z=0; v3x=0; v3y=STAR_Y; v3z=-Z_DEPTH; }
      else { v1x=bx; v1y=by; v1z=0; v2x=cx; v2y=cy; v2z=0; v3x=0; v3y=STAR_Y; v3z=-Z_DEPTH; }

      let r1=Math.random(), r2=Math.random();
      if (r1+r2>1) { r1=1-r1; r2=1-r2; }
      x = v1x + (v2x-v1x)*r1 + (v3x-v1x)*r2;
      y = v1y + (v2y-v1y)*r1 + (v3y-v1y)*r2;
      z = v1z + (v2z-v1z)*r1 + (v3z-v1z)*r2;

      r=1.0; g=0.95; b=0.5; // Gold Star
    } else {
      // Tree Body
      const normalizedPos = Math.random(); 
      const hLevel = Math.pow(normalizedPos, 0.8); 
      y = 6 - (hLevel * 13); 
      const baseRadius = 5.0 * hLevel; 
      const branchEffect = Math.sin(y * 3.0) * (baseRadius * 0.3); 
      const radius = Math.max(0, baseRadius + branchEffect + Math.random());
      const angle = Math.random() * Math.PI * 2;
      x = Math.cos(angle) * radius;
      z = Math.sin(angle) * radius;

      const ornamentRoll = Math.random();
      if (ornamentRoll > 0.94) {
        if (Math.random()>0.5) { r=1.0; g=0.1; b=0.1; } else { r=1.0; g=0.8; b=0.1; }
      } else if (ornamentRoll > 0.92) {
         r=0.8; g=0.9; b=1.0;
      } else {
        const gm = Math.random();
        r=0.05+gm*0.1; g=0.4+gm*0.4; b=0.05+gm*0.1;
      }
    }
    positions[i*3]=x; positions[i*3+1]=y; positions[i*3+2]=z;
    colors[i*3]=r; colors[i*3+1]=g; colors[i*3+2]=b;
  }
  return { positions, colors };
};

const generateSaturnData = () => {
  const positions = new Float32Array(COUNT * 3);
  const colors = new Float32Array(COUNT * 3);

  // Split particles: 30% Planet, 70% Rings
  const planetCount = Math.floor(COUNT * 0.3);

  for (let i = 0; i < COUNT; i++) {
    let x, y, z, r, g, b;

    // Apply a tilt to the whole planet system (20 degrees on X axis)
    const TILT = 20 * (Math.PI / 180);

    if (i < planetCount) {
      // Planet Sphere
      const rad = 4.0;
      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      
      let px = rad * Math.sin(phi) * Math.cos(theta);
      let py = rad * Math.sin(phi) * Math.sin(theta);
      let pz = rad * Math.cos(phi);

      // Apply tilt
      x = px;
      y = py * Math.cos(TILT) - pz * Math.sin(TILT);
      z = py * Math.sin(TILT) + pz * Math.cos(TILT);

      // Color: Bright White/Pale Yellow center
      r = 1.0; g = 1.0; b = 0.95; 

    } else {
      // Rings
      const innerR = 5.5;
      const outerR = 12.0;
      
      // Distribute radius using sqrt for uniform area density
      const dist = Math.sqrt(Math.random()) * (outerR - innerR) + innerR;
      const angle = Math.random() * Math.PI * 2;
      
      let px = Math.cos(angle) * dist;
      let pz = Math.sin(angle) * dist;
      let py = (Math.random() - 0.5) * 0.2; // Very thin vertically

      // Apply tilt
      x = px;
      y = py * Math.cos(TILT) - pz * Math.sin(TILT);
      z = py * Math.sin(TILT) + pz * Math.cos(TILT);

      // Color: Purple/Violet
      // Randomize shade slightly
      const shade = Math.random();
      r = 0.5 + shade * 0.2; // 0.5 - 0.7
      g = 0.2 + shade * 0.2; // 0.2 - 0.4
      b = 1.0;               // Very Blue/Purple
    }

    positions[i*3]=x; positions[i*3+1]=y; positions[i*3+2]=z;
    colors[i*3]=r; colors[i*3+1]=g; colors[i*3+2]=b;
  }
  return { positions, colors };
};

const generateNebulaData = () => {
  const positions = new Float32Array(COUNT * 3);
  const colors = new Float32Array(COUNT * 3); // Nebula default colors (Blue/Cyan/Pink)
  
  for (let i = 0; i < COUNT; i++) {
    const r = 25 * Math.cbrt(Math.random());
    const theta = Math.random() * 2 * Math.PI;
    const phi = Math.acos(2 * Math.random() - 1);
    
    positions[i*3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i*3+1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i*3+2] = r * Math.cos(phi);

    // Nebula Colors
    const mix = Math.random();
    if (mix > 0.6) { // Cyan
      colors[i*3]=0.1; colors[i*3+1]=0.8; colors[i*3+2]=1.0;
    } else { // Purple/Pink
      colors[i*3]=0.8; colors[i*3+1]=0.2; colors[i*3+2]=0.8;
    }
  }
  return { positions, colors };
};

const damp = (current: number, target: number, speed: number, delta: number) => {
  return current + (target - current) * (1 - Math.exp(-speed * delta));
};

export const MagicParticles: React.FC<ParticleSystemProps> = ({ gesture }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const colorAttribRef = useRef<THREE.InstancedBufferAttribute>(null);
  
  const data = useMemo(() => {
    const treeData = generateTreeData();
    const saturnData = generateSaturnData();
    const nebulaData = generateNebulaData();
    
    const currentPositions = new Float32Array(nebulaData.positions); 
    const currentColors = new Float32Array(nebulaData.colors);

    const scales = new Float32Array(COUNT);
    const flashPhase = new Float32Array(COUNT);
    const flashSpeed = new Float32Array(COUNT);
    
    for(let i=0; i<COUNT; i++) {
       scales[i] = Math.random();
       flashPhase[i] = Math.random() * Math.PI * 2;
       flashSpeed[i] = 0.5 + Math.random() * 3.0;
    }
    
    return { 
      currentPositions, 
      currentColors,
      tree: treeData, 
      saturn: saturnData,
      nebula: nebulaData, 
      scales, 
      flashPhase, 
      flashSpeed 
    };
  }, []);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    const safeDelta = Math.min(delta, 0.1); 
    const time = state.clock.getElapsedTime();
    const { currentPositions, currentColors, tree, saturn, nebula, scales, flashPhase, flashSpeed } = data;
    
    // Determine Targets
    let targetPos: Float32Array;
    let targetCol: Float32Array;

    if (gesture === 'CLOSED') {
      targetPos = tree.positions;
      targetCol = tree.colors;
    } else if (gesture === 'TWO_FINGERS') {
      targetPos = saturn.positions;
      targetCol = saturn.colors;
    } else {
      targetPos = nebula.positions;
      targetCol = nebula.colors;
    }
    
    const speed = (gesture === 'CLOSED' || gesture === 'TWO_FINGERS') ? 3.5 : 2.0; 
    const colorSpeed = 3.0; // Speed of color transition

    const isSaturn = gesture === 'TWO_FINGERS';
    const isTree = gesture === 'CLOSED';

    for (let i = 0; i < COUNT; i++) {
      const idx = i * 3;
      
      // 1. Position Interpolation
      currentPositions[idx] = damp(currentPositions[idx], targetPos[idx], speed, safeDelta);
      currentPositions[idx+1] = damp(currentPositions[idx+1], targetPos[idx+1], speed, safeDelta);
      currentPositions[idx+2] = damp(currentPositions[idx+2], targetPos[idx+2], speed, safeDelta);

      // 2. Color Interpolation (Manual Lerp)
      currentColors[idx] = damp(currentColors[idx], targetCol[idx], colorSpeed, safeDelta);
      currentColors[idx+1] = damp(currentColors[idx+1], targetCol[idx+1], colorSpeed, safeDelta);
      currentColors[idx+2] = damp(currentColors[idx+2], targetCol[idx+2], colorSpeed, safeDelta);

      // 3. Noise / Life
      if (!isTree && !isSaturn) {
         // Nebula Drift
         currentPositions[idx] += Math.sin(time * 0.5 + i * 0.1) * 0.02 * (safeDelta * 60);
         currentPositions[idx+1] += Math.cos(time * 0.3 + i) * 0.02 * (safeDelta * 60);
      } else if (isTree) {
         // Tree Shimmer
         if (!isStar(i)) {
             currentPositions[idx] += Math.sin(time * 2 + i) * 0.005;
         }
      } else if (isSaturn) {
         // Saturn Ring Spin Effect
         currentPositions[idx] += Math.sin(time * 5 + i) * 0.002;
      }
      
      DUMMY.position.set(currentPositions[idx], currentPositions[idx+1], currentPositions[idx+2]);
      
      // 4. Scale & Sparkle
      const sparkle = Math.sin(time * flashSpeed[i] + flashPhase[i]);
      let s = scales[i] * 0.08; 
      
      const isFlash = sparkle > 0.92;
      if (isFlash) {
          if (isTree && isStar(i)) s *= 3.0;
          else s *= 2.5; 
      }
      
      DUMMY.scale.set(s, s, s);
      DUMMY.updateMatrix();
      meshRef.current.setMatrixAt(i, DUMMY.matrix);
    }
    
    // Safety check before setting needsUpdate
    if (meshRef.current.instanceMatrix) {
      meshRef.current.instanceMatrix.needsUpdate = true;
    }
    
    // Use the direct ref to the attribute for updating colors
    if (colorAttribRef.current) {
      colorAttribRef.current.needsUpdate = true;
    }
    
    // Global Rotation
    if (isSaturn) {
       meshRef.current.rotation.y += 0.5 * safeDelta; // Fast spin for saturn
    } else if (isTree) {
       meshRef.current.rotation.y += 0.2 * safeDelta;
    } else {
       meshRef.current.rotation.y += 0.05 * safeDelta;
    }
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, COUNT]}
      frustumCulled={false}
    >
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial toneMapped={false} />
      <instancedBufferAttribute 
        ref={colorAttribRef}
        attach="instanceColor" 
        args={[data.currentColors, 3]} 
        usage={THREE.DynamicDrawUsage} 
      />
    </instancedMesh>
  );
};