/* 共有型定義（DESIGN.md §3・ADR-003） */

export type FieldId =
  | 'ai-overview'
  | 'ai-trends'
  | 'ml-overview'
  | 'dl-overview'
  | 'dl-techniques'
  | 'dl-applications'
  | 'ai-society'
  | 'math-stats'
  | 'ai-law'
  | 'ai-ethics';

export interface Choice {
  text: string;
  explanation: string;
  isCorrect: boolean;
}

/** ADR-003 スキーマ（コンテンツ静的JSON） */
export interface Question {
  id: string;
  fieldId: FieldId;
  difficulty: 'easy' | 'medium' | 'hard';
  stem: string;
  choices: Choice[];
  prerequisite?: string;
  fieldContext?: string;
}

/** シャッフル後の表示用 Question — 正解は isCorrect で判定（位置でない） */
export interface DisplayQuestion extends Question {
  displayChoices: Choice[];
}

export type QuestionId = string;

export interface AnswerRecord {
  chosen: number;
  correct: boolean;
  at: number;
}

export interface ExamResultSummary {
  at: number;
  total: number;
  correct: number;
  byField: Record<FieldId, { correct: number; total: number }>;
}

export interface FieldStats {
  attempted: number;
  correct: number;
}

export interface FieldMastery {
  fieldId: FieldId;
  attempted: number;
  correct: number;
  rate: number;
}

export interface ScoreResult {
  total: number;
  correct: number;
  rate: number;
  byField: Partial<Record<FieldId, { correct: number; total: number }>>;
}

/** manifest.json の型（コンテンツスキーマ） */
export interface ContentManifest {
  version: string;
  knowledgeBaseDate: string;
  fields: {
    id: FieldId;
    name: string;
    questionCount: number;
  }[];
  totalQuestions: number;
}
