import styles from './QuestionNavigator.module.css'

type QuestionStatus = 'unanswered' | 'answered' | 'flagged' | 'current'

interface QuestionNavigatorProps {
  total: number
  currentIndex: number
  answeredIndices: Set<number>
  flaggedIndices: Set<number>
  onNavigate: (_index: number) => void
  className?: string
}

/** 模試問題ナビゲーター（DESIGN_UI §4.3・R-005） */
export function QuestionNavigator({
  total,
  currentIndex,
  answeredIndices,
  flaggedIndices,
  onNavigate,
  className = '',
}: QuestionNavigatorProps) {
  function getStatus(idx: number): QuestionStatus {
    if (idx === currentIndex) return 'current'
    if (flaggedIndices.has(idx)) return 'flagged'
    if (answeredIndices.has(idx)) return 'answered'
    return 'unanswered'
  }

  return (
    <nav aria-label="問題一覧" className={[styles.nav, className].filter(Boolean).join(' ')}>
      <div className={styles.legend}>
        <span className={[styles.dot, styles.answered].join(' ')} aria-hidden="true" />回答済
        <span className={[styles.dot, styles.flagged].join(' ')} aria-hidden="true" />見直し
        <span className={[styles.dot, styles.unanswered].join(' ')} aria-hidden="true" />未回答
      </div>
      <ul className={styles.grid}>
        {Array.from({ length: total }, (_, i) => {
          const status = getStatus(i)
          const label = `問${i + 1}（${
            status === 'current'  ? '現在の問題'    :
            status === 'answered' ? '回答済み'       :
            status === 'flagged'  ? '見直しマーク付き' : '未回答'
          }）`
          return (
            <li key={i}>
              <button
                aria-label={label}
                aria-current={status === 'current' ? 'true' : undefined}
                className={[styles.btn, styles[status]].join(' ')}
                onClick={() => onNavigate(i)}
              >
                {i + 1}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
