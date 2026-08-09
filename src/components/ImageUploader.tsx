import React, { useState } from 'react';
import { EyePosition, RobotStats } from '../types';
import { Upload, Image as ImageIcon, Eye, Target, Check, RotateCcw } from 'lucide-react';
import { globalAudioEngine } from '../utils/audioSynth';

interface ImageUploaderProps {
  onImageSelected: (img: HTMLImageElement | null, customEyes?: EyePosition[]) => void;
  currentStats: RobotStats;
  onStatsChange: (stats: RobotStats) => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  onImageSelected,
  currentStats,
  onStatsChange,
}) => {
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [placedEyes, setPlacedEyes] = useState<{ x: number; y: number }[]>([]);
  const [isMarkingEyes, setIsMarkingEyes] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setImagePreviewUrl(url);
      setPlacedEyes([]);
      setIsMarkingEyes(true);

      const img = new Image();
      img.onload = () => {
        onImageSelected(img);
      };
      img.src = url;

      globalAudioEngine.playEyeChargeSound();
    }
  };

  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isMarkingEyes || placedEyes.length >= 2) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;

    const newEyes = [...placedEyes, { x: xPct, y: yPct }];
    setPlacedEyes(newEyes);

    globalAudioEngine.playUiClick();

    if (newEyes.length === 2) {
      // Done setting both eyes!
      const eyePositions: EyePosition[] = newEyes.map((p) => ({
        x: p.x,
        y: p.y,
        size: 16,
        color: '#ef4444',
      }));

      // Reload image with eye positions
      const img = new Image();
      img.onload = () => {
        onImageSelected(img, eyePositions);
      };
      if (imagePreviewUrl) img.src = imagePreviewUrl;
      setIsMarkingEyes(false);
    }
  };

  const resetToDefault = () => {
    setImagePreviewUrl(null);
    setPlacedEyes([]);
    setIsMarkingEyes(false);
    onImageSelected(null);
    globalAudioEngine.playServoSound();
  };

  const robotPresets = [
    {
      name: 'FIGHTER',
      className: 'FIGHTER',
      robotId: 'Robot 0440.01',
      level: 51,
      attack: 260,
      defence: 80,
      accuracy: 150,
      dextrety: 220,
    },
    {
      name: 'BERSERKER',
      className: 'BERSERKER',
      robotId: 'Robot 2300.10',
      level: 75,
      attack: 310,
      defence: 140,
      accuracy: 110,
      dextrety: 190,
    },
    {
      name: 'DESTROER',
      className: 'DESTROER',
      robotId: 'Robot 1747.12',
      level: 68,
      attack: 280,
      defence: 190,
      accuracy: 130,
      dextrety: 120,
    },
    {
      name: 'WARRIOR',
      className: 'WARRIOR',
      robotId: 'Robot 2347.12',
      level: 62,
      attack: 240,
      defence: 160,
      accuracy: 180,
      dextrety: 210,
    },
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-400">
            <ImageIcon className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-100">Hình Ảnh Robot & Lớp Nhân Vật</h3>
            <p className="text-xs text-slate-400">Tải ảnh Robot khác hoặc chọn các Robot cài sẵn</p>
          </div>
        </div>

        {imagePreviewUrl && (
          <button
            onClick={resetToDefault}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Dùng Ảnh Mặc Định
          </button>
        )}
      </div>

      {/* Preset Robot Class Buttons */}
      <div>
        <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-2">
          Chọn Lớp Robot (Classes)
        </label>
        <div className="grid grid-cols-2 gap-2">
          {robotPresets.map((pr) => {
            const isSelected = currentStats.className === pr.className;
            return (
              <button
                key={pr.className}
                onClick={() => {
                  onStatsChange(pr);
                  globalAudioEngine.playServoSound();
                }}
                className={`p-3 rounded-xl border text-left transition-all ${
                  isSelected
                    ? 'bg-amber-500/20 border-amber-500/60 text-amber-200'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs">{pr.name}</span>
                  <span className="text-[10px] font-mono opacity-70">Lv.{pr.level}</span>
                </div>
                <div className="text-[10px] opacity-60 mt-0.5">{pr.robotId}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Image Upload & Point Marker */}
      <div className="space-y-3">
        <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
          Tải Bức Ảnh Khác Để Tạo Video Chuyển Động
        </label>

        {!imagePreviewUrl ? (
          <label className="border-2 border-dashed border-slate-800 hover:border-amber-500/50 bg-slate-950 hover:bg-slate-950/80 p-6 rounded-2xl flex flex-col items-center justify-center gap-2 cursor-pointer transition-all group">
            <Upload className="w-8 h-8 text-slate-500 group-hover:text-amber-400 transition-colors" />
            <span className="text-xs font-semibold text-slate-300 group-hover:text-slate-100">
              Nhấp hoặc kéo thả bức ảnh Robot / Sci-Fi của bạn vào đây
            </span>
            <span className="text-[10px] text-slate-500">Hỗ trợ JPG, PNG, WEBP (Khuyên dùng ảnh rõ mặt)</span>
            <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
          </label>
        ) : (
          <div className="space-y-3">
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between text-xs">
              <span className="text-slate-300 flex items-center gap-2">
                <Target className="w-4 h-4 text-amber-400" />
                {placedEyes.length < 2
                  ? `Nhấp vào vị trí Mắt ${placedEyes.length === 0 ? 'TRÁI' : 'PHẢI'} trên bức ảnh:`
                  : 'Đã hoàn tất đánh dấu 2 vị trí mắt robot!'}
              </span>
              <span className="text-slate-500 font-mono">{placedEyes.length}/2 Mắt</span>
            </div>

            {/* Interactive Image Container for Eye Marking */}
            <div
              onClick={handleImageClick}
              className="relative w-full aspect-video bg-black rounded-xl overflow-hidden border border-slate-800 cursor-crosshair group shadow-inner"
            >
              <img src={imagePreviewUrl} alt="Custom Robot" className="w-full h-full object-contain" />

              {/* Render placed eye markers */}
              {placedEyes.map((pt, idx) => (
                <div
                  key={idx}
                  className="absolute w-6 h-6 -translate-x-1/2 -translate-y-1/2 border-2 border-red-500 bg-red-500/30 rounded-full flex items-center justify-center shadow-lg shadow-red-500/50 animate-bounce"
                  style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                >
                  <Eye className="w-3.5 h-3.5 text-white" />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
