import styles from './Feedback.module.css'

interface FeedbackProps {
  correct: boolean
  className?: string
}

/** 正誤フィードバック（色非依存: アイコン＋テキスト — WCAG 1.4.1） */
export function Feedback({ correct, className = '' }: FeedbackProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={[styles.feedback, correct ? styles.correct : styles.incorrect, className]
        .filter(Boolean)
        .join(' ')}
    >
      <span className={styles.icon} aria-hidden="true">
        {correct ? '✓' : '✗'}
      </span>
      <span className={styles.text}>
        {correct ? '正解' : '不正解'}
      </span>
    </div>
  )
}
