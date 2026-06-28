import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useExamStore } from '@/stores/examStore'
import { useProgressStore } from '@/stores/progressStore'
import { MANIFEST } from '@/content'
import { PASS_MARK, PASS_MARK_LABEL } from '@/services/scoring'
import { Button } from '@/components'
import type { ExamResultSummary, FieldId } from '@/types'
import styles from './ExamResult.module.css'

const ALL_FIELD_IDS: FieldId[] = [
  'ai-overview', 'ai-trends', 'ml-overview', 'dl-overview', 'dl-techniques',
  'dl-applications', 'ai-society', 'math-stats', 'ai-law', 'ai-ethics',
]

export default function ExamResult() {
  const navigate = useNavigate()
  const result = useExamStore((s) => s.result)
  const addExamResult = useProgressStore((s) => s.addExamResult)
  const recordAnswer = useProgressStore((s) => s.recordAnswer)

  useEffect(() => {
    const store = useExamStore.getState()
    if (!store.result) {
      navigate('/exam')
      return
    }
    if (store.resultSaved) return
    const { result: r, questions, answers, shuffledChoiceOrders } = store
    const summary: ExamResultSummary = {
      at: Date.now(),
      total: r.total,
      correct: r.correct,
      byField: Object.fromEntries(
        ALL_FIELD_IDS.map((id) => [id, r.byField[id] ?? { correct: 0, total: 0 }])
      ) as Record<FieldId, { correct: number; total: number }>,
    }
    addExamResult(summary)
    // DEF-006: 各問の解答を progressStore に記録し wrongIds/fieldStats を更新する
    questions.forEach((q, i) => {
      const displayIdx = answers[i]
      if (displayIdx === null) return
      const order = shuffledChoiceOrders[i]
      const originalIdx = order[displayIdx]
      const correct = q.choices[originalIdx]?.isCorrect === true
      recordAnswer(q.id, displayIdx, correct, q.fieldId)
    })
    store.markResultSaved()
  }, [navigate, addExamResult, recordAnswer])

  if (!result) return null

  const percent = Math.round(result.rate * 100)
  const passed = result.rate >= PASS_MARK

  const fieldNameMap: Record<string, string> = {}
  for (const f of MANIFEST.fields) {
    fieldNameMap[f.id] = f.name
  }

  const fieldBreakdown = Object.entries(result.byField)
    .filter(([, v]) => v.total > 0)
    .map(([id, v]) => ({
      id,
      name: fieldNameMap[id] ?? id,
      correct: v.correct,
      total: v.total,
      rate: v.correct / v.total,
      percent: Math.round((v.correct / v.total) * 100),
    }))
    .sort((a, b) => a.rate - b.rate)

  // All fields below PASS_MARK are considered weak (§4.4 shows multiple weak fields)
  const weakFieldIds = new Set(
    fieldBreakdown.filter((f) => f.rate < PASS_MARK).map((f) => f.id)
  )

  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>模擬試験 採点結果</h1>

      <section className={styles.scoreSection} aria-label="総合スコア">
        <p className={styles.scoreMain}>
          {result.correct}問正解 / {result.total}問中（{percent}%）
        </p>
        <p className={styles.passMark}>{PASS_MARK_LABEL}</p>
        <p className={styles.message}>
          {passed
            ? '目標に到達しました！さらに強化しましょう。'
            : 'まだ未達です。引き続き学習を続けましょう。'}
        </p>
      </section>

      <section className={styles.fieldSection} aria-label="分野別到達度">
        <h2 className={styles.sectionHeading}>分野別スコア</h2>
        <ul className={styles.fieldList}>
          {fieldBreakdown.map((f) => {
            const isWeak = weakFieldIds.has(f.id)
            return (
              <li
                key={f.id}
                className={[styles.fieldRow, isWeak ? styles.weakRow : ''].filter(Boolean).join(' ')}
                aria-label={isWeak ? `${f.name}（弱点分野）` : f.name}
              >
                <span className={styles.fieldName}>{f.name}</span>
                <span className={styles.fieldStats}>{f.percent}%（{f.correct}/{f.total}）</span>
              </li>
            )
          })}
        </ul>
      </section>

      <div className={styles.actions}>
        <Button variant="primary" size="lg" onClick={() => navigate('/review')}>
          誤答を復習する
        </Button>
        <Button variant="secondary" size="md" onClick={() => navigate('/dashboard')}>
          習熟度を見る
        </Button>
        <Button variant="secondary" size="md" onClick={() => navigate('/exam')}>
          新しい模試を始める
        </Button>
        <Button variant="ghost" size="md" onClick={() => navigate('/')}>
          ホームへ戻る
        </Button>
      </div>
    </div>
  )
}
