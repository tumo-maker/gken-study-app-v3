import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { useExamStore } from '@/stores/examStore'
import styles from './AppShell.module.css'

interface AppShellProps {
  children: ReactNode
}

const NAV_LINKS = [
  { to: '/practice', label: '演習' },
  { to: '/exam',     label: '模試' },
  { to: '/review',   label: '復習' },
  { to: '/dashboard',label: 'ダッシュボード' },
] as const

export function AppShell({ children }: AppShellProps) {
  // DEF-002: 試験中（started=true かつ submitted=false）はナビ経由の離脱を防ぐ
  const examInProgress = useExamStore((s) => s.started && !s.submitted)

  return (
    <>
      {/* スキップリンク（DESIGN_UI §6 / WCAG 2.4.1） */}
      <a href="#main-content" className="skip-link">
        本文へスキップ
      </a>

      <header className={styles.header}>
        <div className={styles.headerInner}>
          {examInProgress ? (
            <span className={styles.logo}>G検定</span>
          ) : (
            <NavLink to="/" className={styles.logo} aria-label="G検定 学習支援アプリ トップへ">
              G検定
            </NavLink>
          )}

          {!examInProgress && (
            <nav aria-label="メインナビゲーション">
              <ul className={styles.navList}>
                {NAV_LINKS.map(({ to, label }) => (
                  <li key={to}>
                    <NavLink
                      to={to}
                      className={({ isActive }) =>
                        [styles.navLink, isActive ? styles.active : ''].filter(Boolean).join(' ')
                      }
                    >
                      {label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </header>

      <main id="main-content" className={styles.main}>
        {children}
      </main>
    </>
  )
}
