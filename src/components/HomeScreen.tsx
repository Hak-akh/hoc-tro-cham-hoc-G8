import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Globe,
  ScrollText,
  FlaskConical,
  Laptop,
  Wrench,
  HeartHandshake,
  BookOpen,
  Award,
  Play,
  Music,
  Volume2,
  VolumeX,
  Download,
  UserPen,
  Calculator,
} from 'lucide-react';
import { SUBJECTS } from '../data/subjects';
import { CertificateRecord, SubjectBestScore, SubjectData } from '../types';
import { CapybaraAvatar } from './CapybaraAvatar';
import { soundManager } from '../utils/sound';
import { downloadCertificatePng } from '../utils/certificateCanvas';

interface HomeScreenProps {
  studentName: string;
  onEditName: () => void;
  onSelectSubject: (subject: SubjectData) => void;
  onOpenNotebook: (subjectId?: string) => void;
  bestScores: Record<string, SubjectBestScore>;
  certificates: CertificateRecord[];
  musicOn: boolean;
  sfxOn: boolean;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
}

const SubjectIcon: React.FC<{ name: SubjectData['iconName']; className?: string }> = ({
  name,
  className = 'h-6 w-6',
}) => {
  switch (name) {
    case 'globe':
      return <Globe className={className} />;
    case 'scroll':
      return <ScrollText className={className} />;
    case 'flask':
      return <FlaskConical className={className} />;
    case 'laptop':
      return <Laptop className={className} />;
    case 'wrench':
      return <Wrench className={className} />;
    case 'heart':
      return <HeartHandshake className={className} />;
    case 'book':
      return <BookOpen className={className} />;
    case 'calculator':
      return <Calculator className={className} />;
  }
};

