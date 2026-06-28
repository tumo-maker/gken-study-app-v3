import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import type { FieldId, Question, Choice } from '@/types'
import { ALL_QUESTIONS, MANIFEST } from '@/content'
import { buildPractice } from '@/services/practiceBuilder'
import { shuffleChoices } from '@/services/shuffle'
import { useProgressStore } from '@/stores/progressStore'
import { Button, ChoiceList, EmptyState, Feedback, ProgressBar, FieldBadge } from '@/components'
import styles from './Practice.module.css'

const SESSION_COUNTS = [5, 10, 20] as const

type Phase =
  | { kind: 'field-select' }
  | { kind: 'count-select'; fieldId: FieldId }
  | {
      kind: 'session'
      fieldId: FieldId
      questions: Question[]
      shuffled: Choice[][]
      idx: number
      selected: number | null
      answered: boolean
      results: boolean[]
    }
  | { kind: 'complete'; fieldId: FieldId; correct: number; total: number }

const VALID_FIELD_IDS = new Set(
  MANIFEST.fields.filter((f) => f.questionCount > 0).map((f) => f.id)
)

function parseFieldParam(raw: string | null): FieldId | null {
  if (raw !== null && VALID_FIELD_IDS.has(raw as FieldId)) return raw as FieldId
  return null
}

export default function Practice() {
  const [searchParams] = useSearchParams()
  const initialFieldId = parseFieldParam(searchParams.get('field'))
  const [phase, setPhase] = useState<Phase>(
    initialFieldId
      ? { kind: 'count-select', fieldId: initialFieldId }
      : { kind: 'field-select' }
  )
  const navigate = useNavigate()
  const recordAnswer = useProgressStore((s) => s.recordAnswer)

  const availableFields = MANIFEST.fields.filter((f) => f.questionCount > 0)

  if (phase.kind === 'field-select') {
    if (availableFields.length === 0) {
      return (
        <EmptyState
          title="演習できる問題がありません"
          description="コンテンツの読み込みに失敗したか、まだ問題が登録されていません。"
          action={<Link to="/">トップへ戻る</Link>}
        />
      )
    }
    return (
      <div className={styles.page}>
        <h1 className={styles.heading}>分野を選んで演習を始める</h1>
        <div className={styles.fieldGrid}>
          {availableFields.map((field) => (
            <button
              key={field.id}
              className={styles.fieldCard}
              onClick={() => setPhase({ kind: 'count-select', fieldId: field.id })}
            >
              <span className={styles.fieldName}>{field.name}</span>
              <span className={styles.fieldCount}>{field.questionCount}問</span>
            </button>
          ))}
        </div>
      </div>
    )
  }

  if (phase.kind === 'count-select') {
    const { fieldId } = phase
    return (
      <div className={styles.page}>
        <button
          className={styles.backLink}
          onClick={() => setPhase({ kind: 'field-select' })}
        >
          ← 分野選択へ戻る
        </button>
        <h1 className={styles.heading}>問題数を選んでください</h1>
        <div className={styles.countButtons}>
          {SESSION_COUNTS.map((n) => (
            <Button
              key={n}
              onClick={() => {
                const questions = buildPractice(ALL_QUESTIONS, fieldId, n)
                const shuffled = questions.map((q) => shuffleChoices(q).shuffled)
                setPhase({
                  kind: 'session',
                  fieldId,
                  questions,
                  shuffled,
                  idx: 0,
                  selected: null,
                  answered: false,
                  results: [],
                })
              }}
            >
              {n}問
            </Button>
          ))}
        </div>
      </div>
    )
  }

  if (phase.kind === 'session') {
    const sp = phase
    const { questions, shuffled, idx, selected, answered, results } = sp
    const q = questions[idx]
    const choices = shuffled[idx]
    const isLast = idx === questions.length - 1

    const submitAnswer = () => {
      if (selected === null) return
      const correct = choices[selected].isCorrect
      recordAnswer(q.id, selected, correct, q.fieldId)
      setPhase({ ...sp, answered: true, results: [...results, correct] })
    }

    const goNext = () => {
      if (isLast) {
        const correct = [...results].filter(Boolean).length
        setPhase({ kind: 'complete', fieldId: sp.fieldId, correct, total: questions.length })
      } else {
        setPhase({ ...sp, idx: idx + 1, selected: null, answered: false })
      }
    }

    const exitSession = () => {
      if (results.length === 0) {
        setPhase({ kind: 'field-select' })
        return
      }
      const correct = results.filter(Boolean).length
      setPhase({ kind: 'complete', fieldId: sp.fieldId, correct, total: results.length })
    }

    return (
      <div className={styles.page}>
        <div className={styles.sessionHeader}>
          <FieldBadge fieldId={q.fieldId} />
          <ProgressBar
            value={idx + 1}
            max={questions.length}
          />
          <Button variant="ghost" size="sm" onClick={exitSession}>
            分野を変える
          </Button>
        </div>

        <p className={styles.stem}>{q.stem}</p>

        <ChoiceList
          choices={choices}
          selectedIndex={selected}
          answered={answered}
          onSelect={(i) => {
            if (!answered) setPhase({ ...sp, selected: i })
          }}
        />

        {!answered && (
          <div className={styles.actions}>
            <Button onClick={submitAnswer} disabled={selected === null}>
              解答する
            </Button>
          </div>
        )}

        {answered && (
          <div className={styles.feedback}>
            <Feedback correct={choices[selected!].isCorrect} />
            <ul className={styles.explanations}>
              {choices.map((c, i) => (
                <li
                  key={i}
                  className={[
                    styles.explanation,
                    c.isCorrect ? styles.explanationCorrect : styles.explanationIncorrect,
                  ].join(' ')}
                >
                  <div className={styles.explanationHeader}>
                    <span className={styles.choiceText}>{c.text}</span>
                    <div className={styles.explanationBadges}>
                      <span className={styles.explanationLabel}>
                        {c.isCorrect ? '○ 正解' : '誤り'}
                      </span>
                      {i === selected && (
                        <span className={styles.myAnswerBadge}>あなたの解答</span>
                      )}
                    </div>
                  </div>
                  <p className={styles.explanationText}>{c.explanation}</p>
                </li>
              ))}
            </ul>
            {q.prerequisite && (
              <div className={styles.prerequisiteBlock}>
                <span className={styles.metaLabel}>前提知識</span>
                <p className={styles.metaText}>{q.prerequisite}</p>
              </div>
            )}
            {q.fieldContext && (
              <div className={styles.fieldContextBlock}>
                <span className={styles.metaLabel}>分野の位置づけ</span>
                <p className={styles.metaText}>{q.fieldContext}</p>
              </div>
            )}
            <div className={styles.actions}>
              <Button onClick={goNext}>{isLast ? '結果を見る' : '次の問題'}</Button>
            </div>
          </div>
        )}
      </div>
    )
  }

  // complete
  const { correct, total, fieldId: completedFieldId } = phase
  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>演習完了</h1>
      <p className={styles.score}>
        {correct}/{total}問 正解
      </p>
      <div className={styles.nextActions}>
        <Button onClick={() => setPhase({ kind: 'count-select', fieldId: completedFieldId })}>
          この分野をもっと演習
        </Button>
        <Button variant="secondary" onClick={() => setPhase({ kind: 'field-select' })}>
          別の分野を演習
        </Button>
        <Button variant="secondary" onClick={() => navigate('/dashboard')}>
          ダッシュボードを見る
        </Button>
        <Button variant="secondary" onClick={() => navigate('/review')}>
          誤答を復習する
        </Button>
      </div>
    </div>
  )
}
