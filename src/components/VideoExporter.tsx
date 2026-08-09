import React, { useState, useRef } from 'react';
import { RecordingSettings } from '../types';
import { globalAudioEngine } from '../utils/audioSynth';
import { Video, Download, Play, RefreshCw, CheckCircle, Sparkles, AlertCircle } from 'lucide-react';

interface VideoExporterProps {
  canvasElement: HTMLCanvasElement | null;
  settings: RecordingSettings;
  onSettingsChange: (newSettings: RecordingSettings) => void;
}

export const VideoExporter: React.FC<VideoExporterProps> = ({
  canvasElement,
  settings,
  onSettingsChange,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startRecordingFlow = () => {
    if (!canvasElement) {
      setErrorMsg("Không tìm thấy canvas để quay video!");
      return;
    }
    setErrorMsg(null);
    setRecordedBlob(null);
    setVideoUrl(null);

    // Play eye charge sound
    globalAudioEngine.playEyeChargeSound();

    // 3 Second Countdown
    let count = 3;
    setCountdown(count);

    const timer = setInterval(() => {
      count -= 1;
      if (count > 0) {
        setCountdown(count);
        globalAudioEngine.playUiClick();
      } else {
        clearInterval(timer);
        setCountdown(null);
        executeRecording();
      }
    }, 1000);
  };

  const executeRecording = () => {
    if (!canvasElement) return;

    try {
      setIsRecording(true);
      setProgress(0);
      chunksRef.current = [];

      // Combine Canvas Video Stream + Audio Stream
      const canvasStream = canvasElement.captureStream(settings.fps);
      const audioStream = globalAudioEngine.getAudioStream();

      const combinedTracks: MediaStreamTrack[] = [
        ...canvasStream.getVideoTracks(),
      ];

      if (audioStream && audioStream.getAudioTracks().length > 0) {
        combinedTracks.push(...audioStream.getAudioTracks());
      }

      const combinedStream = new MediaStream(combinedTracks);

      // Select supported mimeType
      let mimeType = 'video/webm;codecs=vp9,opus';
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = 'video/webm;codecs=vp8,opus';
        if (!MediaRecorder.isTypeSupported(mimeType)) {
          mimeType = 'video/webm';
        }
      }

      const recorder = new MediaRecorder(combinedStream, {
        mimeType,
        videoBitsPerSecond: settings.bitrate * 1000000,
      });

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType });
        setRecordedBlob(blob);
        const url = URL.createObjectURL(blob);
        setVideoUrl(url);
        setIsRecording(false);
        setProgress(100);
      };

      recorder.start(100); // chunk every 100ms

      // Progress Tracker
      const startTime = Date.now();
      const totalMs = settings.duration * 1000;

      const progressInterval = setInterval(() => {
        const elapsed = Date.now() - startTime;
        const currentProgress = Math.min(100, (elapsed / totalMs) * 100);
        setProgress(currentProgress);

        if (elapsed >= totalMs) {
          clearInterval(progressInterval);
          if (recorder.state !== 'inactive') {
            recorder.stop();
          }
        }
      }, 50);

    } catch (err) {
      console.error("Recording error:", err);
      setErrorMsg("Không thể khởi tạo trình ghi video trình duyệt.");
      setIsRecording(false);
    }
  };

  const downloadVideo = () => {
    if (!videoUrl) return;
    const a = document.createElement('a');
    a.href = videoUrl;
    a.download = `Robot_Fighter_Motion_${settings.duration}s.webm`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400">
            <Video className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              Xuất Video Chuyển Động HD
              <span className="px-2 py-0.5 text-xs bg-red-500/20 text-red-400 font-semibold rounded-full border border-red-500/30">
                AI Motion
              </span>
            </h3>
            <p className="text-xs text-slate-400">Ghi lại canvas 60fps kèm âm nhạc nền để tải về dạng video MP4/WebM</p>
          </div>
        </div>
      </div>

      {/* Settings Grid */}
      <div className="grid grid-cols-3 gap-3">
        {/* Duration */}
        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
          <label className="text-xs text-slate-400 font-medium block mb-1">Thời Lượng Video</label>
          <select
            value={settings.duration}
            onChange={(e) => onSettingsChange({ ...settings, duration: Number(e.target.value) })}
            className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-sm rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-red-500"
            disabled={isRecording}
          >
            <option value={5}>5 Giây (Ngắn / GIF)</option>
            <option value={10}>10 Giây (Chuẩn)</option>
            <option value={15}>15 Giây (Story / Reel)</option>
          </select>
        </div>

        {/* FPS */}
        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
          <label className="text-xs text-slate-400 font-medium block mb-1">Tốc Độ Khung Hình (FPS)</label>
          <select
            value={settings.fps}
            onChange={(e) => onSettingsChange({ ...settings, fps: Number(e.target.value) })}
            className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-sm rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-red-500"
            disabled={isRecording}
          >
            <option value={30}>30 FPS (Tiêu Chuẩn)</option>
            <option value={60}>60 FPS (Mượt Mà High-End)</option>
          </select>
        </div>

        {/* Resolution */}
        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
          <label className="text-xs text-slate-400 font-medium block mb-1">Chất Lượng Export</label>
          <select
            value={settings.resolution}
            onChange={(e) => onSettingsChange({ ...settings, resolution: e.target.value as '720p' | '1080p' })}
            className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-sm rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-red-500"
            disabled={isRecording}
          >
            <option value="1080p">1080p Full HD (8 Mbps)</option>
            <option value="720p">720p HD (4 Mbps)</option>
          </select>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {errorMsg}
        </div>
      )}

      {/* Recording Button / Countdown / Progress Bar */}
      {countdown !== null ? (
        <div className="bg-red-950/40 border border-red-500/40 p-6 rounded-2xl text-center space-y-2 animate-pulse">
          <p className="text-xs text-red-300 font-semibold tracking-wider uppercase">Đang Chuẩn Bị Video Engine</p>
          <div className="text-5xl font-black text-red-500 font-mono">{countdown}</div>
        </div>
      ) : isRecording ? (
        <div className="bg-slate-950 border border-red-500/30 p-5 rounded-2xl space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-red-400 font-semibold flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-red-500 rounded-full animate-ping" />
              Đang Tạo Video Chuyển Động...
            </span>
            <span className="text-slate-400 font-mono">{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden border border-slate-800">
            <div
              className="bg-gradient-to-r from-red-600 to-amber-500 h-full transition-all duration-100 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      ) : (
        <button
          onClick={startRecordingFlow}
          className="w-full py-3.5 px-6 bg-gradient-to-r from-red-600 via-red-500 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-bold rounded-xl shadow-lg shadow-red-900/30 hover:shadow-red-900/50 transition-all flex items-center justify-center gap-3 group active:scale-[0.99]"
        >
          <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />
          <span>TẠO VIDEO CHUYỂN ĐỘNG & ÂM NHẠC</span>
        </button>
      )}

      {/* Video Preview & Download Section */}
      {videoUrl && (
        <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-emerald-400 flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              Video Hoàn Tất! Xem Trước bên dưới:
            </span>
            <button
              onClick={downloadVideo}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl flex items-center gap-2 shadow-lg shadow-emerald-950/40 transition-all"
            >
              <Download className="w-4 h-4" />
              Tải Video Về Máy
            </button>
          </div>

          <div className="aspect-video bg-black rounded-xl overflow-hidden border border-slate-800 shadow-inner">
            <video
              src={videoUrl}
              controls
              autoPlay
              loop
              className="w-full h-full object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};
