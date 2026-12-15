import { SubjectData } from '../types';
import { diaLiData } from './diaLiData';
import { lichSuData } from './lichSuData';
import { khtnData } from './khtnData';
import { tinHocData } from './tinHocData';
import { tiengAnhData } from './tiengAnhData';
import { congNgheData, gdcdData } from './otherSubjectsData';
import { EXTRA, toanData, nguVanData } from './extras';

const merge = (base: SubjectData, key: string): SubjectData => {
  const ex = EXTRA[key];
  if (!ex) return base;
  const qs = [...ex.questions, ...base.questions];
  const theory = ex.sections.filter((x: any) => x.id === 'theory');
  const others = ex.sections.filter((x: any) => x.id !== 'theory');
  return {
    ...base,
    questions: [...ex.questions.filter((q: any) => q.sectionId === 'theory'), ...base.questions, ...ex.questions.filter((q: any) => q.sectionId !== 'theory')],
    studyNotes: [...ex.studyNotes, ...base.studyNotes],
    examTips: [...ex.examTips, ...base.examTips],
    sections: [{ id: 'all', label: `Tất cả (${qs.length} câu)` }, ...theory, ...base.sections.filter((x) => x.id !== 'all'), ...others],
  };
};

export const SUBJECTS: SubjectData[] = [
  tiengAnhData,
  toanData as SubjectData,
  nguVanData as SubjectData,
  merge(diaLiData, 'diali'),
  merge(lichSuData, 'lichsu'),
  merge(khtnData, 'khtn'),
  tinHocData,
  merge(congNgheData, 'congnghe'),
  gdcdData,
];

export const getSubjectById = (id: string): SubjectData | undefined =>
  SUBJECTS.find((s) => s.id === id);
