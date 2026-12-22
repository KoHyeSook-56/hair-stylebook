import { useRef, useState } from 'react'
import { useNavigate, useOutletContext, useParams } from 'react-router-dom'
import { Pencil, Trash2 } from 'lucide-react'
import { useStyles } from '../hooks/useStyles'
import { BackLink, Button, RequestState } from '../components/UI'
import { LikeButton, StylePhoto } from '../components/StyleCard'
import { useToast } from '../components/Session'
import { errorMessage, removeStyle } from '../lib/firebase'

function StyleDetail({ item, onChange }) {
  const book = useOutletContext()
  const navigate = useNavigate()
  const notify = useToast()
  const dialog = useRef(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function confirmDelete() {
    setBusy(true)
    try {
      await removeStyle(book, item.id)
      notify('스타일을 삭제했어요.')
      navigate('/', { replace: true })
    } catch (reason) {
      setError(errorMessage(reason))
      setBusy(false)
    }
  }

  return <div className="narrow">
    <BackLink />
    <article className="detail">
      <StylePhoto item={item}><LikeButton item={item} onChange={onChange} /></StylePhoto>
      <div className="info">
        <span className="tag">{item.length}</span>
        <h1>{item.title}</h1>
        <time dateTime={new Date(item.createdAt).toISOString()}>
          {new Date(item.createdAt).toLocaleDateString('ko-KR')} 등록
        </time>
        <h2>스타일 메모</h2>
        <p>{item.note}</p>
        <div className="actions">
          <Button tone="outline" onClick={() => dialog.current.showModal()}><Trash2 />삭제</Button>
          <Button to={'/styles/' + item.id + '/edit'}><Pencil />수정</Button>
        </div>
      </div>
    </article>
    <dialog ref={dialog} aria-labelledby="question" onCancel={event => busy && event.preventDefault()} onClose={() => setError('')}>
      <h2 id="question">이 스타일을 삭제할까요?</h2>
      <p>‘{item.title}’ 기록을 삭제하면 복구할 수 없어요.</p>
      {error && <p role="alert" className="error">{error}</p>}
      <div className="actions">
        <Button tone="outline" disabled={busy} onClick={() => dialog.current.close()}>취소</Button>
        <Button busy={busy} onClick={confirmDelete}>{busy ? '삭제 중…' : '삭제하기'}</Button>
      </div>
    </dialog>
  </div>
}

export default function Detail() {
  const { id } = useParams()
  const request = useStyles(useOutletContext(), id)
  return <RequestState request={request}>
    <StyleDetail item={request.data} onChange={request.updateLike} />
  </RequestState>
}
