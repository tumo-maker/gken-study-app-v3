import type { Question, FieldId } from '@/types'
import { makeShuffledOrder, applyOrder } from './shuffle'

/**
 * 分野プールから純ランダムに N 問抽出（DESIGN_UI §4.2・DESIGN.md §5）
 * - 難易度混合（指定なし・本番準拠）
 * - セッション内重複なし
 * - プールが N 未満なら全問
 */
export function buildPractice(
  pool: Question[],
  fieldId: FieldId,
  n: number,
  rng?: () => number
): Question[] {
  const filtered = pool.filter((q) => q.fieldId === fieldId)
  if (filtered.length === 0) return []

  const order = makeShuffledOrder(filtered.length, rng)
  const selected = applyOrder(
    filtered,
    order.slice(0, Math.min(n, filtered.length))
  )
  return selected
}
