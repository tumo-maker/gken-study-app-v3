import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { QuestionId, AnswerRecord, ExamResultSummary, FieldId, FieldStats } from '@/types'

interface ProgressState {
  version: 1
  contentVersion: string
  answers: Record<QuestionId, AnswerRecord[]>
  wrongIds: QuestionId[]
  fieldStats: Record<FieldId, FieldStats>
  examResults: ExamResultSummary[]

  recordAnswer: (qid: QuestionId, chosen: number, correct: boolean, fieldId: FieldId) => void
  clearWrong: (qid: QuestionId) => void
  addExamResult: (result: ExamResultSummary) => void
  resetAll: () => void
  gcUnknownIds: (knownIds: Set<QuestionId>) => void
}

const MAX_ANSWERS_PER_Q = 5
const MAX_EXAM_RESULTS = 20

const INITIAL_STATE = {
  version: 1 as const,
  contentVersion: '',
  answers: {},
  wrongIds: [],
  fieldStats: {} as Record<FieldId, FieldStats>,
  examResults: [],
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set) => ({
      ...INITIAL_STATE,

      recordAnswer(qid, chosen, correct, fieldId) {
        set((s) => {
          const prev = s.answers[qid] ?? []
          const next = [...prev, { chosen, correct, at: Date.now() }].slice(-MAX_ANSWERS_PER_Q)

          const prevStats = s.fieldStats[fieldId] ?? { attempted: 0, correct: 0 }
          const nextStats: FieldStats = {
            attempted: prevStats.attempted + 1,
            correct: prevStats.correct + (correct ? 1 : 0),
          }

          let wrongIds = s.wrongIds
          if (!correct && !wrongIds.includes(qid)) {
            wrongIds = [...wrongIds, qid]
          }

          return {
            answers: { ...s.answers, [qid]: next },
            fieldStats: { ...s.fieldStats, [fieldId]: nextStats },
            wrongIds,
          }
        })
      },

      clearWrong(qid) {
        set((s) => ({ wrongIds: s.wrongIds.filter((id) => id !== qid) }))
      },

      addExamResult(result) {
        set((s) => ({
          examResults: [result, ...s.examResults].slice(0, MAX_EXAM_RESULTS),
        }))
      },

      gcUnknownIds(knownIds) {
        set((s) => ({
          wrongIds: s.wrongIds.filter((id) => knownIds.has(id)),
          answers: Object.fromEntries(
            Object.entries(s.answers).filter(([id]) => knownIds.has(id))
          ),
        }))
      },

      resetAll() {
        set(INITIAL_STATE)
      },
    }),
    {
      name: 'gken.progress',
      storage: createJSONStorage(() => localStorage),
      version: 1,
      migrate(persistedState, version) {
        if (version === 0) return { ...INITIAL_STATE, ...(persistedState as object) }
        return persistedState as ProgressState
      },
      // DEF-007 MAJOR-2: 水和前にスキーマ検証・正規化（構築時自動水和・手動 rehydrate の両方で実行）
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<ProgressState>
        const wrongIds = Array.isArray(p.wrongIds) ? p.wrongIds : []
        const fieldStats =
          p.fieldStats !== null &&
          typeof p.fieldStats === 'object' &&
          !Array.isArray(p.fieldStats)
            ? p.fieldStats
            : ({} as Record<string, never>)
        return { ...current, ...p, wrongIds, fieldStats }
      },
    }
  )
)
