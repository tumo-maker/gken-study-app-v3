import { Link, useNavigate } from 'react-router-dom'
import { Button, EmptyState } from '@/components'
import { useProgressStore } from '@/stores/progressStore'
import styles from './Home.module.css'

export default function Home() {
  const navigate = useNavigate()
  const answers = useProgressStore(s => s.answers)
  const wrongIds = useProgressStore(s => s.wrongIds)
  const examResults = useProgressStore(s => s.examResults)

  const totalAnswered = Object.keys(answers).length
  const hasHistory = totalAnswered > 0 || examResults.length > 0
  const latestExam = examResults[0]

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <h1 className={styles.heading}>G検定 合格に向けた学習</h1>
        <p className={styles.sub}>弱点を把握して、効率的に合格へ近づく</p>
        <div className={styles.ctas}>
          <Button size="lg" onClick={() => navigate('/practice')}>
            演習を始める
          </Button>
          <Button size="lg" variant="secondary" onClick={() => navigate('/exam')}>
            模擬試験に挑戦
          </Button>
        </div>
      </section>

      {!hasHistory && (
        <EmptyState
          title="学習履歴はまだありません"
          description="まずは演習か模試に挑戦してみましょう"
        />
      )}

      {hasHistory && (
        <section className={styles.progress} aria-label="学習サマリー">
          <h2 className={styles.progressHeading}>学習の続き</h2>
          <dl className={styles.stats}>
            {totalAnswered > 0 && (
              <div className={styles.stat}>
                <dt>解答した問題</dt>
                <dd>{totalAnswered} 問</dd>
              </div>
            )}
            {wrongIds.length > 0 && (
              <div className={styles.stat}>
                <dt>復習リスト</dt>
                <dd>{wrongIds.length} 問</dd>
              </div>
            )}
            {latestExam && (
              <div className={styles.stat}>
                <dt>最新模試</dt>
                <dd>{latestExam.total > 0 ? Math.round((latestExam.correct / latestExam.total) * 100) : 0}%</dd>
              </div>
            )}
          </dl>
          <div className={styles.resumeActions}>
            {wrongIds.length > 0 && (
              <Link to="/review" className={styles.reviewLink}>
                誤答を復習する（{wrongIds.length}問）
              </Link>
            )}
            <Link to="/dashboard" className={styles.dashboardLink}>
              習熟度を見る
            </Link>
          </div>
        </section>
      )}
    </div>
  )
}
