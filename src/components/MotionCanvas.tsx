import React, { useEffect, useRef } from 'react';
import { AnimationSettings, EyePosition, RobotStats } from '../types';
import { drawRobotEyes, renderRobotBaseImage } from '../utils/robotImageGenerator';

interface MotionCanvasProps {
  customImage: HTMLImageElement | null;
  settings: AnimationSettings;
  stats: RobotStats;
  eyes: EyePosition[];
  showUiOverlay: boolean;
  onCanvasReady?: (canvas: HTMLCanvasElement) => void;
  mousePos: { x: number; y: number };
}

interface Particle {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  opacity: number;
  maxLife: number;
  life: number;
  color: string;
}

export const MotionCanvas: React.FC<MotionCanvasProps> = ({
  customImage,
  settings,
  stats,
  eyes,
  showUiOverlay,
  onCanvasReady,
  mousePos,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const baseImageCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);

  // Initialize generated base image canvas if no custom image
  useEffect(() => {
    baseImageCanvasRef.current = renderRobotBaseImage();
  }, []);

  // Pass canvas ref back up for video recorder
  useEffect(() => {
    if (canvasRef.current && onCanvasReady) {
      onCanvasReady(canvasRef.current);
    }
  }, [onCanvasReady]);

  // Main Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animFrameId: number;
    let time = 0;

    // Initialize particle system
    const initParticles = () => {
      const pts: Particle[] = [];
      const count = settings.particlesCount;
      for (let i = 0; i < count; i++) {
        pts.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: Math.random() * 3.5 + 1,
          speedX: (Math.random() - 0.5) * 0.8 * settings.particleSpeed,
          speedY: -(Math.random() * 1.5 + 0.5) * settings.particleSpeed,
          opacity: Math.random() * 0.8 + 0.2,
          maxLife: 100 + Math.random() * 200,
          life: Math.random() * 200,
          color: settings.particleType === 'sparks' ? '#f59e0b' : settings.particleType === 'cyber' ? '#06b6d4' : '#ef4444',
        });
      }
      particlesRef.current = pts;
    };

    initParticles();

    const render = () => {
      time += 0.016 * settings.breathingSpeed;

      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);

      // --- 1. CAMERA & PARALLAX CALCULATIONS ---
      const mouseParallaxX = (mousePos.x - 0.5) * settings.depthTiltAmount;
      const mouseParallaxY = (mousePos.y - 0.5) * settings.depthTiltAmount;

      const cameraPanX = Math.sin(time * 0.5) * settings.cameraPanAmount + mouseParallaxX;
      const cameraPanY = Math.cos(time * 0.7) * (settings.cameraPanAmount * 0.5) + mouseParallaxY;

      // Slow organic camera zoom breathing
      const cameraZoom = 1 + Math.sin(time * 0.3) * (0.02 * settings.cameraZoomSpeed);

      ctx.save();

      // Apply Camera Transform
      ctx.translate(width / 2 + cameraPanX, height / 2 + cameraPanY);
      ctx.scale(cameraZoom, cameraZoom);
      ctx.translate(-width / 2, -height / 2);

      // --- 2. ROBOT BODY & HEAD BREATHING MOTION ---
      // Vertical breathing sine wave
      const breathOffsetY = Math.sin(time * 1.5) * settings.breathingAmount;
      const breathScaleY = 1 + Math.sin(time * 1.5) * 0.008;

      ctx.save();
      // Anchor transform at neck base (center bottom)
      ctx.translate(width / 2, height * 0.6);
      ctx.scale(1, breathScaleY);
      ctx.translate(0, breathOffsetY);
      ctx.translate(-width / 2, -height * 0.6);

      // Draw Image (Custom or Rendered Base)
      if (customImage && customImage.complete && customImage.naturalWidth > 0) {
        ctx.drawImage(customImage, 0, 0, width, height);
      } else if (baseImageCanvasRef.current) {
        ctx.drawImage(baseImageCanvasRef.current, 0, 0, width, height);
      }

      ctx.restore(); // end breathing transform

      // --- 3. DYNAMIC EYE GLOW & PULSE ---
      if (settings.eyeGlowIntensity > 0) {
        const pulse = Math.sin(time * 4 * settings.eyePulseRate) * 0.25 + 0.85;
        const totalIntensity = settings.eyeGlowIntensity * pulse;

        if (customImage) {
          // Custom uploaded image: Render glowing eyes at user specified positions
          eyes.forEach((eye) => {
            const eyeX = (eye.x / 100) * width + cameraPanX * 0.3;
            const eyeY = (eye.y / 100) * height + breathOffsetY * 0.8 + cameraPanY * 0.3;

            // Outer Radial Glow Aura
            const glowGrad = ctx.createRadialGradient(eyeX, eyeY, 2, eyeX, eyeY, eye.size * 2.5 * totalIntensity);
            glowGrad.addColorStop(0, settings.eyeColor);
            glowGrad.addColorStop(0.5, settings.eyeColor + 'aa');
            glowGrad.addColorStop(1, 'rgba(0,0,0,0)');

            ctx.fillStyle = glowGrad;
            ctx.beginPath();
            ctx.arc(eyeX, eyeY, eye.size * 2.5 * totalIntensity, 0, Math.PI * 2);
            ctx.fill();

            // Core Optic Lens
            const coreGrad = ctx.createRadialGradient(eyeX, eyeY, 0, eyeX, eyeY, eye.size);
            coreGrad.addColorStop(0, '#ffffff');
            coreGrad.addColorStop(0.4, settings.eyeColor);
            coreGrad.addColorStop(1, '#000000');

            ctx.fillStyle = coreGrad;
            ctx.beginPath();
            ctx.arc(eyeX, eyeY, eye.size, 0, Math.PI * 2);
            ctx.fill();
          });
        } else {
          // Base Robot Image: Draw calibrated optic eyes with breathing offset
          ctx.save();
          const eyeCenterX = width / 2;
          const eyeCenterY = height * 0.5 + breathOffsetY * 0.9;

          drawRobotEyes(ctx, eyeCenterX, eyeCenterY - 70, totalIntensity, settings.eyeColor);
          ctx.restore();
        }
      }

      // --- 4. LIGHT SWEEP SHINE ---
      if (settings.lightSweepSpeed > 0) {
        const sweepX = ((time * 150 * settings.lightSweepSpeed) % (width * 2)) - width / 2;
        const shineGrad = ctx.createLinearGradient(sweepX, 0, sweepX + 180, height);
        shineGrad.addColorStop(0, 'rgba(255,255,255,0)');
        shineGrad.addColorStop(0.5, 'rgba(255,255,255,0.12)');
        shineGrad.addColorStop(1, 'rgba(255,255,255,0)');

        ctx.fillStyle = shineGrad;
        ctx.fillRect(0, 0, width, height);
      }

      // --- 5. ATMOSPHERIC PARTICLES ---
      const pts = particlesRef.current;
      pts.forEach((p) => {
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(time + p.life) * 0.3;
        p.life += 1;

        if (p.y < -20 || p.life > p.maxLife) {
          p.y = height + 20;
          p.x = Math.random() * width;
          p.life = 0;
        }

        const currentOpacity = p.opacity * Math.sin((p.life / p.maxLife) * Math.PI);

        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, currentOpacity);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1.0;

      // --- 6. GLITCH EFFECT (Occasional sci-fi hologram jitter) ---
      if (settings.glitchIntensity > 0 && Math.random() < settings.glitchIntensity * 0.08) {
        const glitchY = Math.random() * height;
        const glitchHeight = Math.random() * 20 + 5;
        const glitchSlice = ctx.getImageData(0, glitchY, width, glitchHeight);
        ctx.putImageData(glitchSlice, (Math.random() - 0.5) * 20, glitchY);
      }

      ctx.restore(); // end camera transform

      // --- 7. SCI-FI HUD OVERLAY (OPTIONAL GAME INTERFACE) ---
      if (showUiOverlay) {
        drawGameHudOverlay(ctx, width, height, stats, time, settings.eyeColor);
      }

      animFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animFrameId);
    };
  }, [customImage, settings, stats, eyes, showUiOverlay, mousePos]);

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-slate-950 overflow-hidden rounded-2xl border border-slate-800 shadow-2xl">
      <canvas
        ref={canvasRef}
        width={1200}
        height={900}
        className="w-full h-full object-contain max-h-[80vh] rounded-xl"
      />
    </div>
  );
};

