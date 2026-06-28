import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Question, Choice } from '@/types'
import { ALL_QUESTIONS, MANIFEST } from '@/content'
import { pickWrongQuestions } from '@/services/review'
import { shuffleChoices } from '@/services/shuffle'
import { computeMastery } from '@/services/mastery'
import { rankWeakFields } from '@/services/weakness'
import { useProgressStore } from '@/stores/progressStore'
import { Button, ChoiceList, EmptyState, Feedback } from '@/components'
import styles from './Review.module.css'

type Phase =
  | { kind: 'menu' }
  | {
      kind: 'session'
      questions: Question[]
      shuffled: Choice[][]
      idx: number
      selected: number | null
      answered: boolean
      masteredCount: number
    }
  | { kind: 'complete' }

export default function Review() {
  const [phase, setPhase] = useState<Phase>({ kind: 'menu' })

  const wrongIds = useProgressStore((s) => s.wrongIds)
  const fieldStats = useProgressStore((s) => s.fieldStats)
  const clearWrong = useProgressStore((s) => s.clearWrong)
  const recordAnswer = useProgressStore((s) => s.recordAnswer)

  const wrongQuestions = pickWrongQuestions(ALL_QUESTIONS, wrongIds)
  const mastery = computeMastery(fieldStats)
  const weakFieldIds = rankWeakFields(mastery).slice(0, 3)
  const weakFields = weakFieldIds
    .map((fid) => MANIFEST.fields.find((f) => f.id === fid))
    .filter((f): f is NonNullable<typeof f> => f !== undefined)

  function startSession() {
    const questions = wrongQuestions
    const shuffled = questions.map((q) => shuffleChoices(q).shuffled)
    setPhase({ kind: 'session', questions, shuffled, idx: 0, selected: null, answered: false, masteredCount: 0 })
  }

  if (phase.kind === 'menu') {
    if (wrongIds.length === 0) {
      return (
        <div className={styles.page}>
          <EmptyState
            title="誤答はありません"
            description="まず演習や模試に挑戦してみましょう"
            action={<Link to="/practice" className={styles.actionLink}>演習を始める</Link>}
          />
        </div>
      )
    }

    return (
      <div className={styles.page}>
        <h1 className={styles.heading}>誤答復習</h1>

        <section className={styles.section}>
          <p className={styles.count}>未克服 {wrongIds.length}問</p>
          <Button onClick={startSession}>誤答を復習する</Button>
        </section>

        {weakFields.length > 0 && (
          <section className={styles.section}>
            <h2 className={styles.subheading}>苦手分野の重点演習</h2>
            <div className={styles.weakList}>
              {weakFields.map((field) => (
                <Link key={field.id} to={`/practice?field=${field.id}`} className={styles.weakLink}>
                  {field.name}を演習
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    )
  }

  if (phase.kind === 'session') {
    const sessionPhase = phase
    const { questions, shuffled, idx, selected, answered, masteredCount } = sessionPhase
    const question = questions[idx]
    const choices = shuffled[idx]
    const isLast = idx === questions.length - 1
    const isCorrect = answered && selected !== null && choices[selected].isCorrect
    const remaining = questions.length - masteredCount

    function handleAnswer() {
      if (selected === null) return
      const correct = choices[selected].isCorrect
      recordAnswer(question.id, selected, correct, question.fieldId)
      if (correct) clearWrong(question.id)
      setPhase({ ...sessionPhase, answered: true, masteredCount: correct ? masteredCount + 1 : masteredCount })
    }

    function handleNext() {
      if (isLast) {
        setPhase({ kind: 'complete' })
      } else {
        setPhase({ ...sessionPhase, idx: idx + 1, selected: null, answered: false })
      }
    }

    return (
      <div className={styles.page}>
        <h1 className={styles.srOnly}>誤答復習</h1>
        <p className={styles.progress}>
          誤答復習 {idx + 1}/{questions.length}問
        </p>
        <p className={styles.stem}>{question.stem}</p>

        <ChoiceList
          choices={choices}
          selectedIndex={selected}
          answered={answered}
          onSelect={(i) => { if (!answered) setPhase({ ...phase, selected: i }) }}
        />

        {!answered && (
          <div className={styles.answerRow}>
            <Button disabled={selected === null} onClick={handleAnswer}>
              解答する
            </Button>
          </div>
        )}

        {answered && (
          <div className={styles.feedbackBlock}>
            <Feedback correct={isCorrect} />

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

            {question.prerequisite && (
              <div className={styles.metaBlock}>
                <span className={styles.metaLabel}>前提知識</span>
                <p className={styles.metaText}>{question.prerequisite}</p>
              </div>
            )}
            {question.fieldContext && (
              <div className={styles.metaBlock}>
                <span className={styles.metaLabel}>分野の位置づけ</span>
                <p className={styles.metaText}>{question.fieldContext}</p>
              </div>
            )}

            {isCorrect && (
              <p className={styles.mastered}>
                克服（残り{remaining}問）
              </p>
            )}

            {isLast ? (
              <div className={styles.completeBlock}>
                <p>全ての誤答問題を確認しました</p>
                {wrongIds.length > 0 && (
                  <Button variant="secondary" onClick={startSession}>
                    残り{wrongIds.length}問をもう一度
                  </Button>
                )}
                <Link to="/dashboard" className={styles.dashboardLink}>
                  ダッシュボードで前進を見る
                </Link>
                <Link to="/practice" className={styles.actionLink}>演習を続ける</Link>
              </div>
            ) : (
              <Button onClick={handleNext}>次の問題</Button>
            )}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>復習完了</h1>
      <p>全ての誤答問題を確認しました</p>
      <div className={styles.completeActions}>
        {wrongIds.length > 0 && (
          <Button variant="secondary" onClick={startSession}>
            残り{wrongIds.length}問を復習する
          </Button>
        )}
        <Link to="/dashboard" className={styles.dashboardLink}>
          ダッシュボードで前進を見る
        </Link>
        <Link to="/practice" className={styles.actionLink}>演習を続ける</Link>
      </div>
    </div>
  )
}
