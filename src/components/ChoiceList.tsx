import type { KeyboardEvent } from 'react'
import type { Choice } from '@/types'
import styles from './ChoiceList.module.css'

type ChoiceState = 'unselected' | 'selected' | 'correct' | 'incorrect' | 'disabled'

interface ChoiceListProps {
  choices: Choice[]
  selectedIndex: number | null
  answered: boolean
  onSelect: (_index: number) => void
  className?: string
}

/** 選択肢ラジオ群（DESIGN_UI §3・4.7.2 — 矢印キー移動・数字キー選択）
 *  tabIndex={0} で radiogroup を focusable にし jsx-a11y/interactive-supports-focus を満たす */
export function ChoiceList({ choices, selectedIndex, answered, onSelect, className = '' }: ChoiceListProps) {
  function getState(idx: number): ChoiceState {
    if (answered) {
      if (choices[idx].isCorrect) return 'correct'
      if (idx === selectedIndex) return 'incorrect'
      return 'disabled'
    }
    if (idx === selectedIndex) return 'selected'
    return 'unselected'
  }

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (answered) return
    const count = choices.length

    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault()
      const next = selectedIndex === null ? 0 : (selectedIndex + 1) % count
      onSelect(next)
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault()
      const prev = selectedIndex === null ? count - 1 : (selectedIndex - 1 + count) % count
      onSelect(prev)
    } else if (/^[1-4]$/.test(e.key)) {
      const idx = parseInt(e.key, 10) - 1
      if (idx < count) onSelect(idx)
    }
  }

  return (
    <div
      role="radiogroup"
      aria-label="選択肢"
      tabIndex={0}
      className={[styles.group, className].filter(Boolean).join(' ')}
      onKeyDown={handleKeyDown}
    >
      {choices.map((choice, idx) => {
        const state = getState(idx)
        const isChecked = idx === selectedIndex
        return (
          <label
            key={idx}
            className={[styles.choice, styles[state]].join(' ')}
          >
            <input
              type="radio"
              name="choice"
              value={idx}
              checked={isChecked}
              disabled={answered}
              aria-checked={isChecked}
              onChange={() => !answered && onSelect(idx)}
              className={styles.radio}
            />
            <span className={styles.indicator} aria-hidden="true">
              {answered && choices[idx].isCorrect && <span>✓</span>}
              {answered && !choices[idx].isCorrect && idx === selectedIndex && <span>✗</span>}
            </span>
            <span className={styles.text}>{choice.text}</span>
          </label>
        )
      })}
    </div>
  )
}
