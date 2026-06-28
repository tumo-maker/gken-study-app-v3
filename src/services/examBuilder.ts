import type { Question, ContentManifest, FieldId } from '@/types'
import { makeShuffledOrder, applyOrder } from './shuffle'

const TARGET_TOTAL = 150

/**
 * 分野比率を保ちながら約150問を抽出（DESIGN.md §5・R-005）
 * - 各分野から比率相当数（Math.round）をシャッフル抽出
 * - 合計は丸め誤差で±数問ずれる（S5で要件確認後に調整可）
 */
export function buildExam(
  pool: Question[],
  manifest: ContentManifest,
  rng?: () => number
): Question[] {
  const totalInPool = manifest.totalQuestions
  if (totalInPool === 0) return []

  const result: Question[] = []

  for (const field of manifest.fields) {
    const target = Math.round((field.questionCount / totalInPool) * TARGET_TOTAL)
    const fieldPool = pool.filter((q) => q.fieldId === (field.id as FieldId))
    const order = makeShuffledOrder(fieldPool.length, rng)
    const selected = applyOrder(fieldPool, order.slice(0, Math.min(target, fieldPool.length)))
    result.push(...selected)
  }

  return result
}
