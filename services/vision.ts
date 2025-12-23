import { FilesetResolver, HandLandmarker } from "@mediapipe/tasks-vision";

let handLandmarker: HandLandmarker | undefined = undefined;

export const createHandLandmarker = async () => {
  const vision = await FilesetResolver.forVisionTasks(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
  );
  
  handLandmarker = await HandLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
      delegate: "GPU"
    },
    runningMode: "VIDEO",
    numHands: 1,
    minHandDetectionConfidence: 0.6,
    minHandPresenceConfidence: 0.6,
    minTrackingConfidence: 0.6
  });
  
  return handLandmarker;
};

export const detectHandGesture = (landmarks: any[]): 'OPEN' | 'CLOSED' | 'TWO_FINGERS' | 'IDLE' => {
  if (!landmarks || landmarks.length === 0) return 'IDLE';

  const hand = landmarks[0]; 
  
  // Helper: Calculate distance between two landmarks
  const dist = (i1: number, i2: number) => {
    return Math.sqrt(
      Math.pow(hand[i1].x - hand[i2].x, 2) + 
      Math.pow(hand[i1].y - hand[i2].y, 2)
    );
  };

  // Improved Logic: Finger Extension Check
  // We check if the Tip is further from the Wrist (0) than the PIP joint (middle joint).
  // Indices: 
  // Wrist: 0
  // Index: 6 (PIP), 8 (TIP)
  // Middle: 10 (PIP), 12 (TIP)
  // Ring: 14 (PIP), 16 (TIP)
  // Pinky: 18 (PIP), 20 (TIP)
  // Thumb: 2 (MCP), 4 (TIP)

  const isFingerExtended = (tipIdx: number, pipIdx: number) => {
    return dist(0, tipIdx) > dist(0, pipIdx); // Simple and robust geometry check
  };

  // Thumb is special, we check Tip vs MCP (2) and check horizontal offset
  const isThumbExtended = () => {
    const dTip = dist(0, 4);
    const dMcp = dist(0, 2);
    return dTip > dMcp * 0.9; // Slightly relaxed for thumb
  };

  const indexExt = isFingerExtended(8, 6);
  const middleExt = isFingerExtended(12, 10);
  const ringExt = isFingerExtended(16, 14);
  const pinkyExt = isFingerExtended(20, 18);
  const thumbExt = isThumbExtended();

  const extendedCount = 
    (indexExt ? 1 : 0) + 
    (middleExt ? 1 : 0) + 
    (ringExt ? 1 : 0) + 
    (pinkyExt ? 1 : 0) + 
    (thumbExt ? 1 : 0);

  // --- REFINED LOGIC ---

  // 1. TWO_FINGERS (V Sign)
  // Criteria: Index & Middle Extended. Ring & Pinky NOT Extended.
  // We ignore thumb state for V sign as some people keep it out, some tuck it in.
  if (indexExt && middleExt && !ringExt && !pinkyExt) {
    return 'TWO_FINGERS';
  }

  // 2. CLOSED (Fist)
  // Criteria: 0 or 1 finger extended (sometimes thumb sticks out in a fist)
  if (extendedCount <= 1) {
    return 'CLOSED';
  }
  
  // Specific check for "Index Pointing" which might be confused with Open or V
  // If only index is open, treat as Closed/Fist for the purpose of this app 
  // (or you could map it to 'TWO_FINGERS' if you want "1 finger" to act like "2")
  if (indexExt && !middleExt && !ringExt && !pinkyExt) {
     return 'CLOSED'; // Or 'IDLE' depending on preference
  }

  // 3. OPEN (Palm)
  // Criteria: 3 or more fingers extended
  if (extendedCount >= 3) {
    return 'OPEN';
  }

  return 'IDLE';
};

export const getLandmarker = () => handLandmarker;