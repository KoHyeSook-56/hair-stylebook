import { useEffect, useState } from 'react'
import { errorMessage, readStyles } from '../lib/firebase'

export function useRequest(load, key) {
  const [result, setResult] = useState({})
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let active = true
    const finish = value => {
      if (active) setResult({ key, attempt, ...value })
    }
    load(key).then(data => finish({ data })).catch(error => finish({ error: errorMessage(error) }))
    return () => { active = false }
  }, [load, key, attempt])
  const loading = result.key !== key || result.attempt !== attempt
  return {
    ...result, loading,
    retry: () => setAttempt(n => n + 1),
    change: transform => setResult(old => ({ ...old, data: transform(old.data) })),
  }
}

export function useStyles(book, id) {
  const [fetchStyles] = useState(() => key => readStyles(book, key))
  const result = useRequest(fetchStyles, id)
  function updateLike(item) {
    result.change(data => id ? item : data.map(row => row.id === item.id ? item : row))
  }
  return { ...result, updateLike }
}
