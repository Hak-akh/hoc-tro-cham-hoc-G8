import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Music, Volume2, VolumeX, BookOpen, Award } from 'lucide-react';
import { CapybaraAvatar } from './CapybaraAvatar';
import { soundManager } from '../utils/sound';

interface WelcomeScreenProps {
  initialName: string;
  onStart: (name: string) => void;
  musicOn: boolean;
  sfxOn: boolean;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  initialName,
  onStart,
  musicOn,
  sfxOn,
  onToggleMusic,
  onToggleSfx,
}) => {
  const [name, setName] = useState(initialName);
  const canStart = name.trim().length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canStart) return;
    soundManager.playCorrect();
    onStart(name.trim());
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Vivid Rainbow Top Ribbon */}
      <div className="h-1.5 w-full rainbow-vivid" aria-hidden="true" />

      {/* Minimal Header */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-6 px-4 py-4 sm:px-6">
        <span className="text-lg font-bold tracking-tight text-[#0a6962] whitespace-nowrap shrink-0">
          Ôn tập HK1 lớp 8
        </span>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleMusic}
            className={`btn-bouncy inline-flex items-center gap-1.5 rounded-2xl border px-3.5 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 ${
              musicOn
                ? 'border-[#0a6962] bg-[#0a6962] text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:border-[#0a6962]/40'
            }`}
            aria-pressed={musicOn}
          >
            <Music className="h-4 w-4" />
            <span>{musicOn ? 'Nhạc Chill: Bật' : 'Nhạc Chill'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleSfx}
            className="btn-bouncy inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 hover:border-[#0a6962]/40 shrink-0"
            aria-label={sfxOn ? 'Tắt hiệu ứng âm thanh' : 'Bật hiệu ứng âm thanh'}
            title={sfxOn ? 'Tắt hiệu ứng âm thanh' : 'Bật hiệu ứng âm thanh'}
          >
            {sfxOn ? <Volume2 className="h-4 w-4 text-[#0a6962]" /> : <VolumeX className="h-4 w-4 text-slate-400" />}
          </button>
        </div>
      </header>

      {/* Main Split Hero */}
      <main className="mx-auto flex flex-1 w-full max-w-6xl items-center px-4 py-6 sm:px-6 lg:py-10">
        <div className="grid w-full grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          {/* Left: Form & Welcome Copy */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="sketchnote-card flex flex-col justify-center p-6 sm:p-10 lg:col-span-6"
          >
            <p className="text-sm font-bold text-[#ff7c00]">
              Bản quyền: Đề Thám School - From teachers with love · Bộ sách Kết nối tri thức
            </p>

            <h1 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight text-[#0a6962] [text-wrap:balance]">
              Ôn tập HK1 lớp 8
            </h1>

            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Học thật chill cùng bạn Học trò chăm học! Đầy đủ đề cương Trắc nghiệm &amp; Tự luận chuẩn 100%, sổ tay bí kíp trực quan, 3 bài bổ trợ khi làm sai và chứng nhận khen thưởng chuyên nghiệp.
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              <div>
                <label
                  htmlFor="student-name-input"
                  className="block text-sm font-bold text-[#0a6962] mb-2"
                >
                  Nhập họ tên của bạn
                </label>
                <div className="rainbow-border-frame rounded-2xl">
                  <input
                    id="student-name-input"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ví dụ: Nguyễn Minh Anh"
                    autoFocus
                    maxLength={60}
                    className="w-full rounded-2xl bg-white px-4 py-3.5 text-base font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff7c00]"
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Tên của em sẽ được lưu tự động để in lên Giấy chứng nhận khi đạt từ 50% trở lên.
                </p>
              </div>

              <button
                type="submit"
                disabled={!canStart}
                className={`btn-bouncy w-full inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-4 text-base font-bold whitespace-nowrap shadow-md ${
                  canStart
                    ? 'bg-[#ff7c00] text-white shadow-[#ff7c00]/30 hover:bg-[#eb7000] cursor-pointer'
                    : 'bg-slate-200 text-slate-400 shadow-none cursor-not-allowed'
                }`}
              >
                <span>Bắt đầu</span>
                <ArrowRight className="h-5 w-5" />
              </button>
            </form>

            {/* Clean unboxed feature highlights */}
            <div className="mt-8 grid grid-cols-2 gap-4 border-t border-slate-100 pt-6 text-sm">
              <div className="flex items-start gap-2.5">
                <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-[#0a6962]" />
                <div>
                  <p className="font-bold text-slate-800">Chuẩn 100% Đề cương</p>
                  <p className="text-xs text-slate-500">Địa lí, Lịch sử, KHTN, Tin học &amp; các môn lớp 8</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Award className="mt-0.5 h-5 w-5 shrink-0 text-[#ff7c00]" />
                <div>
                  <p className="font-bold text-slate-800">Chứng nhận &amp; Bổ trợ</p>
                  <p className="text-xs text-slate-500">Sai 1 câu tặng 3 bài luyện · Đạt ≥50% nhận bằng khen</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right: Học trò chăm học Hero Artwork */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.08 }}
            className="rainbow-border-frame rounded-2xl p-3 sm:p-4 lg:col-span-6 flex flex-col justify-between bg-white shadow-sm"
          >
            <div className="overflow-hidden rounded-xl flex-1 flex items-center justify-center bg-[#fdfdfd]">
              <CapybaraAvatar
                pose="welcome"
                alt="Bạn Học trò chăm học dễ thương đang học bài cùng sổ tay Sketchnote"
                className="h-full w-full max-h-[430px] object-contain rounded-xl"
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5 px-2 text-xs sm:text-sm text-slate-600">
              <span className="font-semibold text-[#0a6962]">
                Học trò chăm học đồng hành ôn thi Cuối HK1
              </span>
              <span className="text-slate-500">
                Trắc nghiệm · Đúng/Sai · Tự luận · Sổ tay bí kíp
              </span>
            </div>
          </motion.div>
        </div>
      </main>

      <footer className="mx-auto w-full max-w-6xl px-4 py-4 text-center text-xs font-medium text-slate-500">
        Ôn tập HK1 lớp 8 · Bản quyền: Đề Thám School - From teachers with love · Giáo trình Kết nối tri thức
      </footer>
    </div>
  );
};
