import React from 'react';
import { Bot, Sparkles, Video, Music, Shield } from 'lucide-react';

export const Navbar: React.FC = () => {
  return (
    <header className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-600 via-amber-600 to-cyan-600 p-0.5 shadow-lg shadow-red-950/40">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Bot className="w-5 h-5 text-red-400" />
            </div>
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-100 flex items-center gap-2">
              Tạo Video Chuyển Động Robot Sci-Fi
              <span className="px-2 py-0.5 text-[10px] bg-red-500/20 text-red-400 font-bold rounded-full border border-red-500/30">
                PRO 60 FPS
              </span>
            </h1>
            <p className="text-xs text-slate-400 hidden sm:block">
              Hiệu ứng chuyển động chân thực (Thở, Ánh Mắt Laser, Parallax 3D & Âm Nhạc Nền)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs font-semibold text-slate-300">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>AI Motion Engine v2.4</span>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 border border-red-500/20 rounded-xl text-xs font-bold text-red-400">
            <Video className="w-3.5 h-3.5" />
            <span>Xuất WebM / MP4</span>
          </div>
        </div>
      </div>
    </header>
  );
};
