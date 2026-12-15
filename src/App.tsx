import { useEffect, useState } from 'react';
import { SUBJECTS } from './data/subjects';
import { CertificateRecord, SubjectBestScore, SubjectData } from './types';
import { ChillBackground } from './components/ChillBackground';
import { WelcomeScreen } from './components/WelcomeScreen';
import { HomeScreen } from './components/HomeScreen';
import { QuizScreen } from './components/QuizScreen';
import { ResultScreen } from './components/ResultScreen';
import { StudyNotebookModal } from './components/StudyNotebookModal';
import { soundManager } from './utils/sound';

const STORAGE_KEYS = {
  studentName: 'capybara_hk1_l8_student_name',
  bestScores: 'capybara_hk1_l8_best_scores',
  certificates: 'capybara_hk1_l8_certificates',
} as const;

type ScreenView = 'welcome' | 'home' | 'quiz' | 'result';

function buildCertificateMeta(studentName: string, subjectName: string, percentage: number): {
  rankLabel: string;
  praiseMessage: string;
} {
  if (percentage >= 90) {
    return {
      rankLabel: 'Xuất sắc',
      praiseMessage: `Phong độ đỉnh cao! ${studentName} đã làm chủ gần như trọn vẹn kiến thức môn ${subjectName}. Với sự chăm chỉ và tư duy sắc bén này, em hoàn toàn tự tin chinh phục điểm 9–10 trong kì thi cuối học kì I!`,
    };
  }
  if (percentage >= 80) {
    return {
      rankLabel: 'Giỏi',
      praiseMessage: `Rất đáng tự hào! ${studentName} nắm rất vững trọng tâm đề cương môn ${subjectName}. Hãy giữ vững tinh thần học tập nghiêm túc và chủ động này để bứt phá ngoạn mục trong kì thi sắp tới nhé!`,
    };
  }
  if (percentage >= 65) {
    return {
      rankLabel: 'Khá',
      praiseMessage: `Làm tốt lắm ${studentName} ơi! Em đã hoàn thành vững vàng phần lớn nội dung môn ${subjectName}. Xem lại thêm Sổ tay bí kíp Học trò chăm học ở một vài câu chưa đúng nữa là điểm tuyệt đối nằm gọn trong tầm tay!`,
    };
  }
  return {
    rankLabel: 'Đạt yêu cầu',
    praiseMessage: `Chúc mừng ${studentName} đã vượt qua mốc 50% và chính thức nhận Chứng nhận hoàn thành môn ${subjectName}! Sự kiên trì luyện tập hôm nay chính là nền tảng vững chắc giúp em tiến bộ vượt bậc mỗi ngày!`,
  };
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [studentName, setStudentName] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.studentName) || '';
    } catch {
      return '';
    }
  });

  const [view, setView] = useState<ScreenView>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.studentName);
      return saved && saved.trim().length > 0 ? 'home' : 'welcome';
    } catch {
      return 'welcome';
    }
  });

  const [activeSubject, setActiveSubject] = useState<SubjectData>(SUBJECTS[0]);
  const [quizSessionKey, setQuizSessionKey] = useState<number>(1);

  const [bestScores, setBestScores] = useState<Record<string, SubjectBestScore>>(() =>
    loadJson<Record<string, SubjectBestScore>>(STORAGE_KEYS.bestScores, {})
  );

  const [certificates, setCertificates] = useState<CertificateRecord[]>(() =>
    loadJson<CertificateRecord[]>(STORAGE_KEYS.certificates, [])
  );

  const [lastResult, setLastResult] = useState<{
    subject: SubjectData;
    sectionLabel: string;
    score: number;
    total: number;
    remedialCompleted: number;
    certificate: CertificateRecord | null;
  } | null>(null);

  const [notebookOpen, setNotebookOpen] = useState<boolean>(false);
  const [notebookSubjectId, setNotebookSubjectId] = useState<string | undefined>(undefined);

  const [musicOn, setMusicOn] = useState<boolean>(false);
  const [sfxOn, setSfxOn] = useState<boolean>(true);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.bestScores, JSON.stringify(bestScores));
    } catch {
      // ignore quota errors
    }
  }, [bestScores]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.certificates, JSON.stringify(certificates));
    } catch {
      // ignore quota errors
    }
  }, [certificates]);

  const handleToggleMusic = () => {
    const next = soundManager.toggleMusic();
    setMusicOn(next);
  };

  const handleToggleSfx = () => {
    const next = soundManager.toggleSfx();
    setSfxOn(next);
  };

  const handleStartWithName = (name: string) => {
    setStudentName(name);
    try {
      localStorage.setItem(STORAGE_KEYS.studentName, name);
    } catch {
      // ignore storage errors
    }
    setView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectSubject = (subject: SubjectData) => {
    setActiveSubject(subject);
    setQuizSessionKey((k) => k + 1);
    setView('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenNotebook = (subjectId?: string) => {
    setNotebookSubjectId(subjectId || activeSubject.id);
    setNotebookOpen(true);
  };

  const handleQuizComplete = (res: {
    subject: SubjectData;
    sectionLabel: string;
    score: number;
    total: number;
    remedialCompleted: number;
  }) => {
    const percentage = res.total > 0 ? Math.round((res.score / res.total) * 100) : 0;
    const today = new Date().toLocaleDateString('vi-VN');

    // Update best score for subject
    setBestScores((prev) => {
      const existing = prev[res.subject.id];
      const shouldUpdateBest = !existing || percentage >= existing.bestPercentage;
      return {
        ...prev,
        [res.subject.id]: {
          bestScore: shouldUpdateBest ? res.score : existing.bestScore,
          total: shouldUpdateBest ? res.total : existing.total,
          bestPercentage: shouldUpdateBest ? percentage : existing.bestPercentage,
          attempts: (existing?.attempts || 0) + 1,
          lastDate: today,
        },
      };
    });

    // Issue professional certificate when >= 50%
    let newCert: CertificateRecord | null = null;
    if (percentage >= 50) {
      const meta = buildCertificateMeta(studentName, res.subject.name, percentage);
      newCert = {
        id: `${res.subject.id}-${Date.now()}`,
        studentName,
        subjectId: res.subject.id,
        subjectName: res.subject.name,
        score: res.score,
        total: res.total,
        percentage,
        rankLabel: meta.rankLabel,
        praiseMessage: meta.praiseMessage,
        dateStr: today,
        remedialCompleted: res.remedialCompleted,
      };

      setCertificates((prev) => {
        // Keep newest certificate per subject at top (or replace if higher/newer)
        const filtered = prev.filter((c) => c.subjectId !== res.subject.id);
        return [newCert!, ...filtered];
      });
    }

    setLastResult({
      ...res,
      certificate: newCert,
    });
    setView('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen">
      <ChillBackground />

      {view === 'welcome' && (
        <WelcomeScreen
          initialName={studentName}
          onStart={handleStartWithName}
          musicOn={musicOn}
          sfxOn={sfxOn}
          onToggleMusic={handleToggleMusic}
          onToggleSfx={handleToggleSfx}
        />
      )}

      {view === 'home' && (
        <HomeScreen
          studentName={studentName}
          onEditName={() => setView('welcome')}
          onSelectSubject={handleSelectSubject}
          onOpenNotebook={handleOpenNotebook}
          bestScores={bestScores}
          certificates={certificates}
          musicOn={musicOn}
          sfxOn={sfxOn}
          onToggleMusic={handleToggleMusic}
          onToggleSfx={handleToggleSfx}
        />
      )}

      {view === 'quiz' && (
        <QuizScreen
          key={`${activeSubject.id}-${quizSessionKey}`}
          subject={activeSubject}
          studentName={studentName}
          onGoHome={() => {
            setView('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenNotebook={(id) => handleOpenNotebook(id)}
          onComplete={handleQuizComplete}
          musicOn={musicOn}
          sfxOn={sfxOn}
          onToggleMusic={handleToggleMusic}
          onToggleSfx={handleToggleSfx}
        />
      )}

      {view === 'result' && lastResult && (
        <ResultScreen
          studentName={studentName}
          subject={lastResult.subject}
          sectionLabel={lastResult.sectionLabel}
          score={lastResult.score}
          total={lastResult.total}
          remedialCompleted={lastResult.remedialCompleted}
          certificate={lastResult.certificate}
          onRetry={() => {
            setQuizSessionKey((k) => k + 1);
            setView('quiz');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onGoHome={() => {
            setView('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenNotebook={(id) => handleOpenNotebook(id)}
        />
      )}

      <StudyNotebookModal
        isOpen={notebookOpen}
        initialSubjectId={notebookSubjectId}
        onClose={() => setNotebookOpen(false)}
      />
    </div>
  );
}
