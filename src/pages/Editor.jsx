import { useState } from 'react'
import { useNavigate, useOutletContext, useParams } from 'react-router-dom'
import { Check, CircleAlert } from 'lucide-react'
import { BackLink, Button, LengthPicker, PageTitle, RequestState } from '../components/UI'
import { StylePhoto } from '../components/StyleCard'
import { useToast } from '../components/Session'
import { useStyles } from '../hooks/useStyles'
import { examples, validate } from '../lib/styles'
import { errorMessage, saveStyle } from '../lib/firebase'

function Field({ label, error, children }) {
  return <div className="field">
    <div className="label">{label}</div>
    {children}
    {error && <p className="error" role="alert">{error}</p>}
  </div>
}

function StyleForm({ item }) {
  const navigate = useNavigate()
  const notify = useToast()
  const book = useOutletContext()
  const [fields, setFields] = useState({
    title: item?.title || '', note: item?.note || '', photo: item?.photo || 1, length: item?.length || '',
  })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const back = item ? '/styles/' + item.id : '/'

  function change(key, value) {
    setFields({ ...fields, [key]: value })
    setErrors({ ...errors, [key]: '', submit: '' })
  }

  async function submit(event) {
    event.preventDefault()
    const issues = validate(fields)
    setErrors(issues)
    if (busy || Object.keys(issues).length) return
    setBusy(true)
    try {
      const id = await saveStyle(book, item?.id, {
        ...fields, title: fields.title.trim(), note: fields.note.trim(),
      })
      notify(item ? '변경 사항을 저장했어요.' : '새 스타일을 등록했어요.')
      navigate('/styles/' + id, { replace: true })
    } catch (error) {
      setErrors({ submit: errorMessage(error) })
      setBusy(false)
    }
  }

  return <div className="narrow">
    <BackLink to={back}>{item ? '상세 보기로' : '스타일북으로'}</BackLink>
    <PageTitle title={item ? '스타일 수정' : '새 스타일 등록'} />
    <form onSubmit={submit} noValidate>
      <fieldset className="editor" disabled={busy}>
        <div className="preview">
          <StylePhoto item={fields} />
          <div className="caption"><h3>{fields.title || '스타일 미리보기'}</h3>
            {fields.length && <span className="tag">{fields.length}</span>}</div>
          <p>{fields.note || '작성한 메모가 여기에 표시돼요.'}</p>
        </div>
        <div>
          <Field label="대표 사진">
            <div className="thumbs">
              {examples.map(example => <button type="button" key={example.photo}
                aria-label={example.title + ' 사진'} aria-pressed={fields.photo === example.photo}
                onClick={() => change('photo', example.photo)}>
                <img alt="" src={'/photos/' + example.photo + '.webp'} />
                {fields.photo === example.photo && <Check />}
              </button>)}
            </div>
          </Field>
          <Field label={<label htmlFor="title">스타일 이름</label>} error={errors.title}>
            <input id="title" required maxLength={40} placeholder="예) 소프트 레이어드컷" value={fields.title}
              aria-invalid={!!errors.title} onChange={event => change('title', event.target.value)} />
          </Field>
          <Field label="머리 길이" error={errors.length}>
            <LengthPicker value={fields.length} onChange={value => change('length', value)} />
          </Field>
          <Field label={<label htmlFor="note">스타일 메모</label>} error={errors.note}>
            <textarea id="note" required maxLength={600} rows={4} value={fields.note}
              aria-invalid={!!errors.note} placeholder="기장, 컬의 모양, 색상 등 기억할 특징을 적어보세요."
              onChange={event => change('note', event.target.value)} />
            <small>{fields.note.length} / 600</small>
          </Field>
          {errors.submit && <p className="error" role="alert"><CircleAlert />{errors.submit}</p>}
          <div className="actions">
            <Button tone="outline" onClick={() => navigate(back, { replace: true })}>취소</Button>
            <Button type="submit" busy={busy}>{busy ? '저장 중…' : item ? '수정 저장' : '등록하기'}</Button>
          </div>
        </div>
      </fieldset>
    </form>
  </div>
}

function EditStyle({ id }) {
  const request = useStyles(useOutletContext(), id)
  return <RequestState request={request}><StyleForm key={id} item={request.data} /></RequestState>
}

export default function Editor() {
  const { id } = useParams()
  return id ? <EditStyle id={id} /> : <StyleForm />
}
