import { useEffect, useRef } from 'react'
import styles from './ExamTimer.module.css'

interface ExamTimerProps {
  secondsLeft: number
  onExpire?: () => void
  className?: string
}

function formatTime(secs: number): string {
  const m = Math.floor(secs / 60)
  const s = secs % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

const ALERT_THRESHOLDS = [600, 300, 60, 0] as const

/** 試験タイマー（DESIGN_UI §4.3 — 節目のみ polite live 通知・過剰読み上げ回避） */
export function ExamTimer({ secondsLeft, onExpire, className = '' }: ExamTimerProps) {
  const announcedRef = useRef<Set<number>>(new Set())
  const liveRef = useRef<HTMLSpanElement>(null)

  const isWarning = secondsLeft <= 300 && secondsLeft > 60
  const isExpiring = secondsLeft <= 60 && secondsLeft > 0
  const isExpired = secondsLeft <= 0

  useEffect(() => {
    if (isExpired && onExpire) onExpire()
  }, [isExpired, onExpire])

  useEffect(() => {
    const threshold = ALERT_THRESHOLDS.find(
      (t) => secondsLeft === t && !announcedRef.current.has(t)
    )
    if (threshold !== undefined && liveRef.current) {
      announcedRef.current.add(threshold)
      liveRef.current.textContent =
        threshold === 0 ? '時間切れです' : `残り${formatTime(threshold)}です`
    }
  }, [secondsLeft])

  const stateClass = isExpired
    ? styles.expired
    : isExpiring
    ? styles.expiring
    : isWarning
    ? styles.warning
    : ''

  return (
    <div className={[styles.timer, stateClass, className].filter(Boolean).join(' ')}>
      <span aria-hidden="true" className={styles.icon}>⏱</span>
      <time
        dateTime={`PT${Math.floor(secondsLeft / 60)}M${secondsLeft % 60}S`}
        className={styles.display}
      >
        {isExpired ? '00:00' : formatTime(secondsLeft)}
      </time>
      {/* 節目のみ polite でスクリーンリーダーへ通知 */}
      <span
        ref={liveRef}
        aria-live="polite"
        aria-atomic="true"
        className={styles.liveRegion}
      />
    </div>
  )
}
