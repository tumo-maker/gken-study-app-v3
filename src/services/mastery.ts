import type { FieldId, FieldStats, FieldMastery } from '@/types'

export function computeMastery(
  fieldStats: Record<FieldId, FieldStats>
): FieldMastery[] {
  return (Object.entries(fieldStats) as [FieldId, FieldStats][]).map(
    ([fieldId, stats]) => ({
      fieldId,
      attempted: stats.attempted,
      correct: stats.correct,
      rate: stats.attempted > 0 ? stats.correct / stats.attempted : 0,
    })
  )
}
