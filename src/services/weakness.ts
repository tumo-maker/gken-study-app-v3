import type { FieldId, FieldMastery } from '@/types'

export function rankWeakFields(mastery: FieldMastery[]): FieldId[] {
  return [...mastery]
    .filter((m) => m.attempted > 0)
    .sort((a, b) => a.rate - b.rate)
    .map((m) => m.fieldId)
}
