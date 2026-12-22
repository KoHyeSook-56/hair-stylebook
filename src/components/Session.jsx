import { createContext, useContext, useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { CheckCircle2, CircleAlert } from 'lucide-react'
import { useRequest } from '../hooks/useStyles'
import { openBook } from '../lib/firebase'
import { RequestState } from './UI'

const ToastContext = createContext(null)
export const useToast = () => useContext(ToastContext)

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null)
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 3300)
    return () => clearTimeout(timer)
  }, [toast])
  return <ToastContext.Provider value={(message, error = false) => setToast({ message, error })}>
    {children}
    {toast && <div className="toast" role={toast.error ? 'alert' : 'status'}>
      {toast.error ? <CircleAlert /> : <CheckCircle2 />} {toast.message}
    </div>}
  </ToastContext.Provider>
}

export function BookGuard() {
  const session = useRequest(openBook)
  return <RequestState request={session} label="내 스타일북을 열고 있어요">
    <Outlet context={session.data} />
  </RequestState>
}
