import { create } from 'zustand'
import type { Question, ScoreResult } from '@/types'
import { scoreExam } from '@/services/scoring'

type ExamAnswer = number | null
type FlagSet = Set<number>

interface ExamSession {
  questions: Question[]
  shuffledChoiceOrders: number[][]
  currentIndex: number
  answers: ExamAnswer[]
  flags: FlagSet
  secondsLeft: number
  started: boolean
  submitted: boolean
  result: ScoreResult | null
  resultSaved: boolean
}

interface ExamStore extends ExamSession {
  startExam: (questions: Question[], shuffledOrders: number[][], durationSecs: number) => void
  goto: (index: number) => void
  toggleFlag: (index: number) => void
  answer: (index: number, choiceIndex: number) => void
  tick: () => void
  submit: () => ScoreResult
  markResultSaved: () => void
  reset: () => void
}

const EMPTY_SESSION: ExamSession = {
  questions: [],
  shuffledChoiceOrders: [],
  currentIndex: 0,
  answers: [],
  flags: new Set(),
  secondsLeft: 0,
  started: false,
  submitted: false,
  result: null,
  resultSaved: false,
}

export const useExamStore = create<ExamStore>()((set, get) => ({
  ...EMPTY_SESSION,

  startExam(questions, shuffledOrders, durationSecs) {
    set({
      questions,
      shuffledChoiceOrders: shuffledOrders,
      currentIndex: 0,
      answers: questions.map(() => null),
      flags: new Set(),
      secondsLeft: durationSecs,
      started: true,
      submitted: false,
      result: null,
      resultSaved: false,
    })
  },

  goto(index) {
    const { questions } = get()
    if (index >= 0 && index < questions.length) {
      set({ currentIndex: index })
    }
  },

  toggleFlag(index) {
    set((s) => {
      const next = new Set(s.flags)
      if (next.has(index)) next.delete(index)
      else next.add(index)
      return { flags: next }
    })
  },

  answer(index, choiceIndex) {
    set((s) => {
      const next = [...s.answers]
      next[index] = choiceIndex
      return { answers: next }
    })
  },

  tick() {
    set((s) => {
      if (s.secondsLeft <= 0 || s.submitted) return s
      return { secondsLeft: s.secondsLeft - 1 }
    })
  },

  submit() {
    const { questions, answers, shuffledChoiceOrders } = get()
    const result = scoreExam(questions, answers, shuffledChoiceOrders)
    set({ submitted: true, result })
    return result
  },

  markResultSaved() {
    set({ resultSaved: true })
  },

  reset() {
    set(EMPTY_SESSION)
  },
}))
