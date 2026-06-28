import { useNavigate } from 'react-router-dom'
import { ErrorState, Button } from '@/components'

export default function NotFound() {
  const navigate = useNavigate()

  return (
    <ErrorState
      title="ページが見つかりません"
      description="お探しのページは存在しないか、移動した可能性があります。"
      action={
        <Button onClick={() => navigate('/')}>トップに戻る</Button>
      }
    />
  )
}
