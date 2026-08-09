import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { MotionCanvas } from './components/MotionCanvas';
import { MotionControls } from './components/MotionControls';
import { AudioControls } from './components/AudioControls';
import { VideoExporter } from './components/VideoExporter';
import { ImageUploader } from './components/ImageUploader';
import { AnimationSettings, AudioSettings, RobotStats, RecordingSettings, EyePosition } from './types';
import { Activity, Music, Video, Image as ImageIcon, Sparkles } from 'lucide-react';

export default function App() {
  const [customImage, setCustomImage] = useState<HTMLImageElement | null>(null);
  const [customEyes, setCustomEyes] = useState<EyePosition[]>([]);
  const [showUiOverlay, setShowUiOverlay] = useState(true);
  const [activeTab, setActiveTab] = useState<'video' | 'motion' | 'audio' | 'image'>('video');

  const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 });
  const [canvasElement, setCanvasElement] = useState<HTMLCanvasElement | null>(null);

  // Animation Settings State
  const [animationSettings, setAnimationSettings] = useState<AnimationSettings>({
    breathingSpeed: 1.0,
    breathingAmount: 12,
    eyeGlowIntensity: 1.2,
    eyePulseRate: 1.0,
    eyeColor: '#ef4444',
    depthTiltAmount: 10,
    cameraZoomSpeed: 1.0,
    cameraPanAmount: 8,
    particlesCount: 60,
    particleSpeed: 1.0,
    particleType: 'embers',
    lightSweepSpeed: 0.8,
    glitchIntensity: 0.1,
    uiAnimSpeed: 1.0,
  });

  // Audio Settings State
  const [audioSettings, setAudioSettings] = useState<AudioSettings>({
    selectedPreset: 'cyber-drone',
    volume: 0.7,
    sfxVolume: 0.5,
    subBassBoost: true,
    isPlaying: false,
  });

  // Robot Stats State
  const [robotStats, setRobotStats] = useState<RobotStats>({
    name: 'FIGHTER',
    className: 'FIGHTER',
    robotId: 'Robot 0440.01',
    level: 51,
    attack: 260,
    defence: 80,
    accuracy: 150,
    dextrety: 220,
  });

  // Video Recording Settings State
  const [recordingSettings, setRecordingSettings] = useState<RecordingSettings>({
    duration: 10,
    fps: 60,
    resolution: '1080p',
    bitrate: 8,
  });

  // Mouse Tracking for 3D Parallax
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({
        x: e.clientX / window.innerWidth,
        y: e.clientY / window.innerHeight,
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const handleImageSelected = (img: HTMLImageElement | null, eyes?: EyePosition[]) => {
    setCustomImage(img);
    if (eyes) {
      setCustomEyes(eyes);
    } else {
      setCustomEyes([]);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-red-500 selection:text-white">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN: LIVE ANIMATION CANVAS (7 Cols on desktop) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden shadow-2xl border border-slate-800 bg-slate-900 group">
            <MotionCanvas
              customImage={customImage}
              settings={animationSettings}
              stats={robotStats}
              eyes={customEyes}
              showUiOverlay={showUiOverlay}
              onCanvasReady={setCanvasElement}
              mousePos={mousePos}
            />

            {/* Quick Canvas Badge Indicator */}
            <div className="absolute top-4 left-4 z-10 flex items-center gap-2 px-3 py-1.5 bg-slate-950/80 backdrop-blur-md border border-slate-800 rounded-xl text-xs font-semibold text-slate-200">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
              <span>Canvas 60FPS Live Motion</span>
            </div>
          </div>

          {/* Quick Control Bar under Canvas */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <button
              onClick={() => setActiveTab('video')}
              className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                activeTab === 'video'
                  ? 'bg-red-600 text-white border-red-500 shadow-lg shadow-red-950/50'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Video className="w-4 h-4" />
              Tạo Video
            </button>

            <button
              onClick={() => setActiveTab('motion')}
              className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                activeTab === 'motion'
                  ? 'bg-red-600 text-white border-red-500 shadow-lg shadow-red-950/50'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Activity className="w-4 h-4" />
              Chuyển Động
            </button>

            <button
              onClick={() => setActiveTab('audio')}
              className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                activeTab === 'audio'
                  ? 'bg-red-600 text-white border-red-500 shadow-lg shadow-red-950/50'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Music className="w-4 h-4" />
              Âm Nhạc Sci-Fi
            </button>

            <button
              onClick={() => setActiveTab('image')}
              className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                activeTab === 'image'
                  ? 'bg-red-600 text-white border-red-500 shadow-lg shadow-red-950/50'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              Tải Ảnh Khác
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: STUDIO CONTROL CENTER (5 Cols on desktop) */}
        <div className="lg:col-span-5 flex flex-col space-y-6">
          {activeTab === 'video' && (
            <VideoExporter
              canvasElement={canvasElement}
              settings={recordingSettings}
              onSettingsChange={setRecordingSettings}
            />
          )}

          {activeTab === 'motion' && (
            <MotionControls
              settings={animationSettings}
              onSettingsChange={setAnimationSettings}
              stats={robotStats}
              onStatsChange={setRobotStats}
              showUiOverlay={showUiOverlay}
              onToggleUiOverlay={setShowUiOverlay}
            />
          )}

          {activeTab === 'audio' && (
            <AudioControls
              settings={audioSettings}
              onSettingsChange={setAudioSettings}
            />
          )}

          {activeTab === 'image' && (
            <ImageUploader
              onImageSelected={handleImageSelected}
              currentStats={robotStats}
              onStatsChange={setRobotStats}
            />
          )}
        </div>
      </main>
    </div>
  );
}
