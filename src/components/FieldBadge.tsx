import type { FieldId } from '@/types'
import styles from './FieldBadge.module.css'

const FIELD_LABELS: Record<FieldId, string> = {
  'ai-overview':    '①人工知能とは',
  'ai-trends':      '②人工知能をめぐる動向',
  'ml-overview':    '③機械学習の概要',
  'dl-overview':    '④ディープラーニングの概要',
  'dl-techniques':  '⑤ディープラーニングの要素技術',
  'dl-applications':'⑥ディープラーニングの応用例',
  'ai-society':     '⑦AIの社会実装に向けて',
  'math-stats':     '⑧数理・統計知識',
  'ai-law':         '⑨法律と契約',
  'ai-ethics':      '⑩AI倫理・AIガバナンス',
}

interface FieldBadgeProps {
  fieldId: FieldId
  className?: string
}

export function FieldBadge({ fieldId, className = '' }: FieldBadgeProps) {
  return (
    <span className={[styles.badge, className].filter(Boolean).join(' ')}>
      {FIELD_LABELS[fieldId] ?? fieldId}
    </span>
  )
}

export { FIELD_LABELS }
