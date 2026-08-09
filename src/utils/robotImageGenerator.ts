// Robot Base Image & Depth Map Renderer

export function renderRobotBaseImage(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 900;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // 1. Background - Clean White / Off-white Sci-Fi Studio
  const bgGrad = ctx.createRadialGradient(600, 450, 100, 600, 450, 700);
  bgGrad.addColorStop(0, '#f8fafc');
  bgGrad.addColorStop(0.6, '#e2e8f0');
  bgGrad.addColorStop(1, '#cbd5e1');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1200, 900);

  // Subtle geometric background lines
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.15)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 1200; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 900);
    ctx.stroke();
  }
  for (let y = 0; y < 900; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1200, y);
    ctx.stroke();
  }

  // 2. Robot Body - Dark Shoulder Armor & Neck Cowl/Scarf
  const cx = 600;
  const cy = 480;

  // Shoulders
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(cx - 450, 900);
  ctx.lineTo(cx - 380, 620);
  ctx.quadraticCurveTo(cx - 280, 560, cx - 180, 590);
  ctx.lineTo(cx + 180, 590);
  ctx.quadraticCurveTo(cx + 280, 560, cx + 380, 620);
  ctx.lineTo(cx + 450, 900);
  ctx.closePath();
  ctx.fill();

  // Dark Cowl Scarf Folds (Voluminous black leather neck wrap)
  const cowlGrad = ctx.createLinearGradient(cx, 480, cx, 750);
  cowlGrad.addColorStop(0, '#1e293b');
  cowlGrad.addColorStop(0.5, '#0f172a');
  cowlGrad.addColorStop(1, '#020617');

  ctx.fillStyle = cowlGrad;
  // Fold 1 (Outer wrap)
  ctx.beginPath();
  ctx.ellipse(cx, 630, 260, 110, 0, 0, Math.PI * 2);
  ctx.fill();

  // Fold 2 (Inner neck wrap)
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.ellipse(cx, 580, 210, 85, 0, 0, Math.PI * 2);
  ctx.fill();

  // Fold highlights / texture shadow
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx - 80, 620, 140, 0.2, 2.8);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + 80, 620, 140, 0.3, 2.9);
  ctx.stroke();

  // 3. Robot Head / Helmet (Matte White Cybernetic Mask)
  // Outer Head Silhouette
  ctx.save();

  // Head Base
  const headGrad = ctx.createLinearGradient(cx - 150, 120, cx + 150, 480);
  headGrad.addColorStop(0, '#ffffff');
  headGrad.addColorStop(0.4, '#f1f5f9');
  headGrad.addColorStop(0.8, '#cbd5e1');
  headGrad.addColorStop(1, '#94a3b8');

  ctx.fillStyle = headGrad;
  ctx.beginPath();
  // Dome top
  ctx.moveTo(cx - 130, 260);
  ctx.bezierCurveTo(cx - 140, 120, cx + 140, 120, cx + 130, 260);
  // Cheekbones
  ctx.lineTo(cx + 150, 360);
  // Lower jaw
  ctx.lineTo(cx + 90, 480);
  // Chin
  ctx.lineTo(cx - 90, 480);
  // Left cheek
  ctx.lineTo(cx - 150, 360);
  ctx.closePath();
  ctx.fill();

  // Panel seam lines
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Forehead Center Seam & Vents
  ctx.beginPath();
  ctx.moveTo(cx, 130);
  ctx.lineTo(cx, 280);
  ctx.stroke();

  // Forehead Vents (Horizontal black slits)
  ctx.fillStyle = '#0f172a';
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(cx - 20, 160 + i * 12, 40, 4);
  }

  // Temple Panels (Left & Right top helmet cuts)
  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.moveTo(cx - 125, 180);
  ctx.lineTo(cx - 60, 150);
  ctx.lineTo(cx - 40, 200);
  ctx.lineTo(cx - 110, 230);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx + 125, 180);
  ctx.lineTo(cx + 60, 150);
  ctx.lineTo(cx + 40, 200);
  ctx.lineTo(cx + 110, 230);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dark Inner Face Mask Cavity (Around the eyes & nose piece)
  ctx.fillStyle = '#020617';
  ctx.beginPath();
  // Nose bridge peak
  ctx.moveTo(cx, 300);
  // Right eye cavity
  ctx.lineTo(cx + 115, 330);
  ctx.lineTo(cx + 105, 410);
  ctx.lineTo(cx + 45, 435);
  // Center jaw connector
  ctx.lineTo(cx, 400);
  // Left eye cavity
  ctx.lineTo(cx - 45, 435);
  ctx.lineTo(cx - 105, 410);
  ctx.lineTo(cx - 115, 330);
  ctx.closePath();
  ctx.fill();

  // Jaw Cyber Plates & Cheeks
  ctx.fillStyle = '#e2e8f0';
  // Left Jaw
  ctx.beginPath();
  ctx.moveTo(cx - 40, 430);
  ctx.lineTo(cx - 85, 410);
  ctx.lineTo(cx - 70, 480);
  ctx.lineTo(cx - 25, 480);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Right Jaw
  ctx.beginPath();
  ctx.moveTo(cx + 40, 430);
  ctx.lineTo(cx + 85, 410);
  ctx.lineTo(cx + 70, 480);
  ctx.lineTo(cx + 25, 480);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Center Chin Plate
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(cx - 22, 440);
  ctx.lineTo(cx + 22, 440);
  ctx.lineTo(cx + 18, 485);
  ctx.lineTo(cx - 18, 485);
  ctx.closePath();
  ctx.fill();

  // Ear Pod / Audio Sensor Cylinders
  // Left Ear
  ctx.fillStyle = '#94a3b8';
  ctx.beginPath();
  ctx.ellipse(cx - 145, 320, 16, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Right Ear
  ctx.beginPath();
  ctx.ellipse(cx + 145, 320, 16, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 4. Glowing Red Optic Lenses / Eyes
  drawRobotEyes(ctx, cx, cy, 1.0, '#ef4444');

  ctx.restore();
  return canvas;
}

export function drawRobotEyes(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  intensity = 1.0,
  colorHex = '#ef4444'
) {
  const leftEyeX = cx - 62;
  const leftEyeY = 368;
  const rightEyeX = cx + 62;
  const rightEyeY = 368;

  const eyes = [
    { x: leftEyeX, y: leftEyeY },
    { x: rightEyeX, y: rightEyeY }
  ];

  eyes.forEach(eye => {
    // Outer Glow Ring
    const outerGlow = ctx.createRadialGradient(eye.x, eye.y, 4, eye.x, eye.y, 38 * intensity);
    outerGlow.addColorStop(0, colorHex);
    outerGlow.addColorStop(0.4, 'rgba(239, 68, 68, 0.6)');
    outerGlow.addColorStop(1, 'rgba(239, 68, 68, 0)');

    ctx.fillStyle = outerGlow;
    ctx.beginPath();
    ctx.arc(eye.x, eye.y, 40 * intensity, 0, Math.PI * 2);
    ctx.fill();

    // Dark Lens Ring
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(eye.x, eye.y, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Inner Glowing Core
    const innerCore = ctx.createRadialGradient(eye.x, eye.y, 1, eye.x, eye.y, 14);
    innerCore.addColorStop(0, '#ffffff');
    innerCore.addColorStop(0.3, '#fca5a5');
    innerCore.addColorStop(0.7, colorHex);
    innerCore.addColorStop(1, '#991b1b');

    ctx.fillStyle = innerCore;
    ctx.beginPath();
    ctx.arc(eye.x, eye.y, 13, 0, Math.PI * 2);
    ctx.fill();

    // Optic Center Pupil Dot / Aperture Slit
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(eye.x, eye.y, 4, 0, Math.PI * 2);
    ctx.fill();
  });
}