// Helper function to draw responsive Game UI matching user image layout
function drawGameHudOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  stats: RobotStats,
  time: number,
  themeColorHex: string
) {
  ctx.save();

  // Top Left Header: Back Arrow & "Your Robots"
  ctx.fillStyle = '#0f172a';
  ctx.font = '600 28px sans-serif';
  ctx.textAlign = 'left';

  // Back Button Icon
  ctx.beginPath();
  ctx.arc(36, 42, 22, 0, Math.PI * 2);
  ctx.fillStyle = '#1e293b';
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('←', 28, 48);

  ctx.fillStyle = '#0f172a';
  ctx.font = '700 32px sans-serif';
  ctx.fillText('Your Robots', 78, 50);

  // Top Right Stats: Badge 2523 & Wifi
  ctx.fillStyle = 'rgba(15, 23, 42, 0.06)';
  ctx.beginPath();
  ctx.roundRect(width - 240, 24, 130, 38, 19);
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.font = '600 16px monospace';
  ctx.fillText('🛡 2523', width - 215, 48);

  // Left Sidebar: Classes S - A & Robot Cards
  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 18px sans-serif';
  ctx.fillText('CLASSES   S  —  A', 16, 115);

  const classes = [
    { name: 'BERSERKER', id: 'Robot 2300.10', active: stats.className === 'BERSERKER' },
    { name: 'DESTROER', id: 'Robot 1747.12', active: stats.className === 'DESTROER' },
    { name: 'WARRIOR', id: 'Robot 2347.12', active: stats.className === 'WARRIOR' },
    { name: stats.className, id: stats.robotId, active: true },
  ];

  classes.forEach((c, i) => {
    const cardY = 140 + i * 115;
    const isSelected = c.name === stats.className;

    ctx.fillStyle = isSelected ? '#ffffff' : 'rgba(255, 255, 255, 0.7)';
    ctx.strokeStyle = isSelected ? '#0f172a' : 'rgba(203, 213, 225, 0.8)';
    ctx.lineWidth = isSelected ? 3 : 1;

    ctx.beginPath();
    ctx.roundRect(16, cardY, 240, 100, 8);
    ctx.fill();
    ctx.stroke();

    // Mini Robot Icon Box
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(28, cardY + 12, 60, 76);

    ctx.fillStyle = isSelected ? '#0f172a' : '#475569';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(c.name, 100, cardY + 45);

    ctx.fillStyle = '#64748b';
    ctx.font = '14px monospace';
    ctx.fillText(c.id, 100, cardY + 70);
  });

  // Add Robots Button
  ctx.fillStyle = 'rgba(241, 245, 249, 0.8)';
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(16, 620, 240, 90, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('ADD ROBOTS', 32, 672);

  ctx.fillRect(180, 642, 50, 48);
  ctx.fillStyle = '#ffffff';
  ctx.font = '24px sans-serif';
  ctx.fillText('+', 198, 674);

  // Right Sidebar: Fighter Specs & Stats Bars
  const rightX = width - 300;

  // Level Badge "51 LEVEL"
  ctx.fillStyle = '#0f172a';
  ctx.font = '900 68px sans-serif';
  ctx.fillText(`${stats.level}`, rightX - 110, 200);

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(rightX - 110, 210, 105, 30);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('LEVEL', rightX - 88, 231);

  // Fighter Class Label
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText(stats.name, rightX + 20, 165);

  ctx.fillStyle = '#64748b';
  ctx.font = '16px sans-serif';
  ctx.fillText('Class ', rightX + 20, 195);
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('S', rightX + 68, 195);

  // Stats Table with Animated Bars
  const statList = [
    { label: 'ATTACK', value: stats.attack, max: 300 },
    { label: 'DEFENCE', value: stats.defence, max: 200 },
    { label: 'ACCURACY', value: stats.accuracy, max: 200 },
    { label: 'DEXTRETY', value: stats.dextrety, max: 300 },
  ];

  statList.forEach((st, idx) => {
    const sy = 280 + idx * 55;

    ctx.fillStyle = '#475569';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(st.label, rightX + 20, sy);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`${st.value}`, rightX + 260, sy);
    ctx.textAlign = 'left';

    // Stat Progress Bar Line
    const barWidth = 240;
    const progress = (st.value / st.max) * barWidth;

    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(rightX + 20, sy + 10, barWidth, 6);

    ctx.fillStyle = themeColorHex || '#0f172a';
    ctx.fillRect(rightX + 20, sy + 10, progress, 6);
  });

  // Skills Row
  ctx.fillStyle = '#64748b';
  ctx.font = '16px sans-serif';
  ctx.fillText('Skills', rightX + 20, 515);

  for (let s = 0; s < 3; s++) {
    const skillX = rightX + 20 + s * 70;
    ctx.fillStyle = '#475569';
    ctx.fillRect(skillX, 530, 52, 58);

    // Skill Flame / Skull / Energy Icon
    ctx.fillStyle = '#ffffff';
    ctx.font = '22px sans-serif';
    const icons = ['🔥', '💀', '⚡'];
    ctx.fillText(icons[s], skillX + 13, 567);
  }

  // START Button (Bottom Right)
  const btnPulse = Math.sin(time * 3) * 0.05 + 1;
  ctx.save();
  ctx.translate(rightX + 130, 800);
  ctx.scale(btnPulse, btnPulse);

  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-110, -32, 220, 64, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('S T A R T', 0, 8);

  ctx.restore();

  ctx.restore();
}
