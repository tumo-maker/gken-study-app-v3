import type { ReactNode } from 'react'
import styles from './ErrorState.module.css'

interface ErrorStateProps {
  title?: string
  description?: string
  action?: ReactNode
  className?: string
}

export function ErrorState({
  title = 'エラーが発生しました',
  description,
  action,
  className = '',
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={[styles.container, className].filter(Boolean).join(' ')}
    >
      <span className={styles.icon} aria-hidden="true">⚠️</span>
      <h2 className={styles.title}>{title}</h2>
      {description && (
        <p className={styles.description}>{description}</p>
      )}
      {action && (
        <div className={styles.action}>{action}</div>
      )}
    </div>
  )
}
