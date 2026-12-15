export type QuestionType = 'mcq' | 'true-false' | 'essay';

export interface RemedialQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface TrueFalseStatement {
  key: 'a' | 'b' | 'c' | 'd';
  text: string;
  isTrue: boolean;
  reason: string;
}

export interface EssayChecklistItem {
  id: string;
  label: string;
  keywords: string[];
}

export interface ClimateTableVisual {
  kind: 'climate-table';
  title: string;
  months: number[];
  temps: number[];
  rains: number[];
}

export interface SpreadsheetVisual {
  kind: 'spreadsheet';
  title?: string;
  formulaBar?: { cell: string; value: string };
  headers: string[];
  rows: Array<{ rowNum: number; cells: string[] }>;
}

export interface ExcelLabelsVisual {
  kind: 'excel-labels';
  checked: string[];
  allOptions: string[];
}

export type QuestionVisualData =
  | ClimateTableVisual
  | SpreadsheetVisual
  | ExcelLabelsVisual;

export interface Question {
  id: string;
  sectionLabel: string; // e.g., "Phần I · Trắc nghiệm", "Phần II · Tự luận", "Phần B · Đúng / Sai"
  sectionId: string; // e.g., "mcq", "tf", "essay"
  numberLabel: string; // e.g., "Câu 1"
  type: QuestionType;
  prompt: string;
  subPrompts?: string[]; // Optional bullet/sub-items for structured essays (a, b, c)
  visual?: QuestionVisualData;
  figure?: string; // Hình vẽ SVG (nội dung do giáo viên soạn, đáng tin cậy)
  // For MCQ:
  options?: [string, string, string, string];
  correctIndex?: number;
  // For True/False:
  statements?: TrueFalseStatement[];
  // For Essay:
  sampleAnswer?: string[]; // Structured model answer lines/paragraphs
  keyPoints?: EssayChecklistItem[]; // Checklist for student self-check + auto keyword hints
  placeholder?: string;
  // Common explanation & 3 remedial questions:
  explanation: string;
  memoryTip: string;
  remedialQuestions: [RemedialQuestion, RemedialQuestion, RemedialQuestion];
}

export interface StudyNoteCard {
  id: string;
  lesson: string;
  title: string;
  highlightSummary: string;
  keyPoints: string[];
  formulaOrFact?: string;
  capybaraTip: string;
  accentColor: 'teal' | 'orange' | 'sky' | 'violet';
}

export interface SubjectSectionFilter {
  id: string;
  label: string;
}

export interface SubjectData {
  id: string;
  name: string;
  shortName: string;
  groupName: string; // e.g., "Lịch sử & Địa lí 8", "Khoa học tự nhiên 8", "Tin học 8", "Môn học khác"
  subtitle: string;
  curriculumSource: string; // e.g., "Đề cương ôn tập · Kết nối tri thức"
  accentHex: string;
  gradientClass: string;
  iconName: 'globe' | 'scroll' | 'flask' | 'laptop' | 'wrench' | 'heart' | 'book' | 'calculator';
  isOfficialOutline: boolean;
  sections: SubjectSectionFilter[];
  questions: Question[];
  studyNotes: StudyNoteCard[];
  examTips: string[];
}

export interface CertificateRecord {
  id: string;
  studentName: string;
  subjectId: string;
  subjectName: string;
  score: number;
  total: number;
  percentage: number;
  rankLabel: string;
  praiseMessage: string;
  dateStr: string;
  remedialCompleted: number;
}

export interface SubjectBestScore {
  bestScore: number;
  total: number;
  bestPercentage: number;
  attempts: number;
  lastDate: string;
}
