export interface EyePosition {
  x: number; // Percentage 0-100
  y: number; // Percentage 0-100
  size: number;
  color: string;
}

export interface AnimationSettings {
  breathingSpeed: number; // 0.1 to 2.0
  breathingAmount: number; // 0 to 30px
  eyeGlowIntensity: number; // 0 to 2
  eyePulseRate: number; // 0.2 to 3.0
  eyeColor: string; // hex
  depthTiltAmount: number; // 0 to 20
  cameraZoomSpeed: number; // 0 to 2
  cameraPanAmount: number; // 0 to 20
  particlesCount: number; // 0 to 150
  particleSpeed: number; // 0.1 to 2
  particleType: 'embers' | 'sparks' | 'cyber' | 'fog';
  lightSweepSpeed: number; // 0 to 2
  glitchIntensity: number; // 0 to 1
  uiAnimSpeed: number; // 0.5 to 2
}

export interface AudioSettings {
  selectedPreset: 'cyber-drone' | 'mecha-odyssey' | 'ambient-hangar' | 'deep-synth' | 'custom';
  volume: number; // 0 to 1
  sfxVolume: number; // 0 to 1
  subBassBoost: boolean;
  isPlaying: boolean;
  customAudioUrl?: string;
  customAudioName?: string;
}

export interface RobotStats {
  name: string;
  className: string;
  level: number;
  robotId: string;
  attack: number;
  defence: number;
  accuracy: number;
  dextrety: number;
}

export interface RecordingSettings {
  duration: number; // in seconds (e.g. 5, 10, 15)
  fps: number; // 30 or 60
  resolution: '720p' | '1080p';
  bitrate: number; // Mbps
}

export interface PresetRobot {
  id: string;
  name: string;
  classTag: string;
  robotId: string;
  level: number;
  stats: {
    attack: number;
    defence: number;
    accuracy: number;
    dextrety: number;
  };
  eyes: EyePosition[];
  eyeColor: string;
  musicPreset: AudioSettings['selectedPreset'];
}
