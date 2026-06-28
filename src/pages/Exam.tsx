import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ALL_QUESTIONS, MANIFEST } from '@/content'
import { buildExam } from '@/services/examBuilder'
import { makeShuffledOrder, applyOrder } from '@/services/shuffle'
import { useExamStore } from '@/stores/examStore'
import { Button, ExamTimer, FieldBadge, QuestionNavigator } from '@/components'
import styles from './Exam.module.css'

const EXAM_DURATION_SECS = 6000 // 100分

export default function Exam() {
  const navigate = useNavigate()
  const store = useExamStore()
  const [confirming, setConfirming] = useState(false)

  // 1秒ごとに tick — 試験中のみ動作
  useEffect(() => {
    if (!store.started || store.submitted) return
    const id = setInterval(() => {
      useExamStore.getState().tick()
    }, 1000)
    return () => clearInterval(id)
  }, [store.started, store.submitted])

  // タイムアップ: ExamTimer.onExpire で呼ばれる
  const handleExpire = useCallback(() => {
    if (!useExamStore.getState().submitted) {
      useExamStore.getState().submit()
      navigate('/exam/result')
    }
  }, [navigate])

  const handleStart = () => {
    const questions = buildExam(ALL_QUESTIONS, MANIFEST)
    const shuffledOrders = questions.map((q) => makeShuffledOrder(q.choices.length))
    store.startExam(questions, shuffledOrders, EXAM_DURATION_SECS)
  }

  const handleSubmitConfirm = () => {
    useExamStore.getState().submit()
    navigate('/exam/result')
  }

  // ── 開始前 / 採点済み後の再訪 ────────────────────────────────────────────
  // submitted=true のまま /exam に再訪した場合もオリエンテーション画面を返す（MAJOR-1 修正）
  if (!store.started || store.submitted) {
    const handleRestart = () => {
      store.reset()
      const questions = buildExam(ALL_QUESTIONS, MANIFEST)
      const shuffledOrders = questions.map((q) => makeShuffledOrder(q.choices.length))
      store.startExam(questions, shuffledOrders, EXAM_DURATION_SECS)
    }

    return (
      <div className={styles.page}>
        <h1 className={styles.heading}>模擬試験</h1>
        <div className={styles.orientation}>
          <p className={styles.orientationDesc}>
            制限時間 <strong>100分</strong> / 約 <strong>150問</strong>（10分野構成）
          </p>
          <p className={styles.orientationNote}>
            試験中は全問題を自由に移動できます。見直しフラグを活用して確認を効率化してください。
            一度試験を開始すると時間が経過します。準備ができたら開始してください。
          </p>
        </div>
        <div className={styles.orientationActions}>
          {store.submitted ? (
            <>
              <Button variant="primary" size="lg" onClick={() => navigate('/exam/result')}>
                採点結果を見る
              </Button>
              <Button variant="secondary" size="md" onClick={handleRestart}>
                新しい模試を始める
              </Button>
            </>
          ) : (
            <Button variant="primary" size="lg" onClick={handleStart}>
              試験を開始する
            </Button>
          )}
          <Button variant="ghost" size="md" onClick={() => navigate('/')}>
            ホームへ戻る
          </Button>
        </div>
      </div>
    )
  }

  // ── 試験中 ───────────────────────────────────────────────────────────────
  const { questions, currentIndex, answers, flags, secondsLeft } = store
  const currentQ = questions[currentIndex]
  const order = store.shuffledChoiceOrders[currentIndex]
  const displayChoices = applyOrder(currentQ.choices, order)

  const answeredSet = new Set<number>(
    answers.map((a, i) => (a !== null ? i : -1)).filter((i) => i >= 0)
  )
  const unansweredCount = answers.filter((a) => a === null).length
  const isFlagged = flags.has(currentIndex)

  return (
    <div className={styles.page}>
      {/* ヘッダ: タイマー + 進捗 */}
      <header className={styles.examHeader}>
        <ExamTimer secondsLeft={secondsLeft} onExpire={handleExpire} />
        <span className={styles.progress} aria-label={`${currentIndex + 1}問目 全${questions.length}問中`}>
          {currentIndex + 1} / {questions.length}問
        </span>
        <span className={styles.unansweredCount}>
          未回答: {unansweredCount}問
        </span>
      </header>

      {/* 問題パネル */}
      <main id="main-content" className={styles.main}>
        <div className={styles.questionMeta}>
          <span className={styles.questionNum}>問 {currentIndex + 1}</span>
          <FieldBadge fieldId={currentQ.fieldId} />
        </div>
        <p className={styles.stem}>{currentQ.stem}</p>

        {/* 選択肢 */}
        <fieldset role="radiogroup" aria-label="選択肢" className={styles.choices}>
          {displayChoices.map((choice, i) => (
            <label
              key={i}
              className={[
                styles.choiceLabel,
                answers[currentIndex] === i ? styles.choiceSelected : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <input
                type="radio"
                name="exam-choice"
                className={styles.radio}
                checked={answers[currentIndex] === i}
                onChange={() => store.answer(currentIndex, i)}
              />
              <span className={styles.choiceText}>{choice.text}</span>
            </label>
          ))}
        </fieldset>

        {/* 問題間ナビゲーション */}
        <div className={styles.navRow}>
          <Button
            variant="ghost"
            size="md"
            onClick={() => store.goto(currentIndex - 1)}
            disabled={currentIndex === 0}
            aria-label="前の問題へ移動"
          >
            前の問題
          </Button>
          <Button
            variant={isFlagged ? 'secondary' : 'ghost'}
            size="md"
            onClick={() => store.toggleFlag(currentIndex)}
            aria-pressed={isFlagged}
          >
            見直し
          </Button>
          <Button
            variant="ghost"
            size="md"
            onClick={() => store.goto(currentIndex + 1)}
            disabled={currentIndex === questions.length - 1}
            aria-label="次の問題へ移動"
          >
            次の問題
          </Button>
        </div>
      </main>

      {/* 問題一覧ナビゲーター */}
      <QuestionNavigator
        total={questions.length}
        currentIndex={currentIndex}
        answeredIndices={answeredSet}
        flaggedIndices={flags}
        onNavigate={(i) => store.goto(i)}
        className={styles.navigator}
      />

      {/* 終了・採点セクション */}
      <div className={styles.submitSection}>
        {confirming ? (
          <div className={styles.confirmPanel} role="region" aria-label="採点確認">
            <p className={styles.confirmMsg}>
              未回答が <strong>{unansweredCount}</strong> 問あります。採点しますか？
            </p>
            <div className={styles.confirmActions}>
              <Button variant="primary" size="md" onClick={handleSubmitConfirm}>
                採点する
              </Button>
              <Button variant="ghost" size="md" onClick={() => setConfirming(false)}>
                キャンセル
              </Button>
            </div>
          </div>
        ) : (
          <Button variant="primary" size="lg" onClick={() => setConfirming(true)}>
            終了して採点する
          </Button>
        )}
      </div>
    </div>
  )
}
