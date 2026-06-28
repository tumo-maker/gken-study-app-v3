import { Link } from 'react-router-dom'
import type { FieldId, FieldMastery } from '@/types'
import { useProgressStore } from '@/stores/progressStore'
import { computeMastery } from '@/services/mastery'
import { MANIFEST } from '@/content'
import { MasteryChart, EmptyState } from '@/components'
import styles from './Dashboard.module.css'

const WEAK_THRESHOLD = 0.6

export default function Dashboard() {
  const fieldStats = useProgressStore((s) => s.fieldStats)

  const mastery = computeMastery(fieldStats)
  const attemptedMastery = mastery.filter((m) => m.attempted > 0)

  // 全10分野を MANIFEST 基準で構築（未試行は rate=0 として表示 — R-008 step2・acceptance）
  const masteryById = new Map(mastery.map((m) => [m.fieldId, m]))
  const allFieldMastery: FieldMastery[] = MANIFEST.fields.map(
    (f) =>
      masteryById.get(f.id as FieldId) ?? {
        fieldId: f.id as FieldId,
        attempted: 0,
        correct: 0,
        rate: 0,
      }
  )

  if (attemptedMastery.length === 0) {
    return (
      <div className={styles.page}>
        <h1 className={styles.srOnly}>習熟度ダッシュボード</h1>
        <EmptyState
          title="まだ学習データがありません"
          description="演習や模試に挑戦してみましょう"
          action={<Link to="/practice" className={styles.actionLink}>演習を始める</Link>}
        />
      </div>
    )
  }

  // 次アクションは試行済み分野の中で最弱を推奨（未試行分野は導線でなくチャートで把握）
  const weakMastery = [...attemptedMastery]
    .sort((a, b) => a.rate - b.rate)
    .filter((m) => m.rate < WEAK_THRESHOLD)

  const weakestMastery = weakMastery[0] ?? null
  const weakestFieldInfo = weakestMastery
    ? MANIFEST.fields.find((f) => f.id === weakestMastery.fieldId)
    : null
  const weakestLabel = weakestFieldInfo?.name ?? (weakestMastery ? '弱点分野' : null)

  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>習熟度ダッシュボード</h1>

      <section className={styles.section}>
        <h2 className={styles.subheading}>分野別習熟度</h2>
        <MasteryChart data={allFieldMastery} />
      </section>

      <section className={styles.section}>
        <h2 className={styles.subheading}>次にやるべきこと</h2>
        {weakestMastery && weakestLabel ? (
          <Link to={`/practice?field=${weakestMastery.fieldId}`} className={styles.nextAction}>
            {weakestLabel}を重点演習
          </Link>
        ) : (
          <Link to="/exam" className={styles.nextAction}>
            模試で力試し
          </Link>
        )}
      </section>
    </div>
  )
}
