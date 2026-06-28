import type { Question, Choice } from '@/types'

/** Fisher-Yates shuffle（コピーを返す純関数） */
function shuffleArray<T>(arr: T[], rng: () => number = Math.random): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

/** シャッフル後のインデックス順序を生成（choices/explanations の対応を保つ） */
export function makeShuffledOrder(count: number, rng?: () => number): number[] {
  return shuffleArray(
    Array.from({ length: count }, (_, i) => i),
    rng
  )
}

/** 指定順序で配列を並べ替えて返す（DESIGN_UI §4.7.1） */
export function applyOrder<T>(arr: T[], order: number[]): T[] {
  return order.map((i) => arr[i])
}

/** 問いを受け取り、シャッフル済み choices と元indexへの逆引きマップを返す純関数 */
export function shuffleChoices(
  question: Question,
  rng?: () => number
): { shuffled: Choice[]; order: number[] } {
  const order = makeShuffledOrder(question.choices.length, rng)
  return { shuffled: applyOrder(question.choices, order), order }
}

/** 表示インデックスから正解かどうかを判定（isCorrect で判定し位置に依存しない） */
export function isCorrectByDisplayIndex(choices: Choice[], displayIndex: number): boolean {
  return choices[displayIndex]?.isCorrect === true
}
