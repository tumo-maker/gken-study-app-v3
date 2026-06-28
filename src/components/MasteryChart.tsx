import type { FieldMastery } from '@/types'
import { FIELD_LABELS } from './FieldBadge'
import styles from './MasteryChart.module.css'

interface MasteryChartProps {
  data: FieldMastery[]
  className?: string
}

export function MasteryChart({ data, className = '' }: MasteryChartProps) {
  return (
    <div className={[styles.chart, className].filter(Boolean).join(' ')}>
      {data.map((item) => {
        const unattempted = item.attempted === 0
        const percent = Math.round(item.rate * 100)
        const fieldName = FIELD_LABELS[item.fieldId] ?? item.fieldId
        return (
          <div key={item.fieldId} className={styles.row}>
            <span className={[styles.label, unattempted ? styles.labelUnattempted : ''].filter(Boolean).join(' ')}>
              {fieldName}
            </span>
            <div
              role="progressbar"
              aria-valuenow={unattempted ? 0 : percent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${fieldName}: ${unattempted ? '未挑戦' : `${percent}%`}`}
              className={[styles.track, unattempted ? styles.trackUnattempted : ''].filter(Boolean).join(' ')}
            >
              {!unattempted && <div className={styles.fill} style={{ width: `${percent}%` }} />}
            </div>
            <span className={[styles.value, unattempted ? styles.valueUnattempted : ''].filter(Boolean).join(' ')} aria-hidden="true">
              {unattempted ? '未挑戦' : `${percent}%`}
            </span>
          </div>
        )
      })}
      {data.length === 0 && (
        <p className={styles.empty}>まだ学習データがありません</p>
      )}
    </div>
  )
}
