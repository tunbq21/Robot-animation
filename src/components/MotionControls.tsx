import React from 'react';
import { AnimationSettings, RobotStats } from '../types';
import { Activity, Eye, Sparkles, Sliders, Layers, RefreshCw } from 'lucide-react';
import { globalAudioEngine } from '../utils/audioSynth';

interface MotionControlsProps {
  settings: AnimationSettings;
  onSettingsChange: (newSettings: AnimationSettings) => void;
  stats: RobotStats;
  onStatsChange: (newStats: RobotStats) => void;
  showUiOverlay: boolean;
  onToggleUiOverlay: (show: boolean) => void;
}

export const MotionControls: React.FC<MotionControlsProps> = ({
  settings,
  onSettingsChange,
  stats,
  onStatsChange,
  showUiOverlay,
  onToggleUiOverlay,
}) => {
  const updateSetting = <K extends keyof AnimationSettings>(key: K, value: AnimationSettings[K]) => {
    onSettingsChange({ ...settings, [key]: value });
  };

  const eyeColorPresets = [
    { name: 'Đỏ Laser', hex: '#ef4444' },
    { name: 'Xanh Cyber', hex: '#06b6d4' },
    { name: 'Vàng Kim', hex: '#f59e0b' },
    { name: 'Xanh Lục', hex: '#10b981' },
    { name: 'Tím Hologram', hex: '#a855f7' },
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-100">Điều Chỉnh Chuyển Động Chân Thực</h3>
            <p className="text-xs text-slate-400">Tùy biến nhịp thở, ánh mắt glow, hiệu ứng 3D và camera</p>
          </div>
        </div>

        <button
          onClick={() => {
            onSettingsChange({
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
            globalAudioEngine.playUiClick();
          }}
          className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
          title="Reset cài đặt"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>

      <div className="space-y-5">
        {/* SECTION 1: Breathing & Motion */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <Activity className="w-4 h-4 text-red-400" />
            Nhịp Thở & Chuyển Động Idle
          </h4>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Tốc Độ Thở</span>
                <span className="text-slate-300 font-mono">{settings.breathingSpeed.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min={0.1}
                max={2.5}
                step={0.1}
                value={settings.breathingSpeed}
                onChange={(e) => updateSetting('breathingSpeed', Number(e.target.value))}
                className="w-full accent-red-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Biên Độ Thở</span>
                <span className="text-slate-300 font-mono">{settings.breathingAmount}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={30}
                step={1}
                value={settings.breathingAmount}
                onChange={(e) => updateSetting('breathingAmount', Number(e.target.value))}
                className="w-full accent-red-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* SECTION 2: Eye Glow FX */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <Eye className="w-4 h-4 text-red-400" />
            Đèn Mắt Robot & Quang Phổ (Eye Glow)
          </h4>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Độ Phát Sáng Mắt</span>
                <span className="text-slate-300 font-mono">{(settings.eyeGlowIntensity * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={2}
                step={0.1}
                value={settings.eyeGlowIntensity}
                onChange={(e) => updateSetting('eyeGlowIntensity', Number(e.target.value))}
                className="w-full accent-red-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Tần Số Chớp Mắt</span>
                <span className="text-slate-300 font-mono">{settings.eyePulseRate.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min={0.2}
                max={3.0}
                step={0.1}
                value={settings.eyePulseRate}
                onChange={(e) => updateSetting('eyePulseRate', Number(e.target.value))}
                className="w-full accent-red-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
              />
            </div>
          </div>

          {/* Eye Color Swatches */}
          <div>
            <label className="text-[11px] text-slate-400 block mb-1.5">Màu Sắc Ánh Mắt Laser</label>
            <div className="flex gap-2">
              {eyeColorPresets.map((preset) => (
                <button
                  key={preset.hex}
                  onClick={() => {
                    updateSetting('eyeColor', preset.hex);
                    globalAudioEngine.playEyeChargeSound();
                  }}
                  className={`w-7 h-7 rounded-full border-2 transition-transform ${
                    settings.eyeColor === preset.hex
                      ? 'border-white scale-110 shadow-lg'
                      : 'border-transparent opacity-80 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: preset.hex }}
                  title={preset.name}
                />
              ))}
            </div>
          </div>
        </div>

        {/* SECTION 3: 3D Depth & Camera */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <Layers className="w-4 h-4 text-amber-400" />
            Góc Nhìn 3D Parallax & Camera Dynamic
          </h4>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Độ Nghiêng 3D Mouse</span>
                <span className="text-slate-300 font-mono">{settings.depthTiltAmount}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={25}
                step={1}
                value={settings.depthTiltAmount}
                onChange={(e) => updateSetting('depthTiltAmount', Number(e.target.value))}
                className="w-full accent-amber-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Biên Độ Quét Camera</span>
                <span className="text-slate-300 font-mono">{settings.cameraPanAmount}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={20}
                step={1}
                value={settings.cameraPanAmount}
                onChange={(e) => updateSetting('cameraPanAmount', Number(e.target.value))}
                className="w-full accent-amber-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* SECTION 4: Particles & Atmospheric Light */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            Hạt Khí Quyện (Particles) & Quét Ánh Sáng
          </h4>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Loại Hạt Khí Quyện</label>
              <select
                value={settings.particleType}
                onChange={(e) => updateSetting('particleType', e.target.value as any)}
                className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-cyan-500"
              >
                <option value="embers">Tàn Lửa Đỏ (Embers)</option>
                <option value="sparks">Tia Lửa Điện (Sparks)</option>
                <option value="cyber">Bụi Cyber Blue</option>
              </select>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Tốc Độ Quét Kim Loại</span>
                <span className="text-slate-300 font-mono">{settings.lightSweepSpeed.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min={0}
                max={2}
                step={0.1}
                value={settings.lightSweepSpeed}
                onChange={(e) => updateSetting('lightSweepSpeed', Number(e.target.value))}
                className="w-full accent-cyan-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* SECTION 5: HUD Game UI Overlay Toggle */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-slate-200">Hiển Thị Giao Diện Game (Game HUD UI)</div>
            <div className="text-[10px] text-slate-500">Thêm chỉ số Level 51, Cấp S, Attack, Defence, Skill badges</div>
          </div>

          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={showUiOverlay}
              onChange={(e) => {
                onToggleUiOverlay(e.target.checked);
                globalAudioEngine.playUiClick();
              }}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
          </label>
        </div>
      </div>
    </div>
  );
};
