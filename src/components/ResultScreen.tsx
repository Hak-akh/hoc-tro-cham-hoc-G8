import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { RotateCcw, Home, Download, Printer, Award, BookOpen, Sparkles } from 'lucide-react';
import { CertificateRecord, SubjectData } from '../types';
import { CapybaraAvatar } from './CapybaraAvatar';
import { ConfettiCanvas } from './ConfettiCanvas';
import { downloadCertificatePng } from '../utils/certificateCanvas';
import { soundManager } from '../utils/sound';

interface ResultScreenProps {
  studentName: string;
  subject: SubjectData;
  sectionLabel: string;
  score: number;
  total: number;
  remedialCompleted: number;
  certificate: CertificateRecord | null;
  onRetry: () => void;
  onGoHome: () => void;
  onOpenNotebook: (subjectId: string) => void;
}

export const ResultScreen: React.FC<ResultScreenProps> = ({
  studentName,
  subject,
  sectionLabel,
  score,
  total,
  remedialCompleted,
  certificate,
  onRetry,
  onGoHome,
  onOpenNotebook,
}) => {
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
  const passedCertificate = percentage >= 50;

  useEffect(() => {
    if (passedCertificate) {
      soundManager.playFanfare();
    } else {
      soundManager.playClick();
    }
  }, [passedCertificate]);

  return (
    <div className="min-h-screen flex flex-col">
      <ConfettiCanvas active={passedCertificate} intensity={percentage >= 80 ? 'high' : 'normal'} />

      {/* Vivid Rainbow Top Ribbon */}
      <div className="h-1.5 w-full rainbow-vivid no-print" aria-hidden="true" />

      <main className="mx-auto flex-1 w-full max-w-4xl px-4 py-8 sm:px-6 space-y-8">
        {/* Main Result Summary Card */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="sketchnote-card p-6 sm:p-9 text-center no-print"
        >
          <div className="mx-auto flex h-32 w-32 items-center justify-center rounded-3xl overflow-hidden rainbow-border-frame p-1">
            <CapybaraAvatar
              pose={passedCertificate ? 'graduate' : 'thinking'}
              alt="Học trò chăm học chúc mừng kết quả ôn tập"
              className="h-full w-full rounded-2xl"
            />
          </div>

          <p className="mt-4 text-xs sm:text-sm font-bold text-[#ff7c00]">
            {subject.name} · {sectionLabel} · Bản quyền: Đề Thám School - From teachers with love
          </p>

          <h1 className="mt-2 text-2xl sm:text-4xl font-bold text-[#0a6962] [text-wrap:balance]">
            Chúc mừng {studentName} đã hoàn thành!
          </h1>

          {/* Final Score Display */}
          <div className="mt-6 inline-flex flex-wrap items-center justify-center gap-6 rounded-2xl border border-[#0a6962]/20 bg-teal-50/45 px-7 py-4">
            <div>
              <p className="text-xs font-bold text-slate-500">Điểm số cuối cùng</p>
              <p className="mt-0.5 text-3xl sm:text-4xl font-bold font-mono tabular-nums text-[#0a6962]">
                {score}/{total}
              </p>
            </div>
            <div className="h-10 w-px bg-slate-200 hidden sm:block" aria-hidden="true" />
            <div>
              <p className="text-xs font-bold text-slate-500">Tỉ lệ chính xác</p>
              <p className="mt-0.5 text-3xl sm:text-4xl font-bold font-mono tabular-nums text-[#ff7c00]">
                {percentage}%
              </p>
            </div>
            {remedialCompleted > 0 && (
              <>
                <div className="h-10 w-px bg-slate-200 hidden sm:block" aria-hidden="true" />
                <div>
                  <p className="text-xs font-bold text-slate-500">Bài bổ trợ đã chinh phục</p>
                  <p className="mt-0.5 text-2xl sm:text-3xl font-bold font-mono tabular-nums text-violet-700">
                    +{remedialCompleted}
                  </p>
                </div>
              </>
            )}
          </div>

          {!passedCertificate && (
            <div className="mx-auto mt-6 max-w-xl sticky-note p-5 pt-6 text-left">
              <div className="flex items-center gap-2 text-sm sm:text-base font-bold text-[#c25900]">
                <Sparkles className="h-5 w-5 text-[#ff7c00]" />
                <span>Lời nhắn động viên từ Học trò chăm học</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                {studentName} đã rất cố gắng hoàn thành bài ôn tập! Chỉ cần đạt từ <strong>50% trở lên</strong> là em sẽ mở khóa ngay <strong>Giấy chứng nhận thành tích chuyên nghiệp</strong>. Hãy mở Sổ tay bí kíp ôn lại 3 phút rồi làm lại để chinh phục điểm cao nhé!
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                onRetry();
              }}
              className="btn-bouncy inline-flex items-center gap-2 rounded-2xl bg-[#ff7c00] px-6 py-3.5 text-sm sm:text-base font-bold text-white shadow-sm hover:bg-[#eb7000] whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Làm lại từ đầu</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                onOpenNotebook(subject.id);
              }}
              className="btn-bouncy inline-flex items-center gap-2 rounded-2xl border-2 border-[#0a6962]/30 bg-white px-5 py-3.5 text-sm sm:text-base font-bold text-[#0a6962] hover:bg-teal-50 whitespace-nowrap cursor-pointer"
            >
              <BookOpen className="h-4 w-4" />
              <span>Xem Sổ tay bí kíp</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                onGoHome();
              }}
              className="btn-bouncy inline-flex items-center gap-2 rounded-2xl border-2 border-slate-200 bg-white px-5 py-3.5 text-sm sm:text-base font-bold text-slate-700 hover:border-[#0a6962]/40 whitespace-nowrap cursor-pointer"
            >
              <Home className="h-4 w-4" />
              <span>Về trang chủ</span>
            </button>
          </div>
        </motion.section>

        {/* PROFESSIONAL CAPYBARA CERTIFICATE (>= 50%) */}
        {passedCertificate && certificate && (
          <motion.section
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, delay: 0.12 }}
            className="space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 no-print">
              <div className="flex items-center gap-2 text-[#0a6962]">
                <Award className="h-6 w-6 text-[#ff7c00]" />
                <h2 className="text-xl font-bold">
                  Giấy chứng nhận thành tích của {studentName}
                </h2>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    downloadCertificatePng(certificate);
                  }}
                  className="btn-bouncy inline-flex items-center gap-2 rounded-2xl bg-[#0a6962] px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-[#08544e] whitespace-nowrap cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  <span>Tải ảnh Chứng nhận (PNG)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    window.print();
                  }}
                  className="btn-bouncy inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-700 hover:border-[#0a6962] whitespace-nowrap cursor-pointer"
                >
                  <Printer className="h-4 w-4" />
                  <span>In chứng nhận</span>
                </button>
              </div>
            </div>

            {/* Printable & Visual Certificate Frame */}
            <div className="rainbow-border-frame rounded-2xl p-2 sm:p-3 bg-white shadow-lg">
              <div className="rounded-xl border-2 border-[#0a6962] bg-[#fdfcf8] p-6 sm:p-10 text-center relative overflow-hidden">
                <p className="text-xs sm:text-sm font-bold tracking-wider text-[#0a6962]">
                  CHƯƠNG TRÌNH ÔN TẬP KIỂM TRA CUỐI HỌC KÌ I · LỚP 8
                </p>

                <h3 className="mt-2 text-2xl sm:text-4xl font-bold text-[#ff7c00]">
                  GIẤY CHỨNG NHẬN THÀNH TÍCH
                </h3>

                <div className="mx-auto my-4 h-1 w-44 rounded-full rainbow-vivid" />

                <p className="text-sm sm:text-base font-semibold text-slate-600">
                  Trân trọng khen ngợi và chúc mừng học sinh:
                </p>

                <p className="mt-2 text-3xl sm:text-5xl font-bold text-[#0a6962]">
                  {certificate.studentName}
                </p>

                <p className="mt-4 text-sm sm:text-lg font-semibold text-slate-700">
                  Đã hoàn thành xuất sắc chương trình ôn tập môn{' '}
                  <strong className="text-[#0a6962]">{certificate.subjectName}</strong>
                </p>

                <div className="mx-auto mt-5 inline-flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-[#0a6962]/30 bg-teal-50/70 px-6 py-3 text-sm sm:text-base font-bold text-[#0a6962] font-mono tabular-nums">
                  <span>Kết quả: {certificate.score}/{certificate.total} câu ({certificate.percentage}%)</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-sans text-[#c25900]">Xếp loại: {certificate.rankLabel}</span>
                </div>

                <p className="mx-auto mt-5 max-w-2xl text-sm sm:text-base italic leading-relaxed text-slate-700">
                  "{certificate.praiseMessage}"
                </p>

                {/* Bottom Seal + Signature */}
                <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-6 border-t border-slate-200/80 pt-6 px-2 sm:px-6">
                  <div className="flex items-center gap-3">
                    <CapybaraAvatar
                      pose="graduate"
                      alt="Con dấu vinh danh Học trò chăm học"
                      className="h-20 w-20 rounded-full border-2 border-[#ff7c00]"
                    />
                    <div className="text-left">
                      <p className="text-xs font-bold text-[#ff7c00]">HUY HIỆU VINH DANH</p>
                      <p className="text-sm font-bold text-[#0a6962]">Học trò chăm học</p>
                      <p className="text-xs text-slate-500">Bộ sách Kết nối tri thức</p>
                    </div>
                  </div>

                  <div className="text-center sm:text-right">
                    <p className="text-xs font-semibold text-slate-500">
                      Ngày hoàn thành: {certificate.dateStr}
                    </p>
                    <p className="mt-2 text-lg font-bold text-[#0a6962]">
                      Bản quyền: Đề Thám School - From teachers with love
                    </p>
                    <p className="text-xs font-semibold text-[#ff7c00]">
                      Xác nhận hoàn thành ôn tập HK1
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.section>
        )}
      </main>
    </div>
  );
};
