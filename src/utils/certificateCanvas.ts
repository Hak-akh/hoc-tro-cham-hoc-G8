import { CertificateRecord } from '../types';
import { CAPYBARA_ASSETS } from '../data/assets';

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let currY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' ';
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, currY);
      line = words[i] + ' ';
      currY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line.trim()) {
    ctx.fillText(line.trim(), x, currY);
    currY += lineHeight;
  }
  return currY;
}

export async function downloadCertificatePng(cert: CertificateRecord): Promise<void> {
  const width = 1600;
  const height = 1130;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Paper cream background
  ctx.fillStyle = '#fdfcf8';
  ctx.fillRect(0, 0, width, height);

  // Vivid rainbow outer frame
  const rainbowGrad = ctx.createLinearGradient(0, 0, width, height);
  rainbowGrad.addColorStop(0, '#ff3b5c');
  rainbowGrad.addColorStop(0.2, '#ff7c00');
  rainbowGrad.addColorStop(0.4, '#ffd000');
  rainbowGrad.addColorStop(0.6, '#00c896');
  rainbowGrad.addColorStop(0.8, '#00a3ff');
  rainbowGrad.addColorStop(1, '#8b5cf6');

  ctx.lineWidth = 22;
  ctx.strokeStyle = rainbowGrad;
  ctx.strokeRect(28, 28, width - 56, height - 56);

  // Inner deep teal academic border
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#0a6962';
  ctx.strokeRect(58, 58, width - 116, height - 116);

  // Decorative corner accents
  const corners = [
    [76, 76],
    [width - 76, 76],
    [76, height - 76],
    [width - 76, height - 76],
  ];
  ctx.fillStyle = '#ff7c00';
  corners.forEach(([cx, cy]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
  });

  // Top Header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0a6962';
  ctx.font = '700 28px Quicksand, sans-serif';
  ctx.fillText('CHƯƠNG TRÌNH ÔN TẬP KIỂM TRA CUỐI HỌC KÌ I · LỚP 8', width / 2, 136);

  ctx.fillStyle = '#ff7c00';
  ctx.font = '700 66px Quicksand, sans-serif';
  ctx.fillText('GIẤY CHỨNG NHẬN THÀNH TÍCH', width / 2, 224);

  // Divider line
  ctx.strokeStyle = rainbowGrad;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 260, 256);
  ctx.lineTo(width / 2 + 260, 256);
  ctx.stroke();

  // Trân trọng khen ngợi
  ctx.fillStyle = '#475569';
  ctx.font = '600 30px Quicksand, sans-serif';
  ctx.fillText('Trân trọng khen ngợi và chúc mừng học sinh:', width / 2, 326);

  // Student Name
  ctx.fillStyle = '#0a6962';
  ctx.font = '700 72px Quicksand, sans-serif';
  ctx.fillText(cert.studentName, width / 2, 422);

  // Achievement details
  ctx.fillStyle = '#334155';
  ctx.font = '600 32px Quicksand, sans-serif';
  ctx.fillText(
    `Đã hoàn thành xuất sắc bài ôn tập môn ${cert.subjectName}`,
    width / 2,
    494
  );

  // Score Box
  ctx.fillStyle = '#f0fdfa';
  ctx.strokeStyle = '#0a6962';
  ctx.lineWidth = 3;
  const boxW = 760;
  const boxH = 112;
  const boxX = (width - boxW) / 2;
  const boxY = 532;
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 24);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0a6962';
  ctx.font = '700 38px Quicksand, sans-serif';
  ctx.fillText(
    `Kết quả: ${cert.score}/${cert.total} câu (${cert.percentage}%)  ·  Xếp loại: ${cert.rankLabel}`,
    width / 2,
    boxY + 69
  );

  // Praise message
  ctx.fillStyle = '#334155';
  ctx.font = '600 28px Quicksand, sans-serif';
  wrapCanvasText(ctx, `"${cert.praiseMessage}"`, width / 2, 712, 1140, 44);

  // Try to draw Học trò chăm học graduate badge on the bottom-left
  await new Promise<void>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const size = 210;
      const ix = 160;
      const iy = 815;
      ctx.save();
      ctx.beginPath();
      ctx.arc(ix + size / 2, iy + size / 2, size / 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(img, ix, iy, size, size);
      ctx.restore();

      ctx.strokeStyle = '#ff7c00';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(ix + size / 2, iy + size / 2, size / 2, 0, Math.PI * 2);
      ctx.stroke();
      resolve();
    };
    img.onerror = () => resolve();
    img.src = CAPYBARA_ASSETS.graduate;
  });

  // Footer signature area (bottom-right)
  ctx.textAlign = 'center';
  ctx.fillStyle = '#64748b';
  ctx.font = '600 24px Quicksand, sans-serif';
  ctx.fillText(`Ngày hoàn thành: ${cert.dateStr}`, width - 350, 880);

  ctx.fillStyle = '#0a6962';
  const copyrightText = 'Bản quyền: Đề Thám School - From teachers with love';
  let copyrightSize = 32;
  ctx.font = `700 ${copyrightSize}px Quicksand, sans-serif`;
  while (ctx.measureText(copyrightText).width > 620 && copyrightSize > 18) {
    copyrightSize -= 1;
    ctx.font = `700 ${copyrightSize}px Quicksand, sans-serif`;
  }
  ctx.fillText(copyrightText, width - 350, 940);

  ctx.fillStyle = '#ff7c00';
  ctx.font = '600 22px Quicksand, sans-serif';
  ctx.fillText('Học trò chăm học · Kết nối tri thức', width - 350, 984);

  // Trigger download cleanly
  const link = document.createElement('a');
  const safeName = cert.studentName.replace(/\s+/g, '_').replace(/[^\w\u00C0-\u1EF9_-]/g, '');
  link.download = `Chung_Nhan_${cert.subjectId}_${safeName || 'HocSinh'}.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
