import { lengths } from '../lib/styles'
import { Link } from 'react-router-dom'
import { ArrowLeft, LoaderCircle, CircleAlert, BookOpen, RotateCw } from 'lucide-react'

export function Button({ to, children, tone = '', busy, ...props }) {
  const className = 'button ' + tone
  if (to) return <Link className={className} to={to} {...props}>{children}</Link>
  return <button className={className} type="button" {...props} disabled={busy || props.disabled}>
    {busy && <LoaderCircle className="spin" />} {children}
  </button>
}

export function BackLink({ to = '/', children = '스타일북으로' }) {
  return <Link className="back" to={to}><ArrowLeft />{children}</Link>
}

export function EmptyState({ title, description, children, icon: Icon = BookOpen }) {
  return <section className="empty">
    <Icon size={32} />
    <h2>{title}</h2>
    {description && <p>{description}</p>}
    {children}
  </section>
}

export function RequestState({ request, label = '스타일을 불러오고 있어요', children }) {
  if (request.loading) return <div className="loading" role="status"><LoaderCircle className="spin" />{label}</div>
  if (request.error) return <div role="alert">
    <EmptyState title="불러오지 못했어요" description={request.error} icon={CircleAlert}>
      <Button onClick={request.retry}><RotateCw />다시 시도</Button>
    </EmptyState>
  </div>
  if (!request.data) return <EmptyState title="스타일을 찾을 수 없어요" description="삭제했거나 다른 브라우저에서 등록한 기록일 수 있어요.">
    <Button to="/">스타일북으로</Button>
  </EmptyState>
  return children
}

export function PageTitle({ title, description, eyebrow }) {
  return <div className="page-title">
    {eyebrow && <span className="eyebrow">{eyebrow}</span>}
    <h1>{title}</h1>
    {description && <p>{description}</p>}
  </div>
}

export function LengthPicker({ value, onChange, all = false }) {
  return <div role="group" className="choices" aria-label="머리 길이">
    {(all ? ['', ...lengths] : lengths).map(length =>
      <button key={length} type="button" aria-pressed={length === value}
        onClick={() => onChange(length)}>{length || '전체'}</button>
    )}
  </div>
}
