import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Lightbulb, BookMarked, Sparkles, CheckCircle2 } from 'lucide-react';
import { SUBJECTS } from '../data/subjects';
import { CapybaraAvatar } from './CapybaraAvatar';
import { soundManager } from '../utils/sound';

interface StudyNotebookModalProps {
  isOpen: boolean;
  initialSubjectId?: string;
  onClose: () => void;
}

const ACCENT_STYLES: Record<'teal' | 'orange' | 'sky' | 'violet', { header: string; box: string; formula: string }> = {
  teal: {
    header: 'text-[#0a6962]',
    box: 'border-[#0a6962]/25 bg-teal-50/40',
    formula: 'bg-[#0a6962] text-white',
  },
  orange: {
    header: 'text-[#c25900]',
    box: 'border-[#ff7c00]/30 bg-orange-50/45',
    formula: 'bg-[#ff7c00] text-white',
  },
  sky: {
    header: 'text-sky-800',
    box: 'border-sky-300/60 bg-sky-50/45',
    formula: 'bg-sky-700 text-white',
  },
  violet: {
    header: 'text-violet-800',
    box: 'border-violet-300/60 bg-violet-50/45',
    formula: 'bg-violet-700 text-white',
  },
};

export const StudyNotebookModal: React.FC<StudyNotebookModalProps> = ({
  isOpen,
  initialSubjectId,
  onClose,
}) => {
  const [selectedId, setSelectedId] = useState<string>(initialSubjectId || SUBJECTS[0].id);

  React.useEffect(() => {
    if (initialSubjectId) {
      setSelectedId(initialSubjectId);
    }
  }, [initialSubjectId, isOpen]);

  if (!isOpen) return null;

  const subject = SUBJECTS.find((s) => s.id === selectedId) || SUBJECTS[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-3 sm:p-6 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Sổ tay học tập và bí kíp ôn thi"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border-2 border-[#0a6962] bg-[#fdfdfd] shadow-2xl"
      >
        {/* Top rainbow strip */}
        <div className="h-1.5 w-full rainbow-vivid shrink-0" />

        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4 sm:px-6 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <BookMarked className="h-6 w-6 shrink-0 text-[#0a6962]" />
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-bold text-[#0a6962] truncate">
                Sổ tay học tập &amp; Bí kíp Học trò chăm học
              </h2>
              <p className="text-xs text-slate-500 truncate">
                Tóm tắt trực quan dạng Sketchnote · Công thức vàng · Mẹo nhớ nhanh
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onClose();
            }}
            className="btn-bouncy inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-600 hover:border-[#ff7c00] hover:text-[#ff7c00] shrink-0"
            aria-label="Đóng sổ tay"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Subject Switcher Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto border-b border-slate-100 bg-slate-50/70 px-5 py-3 shrink-0">
          {SUBJECTS.map((s) => {
            const active = s.id === subject.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  setSelectedId(s.id);
                }}
                className={`btn-bouncy rounded-2xl px-4 py-2 text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#0a6962] text-white shadow-sm'
                    : 'bg-white text-slate-700 border border-slate-200 hover:border-[#0a6962]/40'
                }`}
              >
                {s.name}
              </button>
            );
          })}
        </div>

        {/* Scrollable Sketchnote Infographic Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* Intro banner with Học trò chăm học */}
          <div className="flex flex-col sm:flex-row items-center gap-4 rounded-2xl border border-[#0a6962]/20 bg-white p-4 sm:p-5">
            <CapybaraAvatar
              pose="thinking"
              alt="Học trò chăm học đang mở sổ tay ghi chú bí kíp"
              className="h-24 w-24 rounded-2xl border border-[#0a6962]/15 shrink-0"
            />
            <div className="text-center sm:text-left">
              <p className="text-xs font-bold text-[#ff7c00]">{subject.curriculumSource}</p>
              <h3 className="mt-1 text-xl font-bold text-[#0a6962]">
                Bản đồ kiến thức trọng tâm {subject.name}
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Xem nhanh các mục in đậm, công thức khung màu và ghi chú dán vàng để nhớ bài lâu gấp 3 lần trước giờ làm bài!
              </p>
            </div>
          </div>

          {/* Infographic Sketchnote Cards */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {subject.studyNotes.map((note, idx) => {
              const style = ACCENT_STYLES[note.accentColor];
              return (
                <article
                  key={note.id}
                  className={`rounded-2xl border p-5 flex flex-col justify-between bg-white shadow-xs ${style.box}`}
                >
                  <div>
                    <p className="text-xs font-bold text-slate-500">
                      0{idx + 1}. {note.lesson}
                    </p>
                    <h4 className={`mt-1 text-lg font-bold ${style.header}`}>
                      {note.title}
                    </h4>
                    <p className="mt-2 text-sm font-semibold text-slate-800">
                      <span className="marker-highlight">{note.highlightSummary}</span>
                    </p>

                    {note.formulaOrFact && (
                      <div className={`mt-3.5 rounded-xl px-3.5 py-2.5 font-mono text-xs sm:text-sm font-semibold ${style.formula}`}>
                        {note.formulaOrFact}
                      </div>
                    )}

                    <ul className="mt-4 space-y-2 text-sm leading-relaxed text-slate-700">
                      {note.keyPoints.map((pt, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#0a6962]" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Sticky-note Học trò chăm học memory tip */}
                  <div className="mt-5 rounded-xl border border-dashed border-[#ff7c00]/50 bg-[#fffbe6] p-3.5 text-xs sm:text-sm text-slate-800">
                    <div className="flex items-center gap-1.5 font-bold text-[#c25900] mb-1">
                      <Lightbulb className="h-4 w-4 text-[#ff7c00]" />
                      <span>Bí kíp nhớ nhanh từ Học trò chăm học</span>
                    </div>
                    <p className="leading-relaxed">{note.capybaraTip}</p>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Exam Strategy Footer Box */}
          <div className="sticky-note p-5 pt-6">
            <div className="flex items-center gap-2 text-base font-bold text-[#0a6962]">
              <Sparkles className="h-5 w-5 text-[#ff7c00]" />
              <span>Chiến thuật đạt điểm 9–10 môn {subject.name}</span>
            </div>
            <ul className="mt-3 space-y-2 text-sm text-slate-700">
              {subject.examTips.map((tip, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="font-mono font-bold text-[#ff7c00]">0{idx + 1}.</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
