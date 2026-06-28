import { Component, type ReactNode } from 'react'
import { ErrorState } from './ErrorState'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return (
        <ErrorState
          title="予期しないエラーが発生しました"
          description="ページの読み込みに失敗しました。再読み込みしてください。"
          action={
            <button onClick={() => window.location.reload()}>
              再読み込み
            </button>
          }
        />
      )
    }
    return this.props.children
  }
}
