import React, { useState } from 'react';
import { AudioSettings } from '../types';
import { globalAudioEngine } from '../utils/audioSynth';
import { Music, Volume2, VolumeX, Upload, Play, Pause, Disc, Zap, Sliders } from 'lucide-react';

interface AudioControlsProps {
  settings: AudioSettings;
  onSettingsChange: (newSettings: AudioSettings) => void;
}

export const AudioControls: React.FC<AudioControlsProps> = ({
  settings,
  onSettingsChange,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);

  const handleTogglePlay = () => {
    if (isPlaying) {
      globalAudioEngine.stop();
      setIsPlaying(false);
      onSettingsChange({ ...settings, isPlaying: false });
    } else {
      globalAudioEngine.startPreset(settings.selectedPreset, settings.volume);
      setIsPlaying(true);
      onSettingsChange({ ...settings, isPlaying: true });
    }
  };

  const handlePresetSelect = (preset: AudioSettings['selectedPreset']) => {
    const updated = { ...settings, selectedPreset: preset };
    onSettingsChange(updated);
    if (isPlaying) {
      globalAudioEngine.startPreset(preset, settings.volume);
    }
    globalAudioEngine.playUiClick();
  };

  const handleVolumeChange = (vol: number) => {
    onSettingsChange({ ...settings, volume: vol });
    globalAudioEngine.setVolume(vol);
  };

  const handleSfxVolumeChange = (vol: number) => {
    onSettingsChange({ ...settings, sfxVolume: vol });
    globalAudioEngine.setSfxVolume(vol);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      const updated = {
        ...settings,
        selectedPreset: 'custom' as const,
        customAudioUrl: url,
        customAudioName: file.name,
      };
      onSettingsChange(updated);
      globalAudioEngine.playCustomAudio(url);
      setIsPlaying(true);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-cyan-500/10 border border-cyan-500/20 rounded-xl text-cyan-400">
            <Music className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              Âm Nhạc Nền Sci-Fi
              <span className="px-2 py-0.5 text-xs bg-cyan-500/20 text-cyan-300 font-semibold rounded-full border border-cyan-500/30">
                Synth Engine
              </span>
            </h3>
            <p className="text-xs text-slate-400">Chọn nhạc nền vũ trụ hoặc tải nhạc MP3 cá nhân lên</p>
          </div>
        </div>

        {/* Master Play / Pause Button */}
        <button
          onClick={handleTogglePlay}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 shadow-lg transition-all ${
            isPlaying
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30'
              : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-cyan-950/50'
          }`}
        >
          {isPlaying ? (
            <>
              <Pause className="w-4 h-4 fill-current" />
              TẠM DỪNG
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current" />
              BẬT NHẠC
            </>
          )}
        </button>
      </div>

      {/* Preset Tracks Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        {[
          { id: 'cyber-drone', name: 'Cybernetic Drone', desc: 'Drone trầm tối & Arp 8-bit', icon: Disc },
          { id: 'mecha-odyssey', name: 'Mecha Odyssey', desc: 'Nhịp bass dồn dập chiến đấu', icon: Zap },
          { id: 'ambient-hangar', name: 'Ambient Hangar', desc: 'Không gian vũ trụ yên tĩnh', icon: Sliders },
          { id: 'deep-synth', name: 'Deep Sub Synth', desc: 'Sub-bass thả cực sâu', icon: Music },
        ].map((track) => {
          const Icon = track.icon;
          const isSelected = settings.selectedPreset === track.id;
          return (
            <button
              key={track.id}
              onClick={() => handlePresetSelect(track.id as AudioSettings['selectedPreset'])}
              className={`p-3 rounded-xl border text-left transition-all relative overflow-hidden group ${
                isSelected
                  ? 'bg-cyan-950/50 border-cyan-500/60 shadow-md shadow-cyan-950/40'
                  : 'bg-slate-950/70 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon className={`w-4 h-4 ${isSelected ? 'text-cyan-400' : 'text-slate-500'}`} />
                <div>
                  <div className={`text-xs font-bold ${isSelected ? 'text-cyan-200' : 'text-slate-300'}`}>
                    {track.name}
                  </div>
                  <div className="text-[10px] text-slate-500">{track.desc}</div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Custom MP3 Upload */}
      <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 overflow-hidden">
          <Upload className="w-5 h-5 text-slate-400 shrink-0" />
          <div className="truncate">
            <div className="text-xs font-semibold text-slate-200">
              {settings.customAudioName || 'Tải File Nhạc Cá Nhân (MP3 / WAV)'}
            </div>
            <div className="text-[10px] text-slate-500">Kích thước tối đa 50MB</div>
          </div>
        </div>

        <label className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg cursor-pointer transition-colors shrink-0">
          Chọn File
          <input type="file" accept="audio/*" onChange={handleFileUpload} className="hidden" />
        </label>
      </div>

      {/* Volume Controls */}
      <div className="space-y-4 bg-slate-950/50 p-4 rounded-xl border border-slate-800">
        {/* Music Volume */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-medium">
            <span className="text-slate-300 flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
              Âm Lượng Nhạc Nền
            </span>
            <span className="text-slate-400 font-mono">{Math.round(settings.volume * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={settings.volume}
            onChange={(e) => handleVolumeChange(Number(e.target.value))}
            className="w-full accent-cyan-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
          />
        </div>

        {/* SFX Volume */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-medium">
            <span className="text-slate-300 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              Hiệu Ứng Âm Thanh (SFX Robot)
            </span>
            <span className="text-slate-400 font-mono">{Math.round(settings.sfxVolume * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={settings.sfxVolume}
            onChange={(e) => handleSfxVolumeChange(Number(e.target.value))}
            className="w-full accent-amber-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
};
