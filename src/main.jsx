import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, NavLink, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { BookOpen, Heart, LayoutGrid, Plus } from 'lucide-react'
import { BookGuard, ToastProvider } from './components/Session'
import { Button } from './components/UI'
import Collection from './pages/Collection'
import Editor from './pages/Editor'
import Detail from './pages/Detail'
import { Guide, NotFound } from './pages/Guide'
import '@fontsource-variable/noto-sans-kr'
import './style.css'

function Layout() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return <>
    <header>
      <div className="wrap bar">
        <Link to="/" className="brand"><img src="/mark.svg" alt="" />Hairnote</Link>
        <nav aria-label="주 메뉴">
          <NavLink to="/"><LayoutGrid />스타일북</NavLink>
          <NavLink to="/favorites"><Heart />즐겨찾기</NavLink>
          <NavLink to="/guide"><BookOpen />이용 가이드</NavLink>
        </nav>
        <Button to="/styles/new"><Plus />스타일 등록</Button>
      </div>
    </header>
    <main className="wrap"><div key={pathname} className="screen"><Outlet /></div></main>
    <footer className="wrap">Hairnote<span>·</span>나만의 헤어 스타일북</footer>
  </>
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ToastProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route element={<BookGuard />}>
              <Route index element={<Collection />} />
              <Route path="favorites" element={<Collection favorites />} />
              <Route path="styles/new" element={<Editor />} />
              <Route path="styles/:id" element={<Detail />} />
              <Route path="styles/:id/edit" element={<Editor />} />
            </Route>
            <Route path="guide" element={<Guide />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </ToastProvider>
    </BrowserRouter>
  </StrictMode>
)
