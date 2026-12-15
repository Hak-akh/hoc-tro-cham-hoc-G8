import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Home,
  BookOpen,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Lightbulb,
  Sparkles,
  Music,
  Volume2,
  VolumeX,
  RotateCcw,
  Target,
} from 'lucide-react';
import { Question, SubjectData } from '../types';
import { CapybaraAvatar } from './CapybaraAvatar';
import { QuestionVisual } from './QuestionVisual';
import { soundManager } from '../utils/sound';

interface QuizScreenProps {
  subject: SubjectData;
  studentName: string;
  onGoHome: () => void;
  onOpenNotebook: (subjectId: string) => void;
  onComplete: (result: {
    subject: SubjectData;
    sectionLabel: string;
    score: number;
    total: number;
    remedialCompleted: number;
  }) => void;
  musicOn: boolean;
  sfxOn: boolean;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function normalizeText(str: string): string {
  return str
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export const QuizScreen: React.FC<QuizScreenProps> = ({
  subject,
  studentName,
  onGoHome,
  onOpenNotebook,
  onComplete,
  musicOn,
  sfxOn,
  onToggleMusic,
  onToggleSfx,
}) => {
  const [sectionId, setSectionId] = useState<string>('all');
  const [currentIndex, setCurrentIndex] = useState<number>(0);

  // Per-question answer states
  const [selectedMcq, setSelectedMcq] = useState<number | null>(null);
  const [tfAnswers, setTfAnswers] = useState<Record<string, boolean>>({});
  const [essayText, setEssayText] = useState<string>('');
  const [matchedPoints, setMatchedPoints] = useState<string[]>([]);

  // Check state
  const [isChecked, setIsChecked] = useState<boolean>(false);
  const [isCorrect, setIsCorrect] = useState<boolean>(false);

  // Scoring trackers
  const [score, setScore] = useState<number>(0);
  const [totalRemedialDone, setTotalRemedialDone] = useState<number>(0);

  // 3 Remedial drills state for the current wrong question
  const [showRemedial, setShowRemedial] = useState<boolean>(false);
  const [remedialIdx, setRemedialIdx] = useState<number>(0);
  const [remedialSelected, setRemedialSelected] = useState<number | null>(null);
  const [remedialChecked, setRemedialChecked] = useState<boolean>(false);
  const [remedialPassed, setRemedialPassed] = useState<Record<number, boolean>>({});

  const activeQuestions: Question[] = useMemo(() => {
    if (sectionId === 'all') return subject.questions;
    return subject.questions.filter((q) => q.sectionId === sectionId);
  }, [subject, sectionId]);

  const currentQuestion = activeQuestions[currentIndex] || activeQuestions[0];
  const totalQuestions = activeQuestions.length;
  const progressPercent = Math.round(((currentIndex + (isChecked ? 1 : 0)) / totalQuestions) * 100);

  const resetCurrentQuestionState = () => {
    setSelectedMcq(null);
    setTfAnswers({});
    setEssayText('');
    setMatchedPoints([]);
    setIsChecked(false);
    setIsCorrect(false);
    setShowRemedial(false);
    setRemedialIdx(0);
    setRemedialSelected(null);
    setRemedialChecked(false);
    setRemedialPassed({});
  };

  const handleChangeSection = (newSectionId: string) => {
    if (newSectionId === sectionId) return;
    soundManager.playClick();
    setSectionId(newSectionId);
    setCurrentIndex(0);
    setScore(0);
    setTotalRemedialDone(0);
    resetCurrentQuestionState();
  };

  const canCheck = useMemo(() => {
    if (!currentQuestion || isChecked) return false;
    if (currentQuestion.type === 'mcq') {
      return selectedMcq !== null;
    }
    if (currentQuestion.type === 'true-false') {
      const statements = currentQuestion.statements || [];
      return statements.length > 0 && statements.every((st) => typeof tfAnswers[st.key] === 'boolean');
    }
    // Essay: require at least 6 characters so student writes something meaningful
    return essayText.trim().length >= 6;
  }, [currentQuestion, isChecked, selectedMcq, tfAnswers, essayText]);

  const handleCheck = () => {
    if (!canCheck || !currentQuestion) return;

    let passed = false;

    if (currentQuestion.type === 'mcq') {
      passed = selectedMcq === currentQuestion.correctIndex;
    } else if (currentQuestion.type === 'true-false') {
      const statements = currentQuestion.statements || [];
      passed = statements.every((st) => tfAnswers[st.key] === st.isTrue);
    } else if (currentQuestion.type === 'essay') {
      const normalized = normalizeText(essayText);
      const keyPoints = currentQuestion.keyPoints || [];
      const hits: string[] = [];
      keyPoints.forEach((kp) => {
        const hit = kp.keywords.some((kw) => normalized.includes(normalizeText(kw)));
        if (hit) hits.push(kp.id);
      });
      setMatchedPoints(hits);
      // Pass if student hits at least half of the key rubric points (rounded up for 2-3 points -> at least 2)
      const needed = Math.max(1, Math.ceil(keyPoints.length * 0.5));
      passed = hits.length >= needed;
    }

    setIsChecked(true);
    setIsCorrect(passed);

    if (passed) {
      setScore((prev) => prev + 1);
      soundManager.playCorrect();
    } else {
      soundManager.playWrong();
    }
  };

  // For essay: allow student to adjust self-check rubric point if they phrased it differently
  const handleToggleEssayPoint = (pointId: string) => {
    if (!currentQuestion || currentQuestion.type !== 'essay' || !isChecked) return;
    soundManager.playClick();
    const keyPoints = currentQuestion.keyPoints || [];
    const nextHits = matchedPoints.includes(pointId)
      ? matchedPoints.filter((id) => id !== pointId)
      : [...matchedPoints, pointId];
    setMatchedPoints(nextHits);

    const needed = Math.max(1, Math.ceil(keyPoints.length * 0.5));
    const nextPassed = nextHits.length >= needed;
    if (nextPassed !== isCorrect) {
      setIsCorrect(nextPassed);
      setScore((prev) => (nextPassed ? prev + 1 : Math.max(0, prev - 1)));
      if (nextPassed) soundManager.playCorrect();
    }
  };

  const handleNext = () => {
    soundManager.playClick();
    if (currentIndex + 1 < totalQuestions) {
      setCurrentIndex((prev) => prev + 1);
      resetCurrentQuestionState();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const secObj = subject.sections.find((s) => s.id === sectionId);
      onComplete({
        subject,
        sectionLabel: secObj ? secObj.label : 'Toàn bộ đề cương',
        score,
        total: totalQuestions,
        remedialCompleted: totalRemedialDone,
      });
    }
  };

  // Remedial handlers
  const activeRemedial = currentQuestion.remedialQuestions[remedialIdx];
  const remedialCountPassed = Object.values(remedialPassed).filter(Boolean).length;

  const handleCheckRemedial = () => {
    if (remedialSelected === null || remedialChecked) return;
    setRemedialChecked(true);
    const right = remedialSelected === activeRemedial.correctIndex;
    if (right) {
      soundManager.playCorrect();
      if (!remedialPassed[remedialIdx]) {
        setRemedialPassed((prev) => ({ ...prev, [remedialIdx]: true }));
        setTotalRemedialDone((prev) => prev + 1);
      }
    } else {
      soundManager.playWrong();
    }
  };

  const handleSelectRemedialTab = (idx: number) => {
    soundManager.playClick();
    setRemedialIdx(idx);
    setRemedialSelected(null);
    setRemedialChecked(false);
  };

  const handleRetryRemedial = () => {
    soundManager.playClick();
    setRemedialSelected(null);
    setRemedialChecked(false);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Vivid Rainbow Top Ribbon */}
      <div className="h-1.5 w-full rainbow-vivid" aria-hidden="true" />

      {/* Quiz Top Bar with Home Button */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-[#fdfdfd]/95 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onGoHome();
            }}
            className="btn-bouncy inline-flex items-center gap-2 rounded-2xl border border-[#0a6962]/25 bg-white px-3.5 py-2 text-xs sm:text-sm font-bold text-[#0a6962] hover:bg-teal-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Home className="h-4 w-4" />
            <span>Trang chủ</span>
          </button>

          <div className="min-w-0 text-center">
            <p className="text-sm sm:text-base font-bold text-[#0a6962] truncate">
              {subject.name}
            </p>
            <p className="hidden sm:block text-xs text-slate-500 truncate">
              Bản quyền: Đề Thám School - From teachers with love · Học sinh: {studentName}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                onOpenNotebook(subject.id);
              }}
              className="btn-bouncy inline-flex items-center gap-1.5 rounded-2xl bg-[#0a6962] px-3.5 py-2 text-xs sm:text-sm font-bold text-white hover:bg-[#08544e] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="h-4 w-4" />
              <span className="hidden sm:inline">Sổ tay bí kíp</span>
              <span className="sm:hidden">Sổ tay</span>
            </button>
            <button
              type="button"
              onClick={onToggleMusic}
              className={`btn-bouncy inline-flex h-9 w-9 items-center justify-center rounded-2xl border shrink-0 cursor-pointer ${
                musicOn
                  ? 'border-[#ff7c00] bg-[#ff7c00] text-white'
                  : 'border-slate-200 bg-white text-slate-600'
              }`}
              aria-label={musicOn ? 'Tắt nhạc nền Chill' : 'Bật nhạc nền Chill'}
              title={musicOn ? 'Tắt nhạc nền Chill' : 'Bật nhạc nền Chill'}
            >
              <Music className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onToggleSfx}
              className="btn-bouncy hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-600 shrink-0 cursor-pointer"
              aria-label={sfxOn ? 'Tắt âm thanh' : 'Bật âm thanh'}
              title={sfxOn ? 'Tắt âm thanh' : 'Bật âm thanh'}
            >
              {sfxOn ? <Volume2 className="h-4 w-4 text-[#0a6962]" /> : <VolumeX className="h-4 w-4 text-slate-400" />}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex-1 w-full max-w-4xl px-4 py-6 sm:px-6 space-y-6">
        {/* Optional Section Filter Bar */}
        {subject.sections.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {subject.sections.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => handleChangeSection(sec.id)}
                className={`btn-bouncy rounded-2xl px-3.5 py-2 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                  sectionId === sec.id
                    ? 'bg-[#ff7c00] text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-600 hover:border-[#0a6962]/40'
                }`}
              >
                {sec.label}
              </button>
            ))}
          </div>
        )}

        {/* Progress Header & Vivid Rainbow Progress Bar */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold">
            <span className="text-[#0a6962] font-mono tabular-nums">
              Câu hỏi {currentIndex + 1}/{totalQuestions}
            </span>
            <span className="text-slate-500 text-xs sm:text-sm">
              {currentQuestion.sectionLabel} · Đúng: <strong className="text-[#0a6962] font-mono tabular-nums">{score}</strong>
            </span>
          </div>
          <div
            className="mt-3 h-3 w-full overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full rainbow-vivid transition-all duration-300"
              style={{ width: `${Math.max(4, progressPercent)}%` }}
            />
          </div>
        </section>

        {/* Hand-Drawn Sketchnote Question Card */}
        <AnimatePresence mode="wait">
          <motion.section
            key={currentQuestion.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="sketchnote-card p-5 sm:p-8"
          >
            {/* Question Header with Học trò chăm học reaction buddy */}
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm font-bold text-[#ff7c00]">
                  {currentQuestion.numberLabel} · {currentQuestion.sectionLabel}
                </p>
                <h2 className="mt-2 text-lg sm:text-xl font-bold leading-snug text-slate-900">
                  {currentQuestion.prompt}
                </h2>
              </div>
              <CapybaraAvatar
                pose={isChecked ? (isCorrect ? 'cheer' : 'thinking') : 'thinking'}
                alt="Học trò chăm học đang đồng hành làm bài"
                className="hidden sm:block h-16 w-16 rounded-2xl border border-[#0a6962]/20 shrink-0"
              />
            </div>

            {/* Sub-prompts for structured multi-part KHTN questions */}
            {currentQuestion.subPrompts && currentQuestion.subPrompts.length > 0 && (
              <div className="mt-4 space-y-2.5 rounded-2xl bg-slate-50/90 border border-slate-200/80 p-4 text-sm sm:text-base leading-relaxed text-slate-800 whitespace-pre-line">
                {currentQuestion.subPrompts.map((sp, i) => (
                  <p key={i} className="font-medium">
                    {sp}
                  </p>
                ))}
              </div>
            )}

            {/* Embedded Visual (Climate Table / Spreadsheet / Excel Labels) */}
            {currentQuestion.figure && (
              <div
                className="mt-4 rounded-2xl border border-slate-200 bg-white p-3"
                dangerouslySetInnerHTML={{ __html: currentQuestion.figure }}
              />
            )}
            {currentQuestion.visual && <QuestionVisual visual={currentQuestion.visual} />}

            {/* INTERACTIVE ANSWER AREA */}
            <div className="mt-6">
              {/* 1. MCQ Options (A, B, C, D) */}
              {currentQuestion.type === 'mcq' && currentQuestion.options && (
                <div className="space-y-3">
                  {currentQuestion.options.map((opt, idx) => {
                    const isSelected = selectedMcq === idx;
                    const isRightOpt = idx === currentQuestion.correctIndex;

                    let cardStyle =
                      'border-slate-200 bg-white text-slate-800 hover:border-[#0a6962]/50 hover:bg-teal-50/30';
                    let letterStyle = 'bg-slate-100 text-slate-700';

                    if (!isChecked && isSelected) {
                      cardStyle = 'border-[#ff7c00] bg-orange-50/60 text-slate-900 ring-2 ring-[#ff7c00]/25';
                      letterStyle = 'bg-[#ff7c00] text-white';
                    } else if (isChecked) {
                      if (isRightOpt) {
                        cardStyle = 'border-[#0a6962] bg-teal-50/80 text-[#0a6962] ring-2 ring-[#0a6962]/25';
                        letterStyle = 'bg-[#0a6962] text-white';
                      } else if (isSelected && !isRightOpt) {
                        cardStyle = 'border-[#ff7c00] bg-orange-50/80 text-[#c25900]';
                        letterStyle = 'bg-[#ff7c00] text-white';
                      } else {
                        cardStyle = 'border-slate-100 bg-slate-50/50 text-slate-400';
                        letterStyle = 'bg-slate-100 text-slate-400';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={isChecked}
                        onClick={() => {
                          soundManager.playClick();
                          setSelectedMcq(idx);
                        }}
                        className={`btn-bouncy w-full flex items-start gap-3.5 rounded-2xl border-2 p-4 text-left transition-all ${cardStyle} ${
                          isChecked ? 'cursor-default' : 'cursor-pointer'
                        }`}
                      >
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${letterStyle}`}
                        >
                          {OPTION_LETTERS[idx]}
                        </span>
                        <span className="flex-1 pt-0.5 text-sm sm:text-base font-semibold leading-relaxed">
                          {opt}
                        </span>
                        {isChecked && isRightOpt && (
                          <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-[#0a6962]" />
                        )}
                        {isChecked && isSelected && !isRightOpt && (
                          <XCircle className="mt-1 h-5 w-5 shrink-0 text-[#ff7c00]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* 2. True / False Statements (Tin học Phần B) */}
              {currentQuestion.type === 'true-false' && currentQuestion.statements && (
                <div className="space-y-3">
                  {currentQuestion.statements.map((st) => {
                    const chosen = tfAnswers[st.key];
                    const stCorrect = isChecked && chosen === st.isTrue;
                    const stWrong = isChecked && chosen !== st.isTrue;

                    return (
                      <div
                        key={st.key}
                        className={`rounded-2xl border-2 p-4 transition-colors ${
                          stCorrect
                            ? 'border-[#0a6962]/50 bg-teal-50/50'
                            : stWrong
                            ? 'border-[#ff7c00]/60 bg-orange-50/50'
                            : 'border-slate-200 bg-white'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <p className="text-sm sm:text-base font-semibold text-slate-800 leading-relaxed">
                            <span className="font-bold text-[#0a6962] mr-1.5">{st.key})</span>
                            {st.text}
                          </p>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              disabled={isChecked}
                              onClick={() => {
                                soundManager.playClick();
                                setTfAnswers((prev) => ({ ...prev, [st.key]: true }));
                              }}
                              className={`btn-bouncy rounded-xl px-4 py-2 text-xs sm:text-sm font-bold border-2 whitespace-nowrap cursor-pointer ${
                                chosen === true
                                  ? 'border-[#0a6962] bg-[#0a6962] text-white'
                                  : 'border-slate-200 bg-white text-slate-600 hover:border-[#0a6962]/50'
                              }`}
                            >
                              Đúng
                            </button>
                            <button
                              type="button"
                              disabled={isChecked}
                              onClick={() => {
                                soundManager.playClick();
                                setTfAnswers((prev) => ({ ...prev, [st.key]: false }));
                              }}
                              className={`btn-bouncy rounded-xl px-4 py-2 text-xs sm:text-sm font-bold border-2 whitespace-nowrap cursor-pointer ${
                                chosen === false
                                  ? 'border-[#ff7c00] bg-[#ff7c00] text-white'
                                  : 'border-slate-200 bg-white text-slate-600 hover:border-[#ff7c00]/50'
                              }`}
                            >
                              Sai
                            </button>
                          </div>
                        </div>

                        {isChecked && (
                          <p
                            className={`mt-2.5 text-xs sm:text-sm font-semibold ${
                              stCorrect ? 'text-[#0a6962]' : 'text-[#c25900]'
                            }`}
                          >
                            {stCorrect ? '✓ Chính xác! ' : '✗ Chưa đúng — '}
                            {st.reason}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* 3. Essay Answer Input (Tự luận) */}
              {currentQuestion.type === 'essay' && (
                <div className="space-y-3">
                  <label
                    htmlFor="essay-input"
                    className="block text-sm font-bold text-[#0a6962]"
                  >
                    Bài giải của {studentName}:
                  </label>
                  <textarea
                    id="essay-input"
                    rows={5}
                    disabled={isChecked}
                    value={essayText}
                    onChange={(e) => setEssayText(e.target.value)}
                    placeholder={
                      currentQuestion.placeholder ||
                      'Nhập câu trả lời hoặc các bước giải của em vào đây rồi bấm Kiểm tra...'
                    }
                    className="w-full rounded-2xl border-2 border-slate-200 bg-[#fdfdfd] p-4 text-sm sm:text-base font-medium text-slate-800 placeholder:text-slate-400 focus:border-[#0a6962] focus:outline-none disabled:bg-slate-50"
                  />
                  {!isChecked && (
                    <p className="text-xs text-slate-500">
                      Gợi ý: Viết các ý chính hoặc kết quả tính toán (ít nhất 6 kí tự) rồi bấm <strong>Kiểm tra</strong> để đối chiếu đáp án chuẩn Kết nối tri thức.
                    </p>
                  )}

                  {/* Interactive Rubric Self-Check after Checking Essay */}
                  {isChecked && currentQuestion.keyPoints && currentQuestion.keyPoints.length > 0 && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-4">
                      <p className="text-xs sm:text-sm font-bold text-[#0a6962]">
                        Bảng kiểm tra ý chính (hệ thống tự nhận diện từ khóa — em có thể tích bổ sung nếu viết đúng ý bằng cách diễn đạt khác):
                      </p>
                      <div className="mt-3 space-y-2">
                        {currentQuestion.keyPoints.map((kp) => {
                          const checked = matchedPoints.includes(kp.id);
                          return (
                            <button
                              key={kp.id}
                              type="button"
                              onClick={() => handleToggleEssayPoint(kp.id)}
                              className={`w-full flex items-start gap-2.5 rounded-xl border p-3 text-left text-xs sm:text-sm transition-colors cursor-pointer ${
                                checked
                                  ? 'border-[#0a6962]/40 bg-teal-50/60 text-[#0a6962] font-semibold'
                                  : 'border-slate-200 bg-slate-50/50 text-slate-600 hover:border-[#ff7c00]/40'
                              }`}
                            >
                              <span
                                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-xs font-bold ${
                                  checked
                                    ? 'border-[#0a6962] bg-[#0a6962] text-white'
                                    : 'border-slate-300 bg-white'
                                }`}
                              >
                                {checked ? '✓' : ''}
                              </span>
                              <span>{kp.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Action Row: "Kiểm tra" -> then Result Status + "Tiếp theo" */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
              {!isChecked ? (
                <button
                  type="button"
                  disabled={!canCheck}
                  onClick={handleCheck}
                  className={`btn-bouncy inline-flex items-center justify-center gap-2 rounded-2xl px-7 py-3.5 text-sm sm:text-base font-bold whitespace-nowrap shadow-sm ${
                    canCheck
                      ? 'bg-[#ff7c00] text-white hover:bg-[#eb7000] cursor-pointer'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <CheckCircle2 className="h-5 w-5" />
                  <span>Kiểm tra</span>
                </button>
              ) : (
                <>
                  {/* Explicit Dual-Coded Status (Color + Icon + Text) */}
                  <div
                    className={`inline-flex items-center gap-2.5 rounded-2xl px-4 py-2.5 text-sm sm:text-base font-bold ${
                      isCorrect
                        ? 'bg-[#0a6962] text-white'
                        : 'bg-[#ff7c00] text-white'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="h-5 w-5 shrink-0" />
                        <span>Đúng rồi! Tuyệt vời quá {studentName} ơi!</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-5 w-5 shrink-0" />
                        <span>Chưa đúng rồi! Xem giải thích &amp; luyện 3 bài bổ trợ nhé!</span>
                      </>
                    )}
                  </div>

                  {/* Next Button strictly appears AFTER Kiểm tra */}
                  <button
                    type="button"
                    onClick={handleNext}
                    className="btn-bouncy inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0a6962] px-6 py-3.5 text-sm sm:text-base font-bold text-white shadow-sm hover:bg-[#08544e] whitespace-nowrap cursor-pointer"
                  >
                    <span>
                      {currentIndex + 1 < totalQuestions ? 'Tiếp theo' : 'Xem kết quả'}
                    </span>
                    <ArrowRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>
          </motion.section>
        </AnimatePresence>

        {/* STICKY-NOTE EXPLANATION CARD (appears right underneath after Kiểm tra) */}
        {isChecked && (
          <motion.section
            initial={{ opacity: 0, y: 14, rotate: -0.6 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{ duration: 0.25 }}
            className="sticky-note p-5 sm:p-7 pt-7"
          >
            <div className="flex items-center gap-2 text-base sm:text-lg font-bold text-[#0a6962]">
              <Lightbulb className="h-5 w-5 text-[#ff7c00] shrink-0" />
              <span>Ghi chú giải thích chuẩn Kết nối tri thức</span>
            </div>

            <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-800">
              {currentQuestion.explanation}
            </p>

            {/* Full Model Solution for Essay Questions */}
            {currentQuestion.sampleAnswer && currentQuestion.sampleAnswer.length > 0 && (
              <div className="mt-4 rounded-2xl border border-[#0a6962]/20 bg-white/90 p-4 space-y-1.5 text-sm leading-relaxed text-slate-800">
                <p className="font-bold text-[#0a6962] mb-2">Đáp án mẫu chi tiết:</p>
                {currentQuestion.sampleAnswer.map((line, i) => (
                  <p key={i} className={line.startsWith('•') || line.startsWith(' ') ? 'pl-2' : 'font-semibold text-slate-900 pt-1'}>
                    {line}
                  </p>
                ))}
              </div>
            )}

            {/* Học trò chăm học Memory Tip */}
            <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-white/75 border border-[#ff7c00]/30 p-3.5 text-xs sm:text-sm text-slate-800">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#ff7c00]" />
              <p>
                <strong className="text-[#c25900]">Mẹo nhớ nhanh của Học trò chăm học: </strong>
                {currentQuestion.memoryTip}
              </p>
            </div>
          </motion.section>
        )}

        {/* 3 REMEDIAL EXERCISES PANEL WHEN ANSWERED WRONG */}
        {isChecked && !isCorrect && (
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, delay: 0.06 }}
            className="rainbow-border-frame rounded-2xl p-5 sm:p-6 bg-white shadow-sm"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <CapybaraAvatar
                  pose={remedialCountPassed === 3 ? 'cheer' : 'thinking'}
                  alt="Học trò chăm học hướng dẫn 3 bài bổ trợ"
                  className="h-14 w-14 rounded-2xl border border-[#ff7c00]/30 shrink-0"
                />
                <div>
                  <p className="text-xs font-bold text-[#ff7c00]">
                    BÀI TẬP BỔ TRỢ KIẾN THỨC · ĐÃ ĐẠT {remedialCountPassed}/3
                  </p>
                  <h3 className="text-base sm:text-lg font-bold text-[#0a6962]">
                    {remedialCountPassed === 3
                      ? 'Xuất sắc! Em đã nắm chắc hoàn toàn kiến thức câu này rồi!'
                      : 'Học trò chăm học tặng em 3 bài bổ trợ giúp chắc kiến thức ngay nhé!'}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  setShowRemedial((prev) => !prev);
                }}
                className="btn-bouncy inline-flex items-center justify-center gap-2 rounded-2xl bg-[#ff7c00] px-5 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-[#eb7000] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Target className="h-4 w-4" />
                <span>{showRemedial ? 'Thu gọn bổ trợ' : `Làm 3 bài bổ trợ (${remedialCountPassed}/3)`}</span>
              </button>
            </div>

            {showRemedial && (
              <div className="mt-5 border-t border-slate-100 pt-5 space-y-4">
                {/* 3 Remedial Step Tabs */}
                <div className="flex items-center gap-2">
                  {[0, 1, 2].map((idx) => {
                    const done = Boolean(remedialPassed[idx]);
                    const active = remedialIdx === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectRemedialTab(idx)}
                        className={`btn-bouncy flex-1 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold border-2 transition-colors cursor-pointer ${
                          active
                            ? 'border-[#0a6962] bg-[#0a6962] text-white'
                            : done
                            ? 'border-[#0a6962]/40 bg-teal-50 text-[#0a6962]'
                            : 'border-slate-200 bg-white text-slate-600'
                        }`}
                      >
                        Bài bổ trợ {idx + 1} {done ? '✓' : ''}
                      </button>
                    );
                  })}
                </div>

                {/* Current Remedial Question */}
                <div className="rounded-2xl border border-slate-200 bg-[#fdfdfd] p-4 sm:p-5">
                  <p className="text-sm sm:text-base font-bold text-slate-900">
                    Bổ trợ {remedialIdx + 1}/3: {activeRemedial.question}
                  </p>

                  <div className="mt-3.5 space-y-2.5">
                    {activeRemedial.options.map((opt, idx) => {
                      const isSel = remedialSelected === idx;
                      const isRight = idx === activeRemedial.correctIndex;
                      let cls = 'border-slate-200 bg-white text-slate-800 hover:border-[#0a6962]/50';
                      if (!remedialChecked && isSel) {
                        cls = 'border-[#ff7c00] bg-orange-50 text-slate-900';
                      } else if (remedialChecked) {
                        if (isRight) cls = 'border-[#0a6962] bg-teal-50 text-[#0a6962] font-bold';
                        else if (isSel) cls = 'border-[#ff7c00] bg-orange-50 text-[#c25900]';
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={remedialChecked}
                          onClick={() => {
                            soundManager.playClick();
                            setRemedialSelected(idx);
                          }}
                          className={`btn-bouncy w-full flex items-center gap-3 rounded-xl border-2 px-3.5 py-3 text-left text-xs sm:text-sm font-semibold ${cls} ${
                            remedialChecked ? 'cursor-default' : 'cursor-pointer'
                          }`}
                        >
                          <span className="font-mono font-bold text-[#0a6962]">
                            {OPTION_LETTERS[idx]}.
                          </span>
                          <span className="flex-1">{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Remedial Check / Next controls */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    {!remedialChecked ? (
                      <button
                        type="button"
                        disabled={remedialSelected === null}
                        onClick={handleCheckRemedial}
                        className={`btn-bouncy rounded-xl px-5 py-2.5 text-xs sm:text-sm font-bold ${
                          remedialSelected !== null
                            ? 'bg-[#ff7c00] text-white cursor-pointer'
                            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        Kiểm tra bài bổ trợ
                      </button>
                    ) : (
                      <div className="w-full space-y-3">
                        <div
                          className={`rounded-xl p-3 text-xs sm:text-sm font-semibold ${
                            remedialSelected === activeRemedial.correctIndex
                              ? 'bg-teal-50 text-[#0a6962] border border-[#0a6962]/30'
                              : 'bg-orange-50 text-[#c25900] border border-[#ff7c00]/40'
                          }`}
                        >
                          <p className="font-bold">
                            {remedialSelected === activeRemedial.correctIndex
                              ? '✓ Chính xác! Em đã hiểu rất vững rồi!'
                              : '✗ Vẫn hơi nhầm một chút, xem lại giải thích rồi thử lại nhé:'}
                          </p>
                          <p className="mt-1 font-medium text-slate-700">{activeRemedial.explanation}</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                          {remedialSelected !== activeRemedial.correctIndex && (
                            <button
                              type="button"
                              onClick={handleRetryRemedial}
                              className="btn-bouncy inline-flex items-center gap-1.5 rounded-xl border border-[#ff7c00] bg-white px-4 py-2 text-xs sm:text-sm font-bold text-[#ff7c00] cursor-pointer"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              <span>Làm lại câu này</span>
                            </button>
                          )}
                          {remedialIdx < 2 && (
                            <button
                              type="button"
                              onClick={() => handleSelectRemedialTab(remedialIdx + 1)}
                              className="btn-bouncy inline-flex items-center gap-1.5 rounded-xl bg-[#0a6962] px-4 py-2 text-xs sm:text-sm font-bold text-white cursor-pointer"
                            >
                              <span>Sang bài bổ trợ {remedialIdx + 2}</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </motion.section>
        )}
      </main>
    </div>
  );
};
