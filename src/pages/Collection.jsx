import { useMemo, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { ChevronDown, Heart, Plus, Search, SearchX, X } from 'lucide-react'
import { Button, EmptyState, LengthPicker, PageTitle, RequestState } from '../components/UI'
import { StyleCard } from '../components/StyleCard'
import { useStyles } from '../hooks/useStyles'
import { selectStyles } from '../lib/styles'

export default function Collection({ favorites = false }) {
  const styles = useStyles(useOutletContext())
  const [query, setQuery] = useState('')
  const [length, setLength] = useState('')
  const [sort, setSort] = useState('new')
  const items = useMemo(() => selectStyles(styles.data || [], { query, length, sort, favorites }),
    [styles.data, query, length, sort, favorites])

  function reset() {
    setQuery('')
    setLength('')
  }

  return <>
    {favorites ? <PageTitle title="즐겨찾기" eyebrow="FAVORITES" description="하트를 누른 스타일만 모았어요." />
      : <section className="cover"><PageTitle title="나의 헤어 스타일북" eyebrow="MY STYLEBOOK"
        description="마음에 드는 헤어스타일과 시술 메모를 한곳에 모아보세요." /></section>}
    <div className="toolbar">
      <LengthPicker value={length} onChange={setLength} all />
      <div className="search">
        <Search /><input aria-label="스타일 검색" placeholder="스타일 이름, 메모 검색" value={query}
          onChange={event => setQuery(event.target.value)} />
        {query && <button aria-label="검색어 지우기" onClick={() => setQuery('')}><X /></button>}
      </div>
    </div>
    <RequestState request={styles}>
      <div className="results">
        <h2>{length || '전체'} 스타일 <span>{items.length}</span></h2>
        <label className="sort">
          <select aria-label="정렬 순서" value={sort} onChange={event => setSort(event.target.value)}>
            <option value="new">최신순</option><option value="old">오래된순</option><option value="name">이름순</option>
          </select><ChevronDown />
        </label>
      </div>
      {items.length > 0 ? <div className="grid">
        {items.map(item => <StyleCard key={item.id} item={item} onChange={styles.updateLike} />)}
      </div> : query || length ? <EmptyState title="조건에 맞는 스타일이 없어요" icon={SearchX}>
        <Button onClick={reset}>검색 조건 초기화</Button>
      </EmptyState> : favorites ? <EmptyState title="아직 즐겨찾기가 없어요" description="사진 위 하트를 눌러 관심 있는 스타일을 모아보세요." icon={Heart}>
        <Button to="/">스타일 둘러보기</Button>
      </EmptyState> : <EmptyState title="등록한 스타일이 없어요">
        <Button to="/styles/new"><Plus />첫 스타일 등록</Button>
      </EmptyState>}
    </RequestState>
  </>
}
