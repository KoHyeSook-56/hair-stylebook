import { useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { Heart, LoaderCircle } from 'lucide-react'
import { errorMessage, setLiked } from '../lib/firebase'
import { useToast } from './Session'

export function LikeButton({ item, onChange }) {
  const book = useOutletContext()
  const notify = useToast()
  const [busy, setBusy] = useState(false)
  async function toggle() {
    setBusy(true)
    try {
      await setLiked(book, item.id, !item.liked)
      onChange({ ...item, liked: !item.liked })
      notify(item.liked ? '즐겨찾기에서 뺐어요.' : '즐겨찾기에 추가했어요.')
    } catch (error) {
      notify(errorMessage(error), true)
    } finally {
      setBusy(false)
    }
  }
  return <button type="button" aria-label={item.title + ' 즐겨찾기'} aria-pressed={item.liked}
    className="heart" onClick={toggle} disabled={busy}>
    {busy ? <LoaderCircle className="spin" /> : <Heart fill={item.liked ? 'currentColor' : 'none'} />}
  </button>
}

export function StylePhoto({ item, children }) {
  return <div className="photo">
    <img src={'/photos/' + item.photo + '.webp'} alt={item.title || '스타일 미리보기'} width="413" height="413" />
    {children}
  </div>
}

export function StyleCard({ item, onChange }) {
  return <article className="card">
    <Link to={'/styles/' + item.id}>
      <StylePhoto item={item} />
      <div className="caption"><h3>{item.title}</h3><span className="tag">{item.length}</span></div>
      <p>{item.note}</p>
    </Link>
    <LikeButton item={item} onChange={onChange} />
  </article>
}