export const HomeScreen: React.FC<HomeScreenProps> = ({
  studentName,
  onEditName,
  onSelectSubject,
  onOpenNotebook,
  bestScores,
  certificates,
  musicOn,
  sfxOn,
  onToggleMusic,
  onToggleSfx,
}) => {
  const [activeTab, setActiveTab] = useState<'subjects' | 'certificates'>('subjects');
  const [groupFilter, setGroupFilter] = useState<string>('all');

  const groups = [
    { id: 'all', label: 'Tất cả môn học' },
    { id: 'Lịch sử & Địa lí 8', label: 'Lịch sử & Địa lí' },
    { id: 'Khoa học tự nhiên 8', label: 'Khoa học tự nhiên' },
    { id: 'Tin học 8', label: 'Tin học' },
    { id: 'Công nghệ & GDCD 8', label: 'Công nghệ & GDCD' },
  ];

  const visibleSubjects =
    groupFilter === 'all' ? SUBJECTS : SUBJECTS.filter((s) => s.groupName === groupFilter);

  const completedCount = Object.keys(bestScores).length;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Vivid Rainbow Top Ribbon */}
      <div className="h-1.5 w-full rainbow-vivid" aria-hidden="true" />

      {/* Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-[#fdfdfd]/92 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              setActiveTab('subjects');
            }}
            className="text-lg font-bold tracking-tight text-[#0a6962] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Ôn tập HK1 lớp 8
          </button>

          {/* Zone 2: Concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-slate-600">
            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                setActiveTab('subjects');
              }}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === 'subjects'
                  ? 'text-[#0a6962] underline decoration-[#ff7c00] decoration-2 underline-offset-8'
                  : 'hover:text-[#0a6962]'
              }`}
            >
              Môn học
            </button>
            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                onOpenNotebook();
              }}
              className="whitespace-nowrap shrink-0 hover:text-[#0a6962] transition-colors cursor-pointer"
            >
              Sổ tay bí kíp
            </button>
            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                setActiveTab('certificates');
              }}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === 'certificates'
                  ? 'text-[#0a6962] underline decoration-[#ff7c00] decoration-2 underline-offset-8'
                  : 'hover:text-[#0a6962]'
              }`}
            >
              Chứng nhận ({certificates.length})
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onOpenNotebook();
            }}
            className="btn-bouncy inline-flex items-center gap-2 rounded-2xl bg-[#ff7c00] px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-[#eb7000] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpen className="h-4 w-4" />
            <span>Mở Sổ tay</span>
          </button>
        </div>
      </header>

      <main className="mx-auto flex-1 w-full max-w-6xl px-4 py-6 sm:px-6 lg:py-8 space-y-8">
        {/* Personalized Greeting Hero + Workspace Controls */}
        <section className="sketchnote-card p-5 sm:p-7">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
              <div className="rainbow-border-frame rounded-2xl p-1 shrink-0">
                <CapybaraAvatar
                  pose="cheer"
                  alt="Học trò chăm học vẫy tay chào mừng em học bài"
                  className="h-24 w-24 sm:h-28 sm:w-28 rounded-xl"
                />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-bold text-[#ff7c00]">
                  Bản quyền: Đề Thám School - From teachers with love · Phòng ôn thi lớp 8
                </p>
                <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-[#0a6962] [text-wrap:balance]">
                  Chào {studentName}, hôm nay mình chinh phục môn nào?
                </h1>
                <p className="mt-2 text-sm text-slate-600">
                  Đã luyện {completedCount}/{SUBJECTS.length} môn · Đã nhận {certificates.length} chứng nhận · Sai câu nào có ngay 3 bài bổ trợ!
                </p>
              </div>
            </div>

            {/* Chill Audio & Profile Controls in Workspace Hero */}
            <div className="flex flex-wrap items-center justify-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={onToggleMusic}
                className={`btn-bouncy inline-flex items-center gap-1.5 rounded-2xl border px-3.5 py-2.5 text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer ${
                  musicOn
                    ? 'border-[#0a6962] bg-[#0a6962] text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-[#0a6962]/40'
                }`}
              >
                <Music className="h-4 w-4" />
                <span>{musicOn ? 'Nhạc Chill: Đang phát' : 'Bật nhạc Chill'}</span>
              </button>
              <button
                type="button"
                onClick={onToggleSfx}
                className="btn-bouncy inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm font-bold text-slate-700 hover:border-[#0a6962]/40 whitespace-nowrap cursor-pointer"
                aria-label={sfxOn ? 'Tắt âm thanh nút bấm' : 'Bật âm thanh nút bấm'}
              >
                {sfxOn ? <Volume2 className="h-4 w-4 text-[#0a6962]" /> : <VolumeX className="h-4 w-4 text-slate-400" />}
                <span className="hidden sm:inline">{sfxOn ? 'Âm thanh: Bật' : 'Âm thanh: Tắt'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  onEditName();
                }}
                className="btn-bouncy inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm font-bold text-slate-600 hover:border-[#ff7c00] hover:text-[#ff7c00] whitespace-nowrap cursor-pointer"
              >
                <UserPen className="h-4 w-4" />
                <span>Đổi tên</span>
              </button>
            </div>
          </div>
        </section>

        {/* Mobile Tab Switcher */}
        <div className="flex md:hidden items-center gap-2 rounded-2xl bg-slate-100 p-1.5">
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              setActiveTab('subjects');
            }}
            className={`flex-1 rounded-xl py-2.5 text-sm font-bold transition-colors ${
              activeTab === 'subjects' ? 'bg-white text-[#0a6962] shadow-xs' : 'text-slate-600'
            }`}
          >
            Danh sách môn học
          </button>
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              setActiveTab('certificates');
            }}
            className={`flex-1 rounded-xl py-2.5 text-sm font-bold transition-colors ${
              activeTab === 'certificates' ? 'bg-white text-[#0a6962] shadow-xs' : 'text-slate-600'
            }`}
          >
            Chứng nhận ({certificates.length})
          </button>
        </div>

        {activeTab === 'subjects' ? (
          <section className="space-y-5">
            {/* Filter bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#0a6962]">
                  Chọn môn ôn tập HK1 lớp 8
                </h2>
                <p className="text-sm text-slate-500">
                  Bám sát 100% đề cương &amp; bộ sách Kết nối tri thức
                </p>
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {groups.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      soundManager.playClick();
                      setGroupFilter(g.id);
                    }}
                    className={`btn-bouncy rounded-xl px-3.5 py-2 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                      groupFilter === g.id
                        ? 'bg-[#0a6962] text-white'
                        : 'bg-white border border-slate-200 text-slate-600 hover:border-[#0a6962]/40'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Subject Cards Grid */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {visibleSubjects.map((subject, idx) => {
                const progress = bestScores[subject.id];
                const mcqCount = subject.questions.filter((q) => q.type === 'mcq').length;
                const tfCount = subject.questions.filter((q) => q.type === 'true-false').length;
                const essayCount = subject.questions.filter((q) => q.type === 'essay').length;

                return (
                  <motion.div
                    key={subject.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: idx * 0.04 }}
                    className="sketchnote-card-soft flex flex-col justify-between overflow-hidden transition-transform duration-200 hover:-translate-y-1"
                  >
                    <div>
                      {/* Vivid subject top gradient strip */}
                      <div className={`h-2.5 w-full bg-gradient-to-r ${subject.gradientClass}`} />

                      <div className="p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-slate-500">
                              {subject.groupName} · {subject.questions.length} câu hỏi
                            </p>
                            <h3 className="mt-1 text-xl font-bold text-[#0a6962]">
                              {subject.name}
                            </h3>
                          </div>
                          <div
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${subject.gradientClass} text-white shadow-xs`}
                          >
                            <SubjectIcon name={subject.iconName} className="h-5 w-5" />
                          </div>
                        </div>

                        <p className="mt-3 text-sm leading-relaxed text-slate-600">
                          {subject.subtitle}
                        </p>

                        {/* Clean unboxed breakdown metadata */}
                        <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-slate-500">
                          {mcqCount > 0 && <span>{mcqCount} Trắc nghiệm</span>}
                          {mcqCount > 0 && (tfCount > 0 || essayCount > 0) && <span aria-hidden="true">·</span>}
                          {tfCount > 0 && <span>{tfCount} Đúng/Sai</span>}
                          {tfCount > 0 && essayCount > 0 && <span aria-hidden="true">·</span>}
                          {essayCount > 0 && <span>{essayCount} Tự luận</span>}
                        </div>

                        {/* Best score line if attempted */}
                        {progress && (
                          <div className="mt-4">
                            <div className="flex items-center justify-between text-xs font-bold mb-1">
                              <span className="text-[#0a6962]">Điểm cao nhất</span>
                              <span className="font-mono tabular-nums text-[#ff7c00]">
                                {progress.bestScore}/{progress.total} ({progress.bestPercentage}%)
                              </span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                              <div
                                className="h-full rounded-full rainbow-vivid transition-all duration-300"
                                style={{ width: `${progress.bestPercentage}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2.5 border-t border-slate-100 bg-slate-50/50 px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => {
                          soundManager.playClick();
                          onSelectSubject(subject);
                        }}
                        className="btn-bouncy flex-1 inline-flex items-center justify-center gap-1.5 rounded-2xl bg-[#ff7c00] px-4 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-[#eb7000] whitespace-nowrap cursor-pointer"
                      >
                        <Play className="h-4 w-4 fill-current" />
                        <span>Làm bài ngay</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundManager.playClick();
                          onOpenNotebook(subject.id);
                        }}
                        className="btn-bouncy inline-flex items-center justify-center gap-1.5 rounded-2xl border border-[#0a6962]/30 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0a6962] hover:bg-teal-50 whitespace-nowrap cursor-pointer"
                        title="Xem sổ tay bí kíp môn này"
                      >
                        <BookOpen className="h-4 w-4" />
                        <span>Sổ tay</span>
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </section>
        ) : (
          /* Earned Certificates Gallery */
          <section className="space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#0a6962]">
                  Bộ sưu tập Chứng nhận của {studentName}
                </h2>
                <p className="text-sm text-slate-500">
                  Hoàn thành bài ôn tập đạt từ 50% điểm trở lên để nhận ngay Chứng nhận chuyên nghiệp!
                </p>
              </div>
            </div>

            {certificates.length === 0 ? (
              <div className="sketchnote-card-soft flex flex-col items-center justify-center p-10 text-center">
                <CapybaraAvatar
                  pose="graduate"
                  alt="Học trò chăm học đội mũ tốt nghiệp cầm huy chương"
                  className="h-32 w-32 rounded-2xl"
                />
                <h3 className="mt-4 text-lg font-bold text-[#0a6962]">
                  Chưa có chứng nhận nào
                </h3>
                <p className="mt-1 max-w-md text-sm text-slate-600">
                  Hãy chọn một môn học và hoàn thành đạt từ 50% trở lên — Học trò chăm học sẽ trao ngay Giấy chứng nhận ghi tên {studentName} thật lung linh!
                </p>
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    setActiveTab('subjects');
                  }}
                  className="btn-bouncy mt-5 inline-flex items-center gap-2 rounded-2xl bg-[#ff7c00] px-5 py-3 text-sm font-bold text-white cursor-pointer"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>Bắt đầu ôn tập ngay</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {certificates.map((cert) => (
                  <div
                    key={cert.id}
                    className="rainbow-border-frame rounded-2xl p-5 bg-white shadow-xs flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-start gap-4">
                      <CapybaraAvatar
                        pose="graduate"
                        alt="Huy hiệu Học trò chăm học tốt nghiệp"
                        className="h-20 w-20 rounded-2xl border border-[#ff7c00]/30 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#ff7c00]">
                          GIẤY CHỨNG NHẬN · {cert.dateStr}
                        </p>
                        <h3 className="mt-1 text-lg font-bold text-[#0a6962] truncate">
                          Môn {cert.subjectName}
                        </h3>
                        <p className="mt-1 text-sm font-semibold text-slate-700 font-mono tabular-nums">
                          {cert.score}/{cert.total} câu ({cert.percentage}%) · Xếp loại: {cert.rankLabel}
                        </p>
                        <p className="mt-2 text-xs italic text-slate-600 line-clamp-2">
                          "{cert.praiseMessage}"
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                      <span className="text-xs font-semibold text-slate-500">
                        Bản quyền: Đề Thám School - From teachers with love
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          soundManager.playClick();
                          downloadCertificatePng(cert);
                        }}
                        className="btn-bouncy inline-flex items-center gap-1.5 rounded-2xl bg-[#0a6962] px-4 py-2 text-xs font-bold text-white hover:bg-[#08544e] cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Tải ảnh PNG</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="mx-auto mt-auto w-full max-w-6xl border-t border-slate-200/70 px-4 py-5 text-center text-xs font-medium text-slate-500">
        Ôn tập HK1 lớp 8 · Bản quyền: Đề Thám School - From teachers with love · Chúc {studentName} đạt điểm cao kì thi Cuối HK1!
      </footer>
    </div>
  );
};
