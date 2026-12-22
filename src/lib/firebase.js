import { getApps, initializeApp } from 'firebase/app'
import { connectAuthEmulator, getAuth, signInAnonymously } from 'firebase/auth'
import { initialBook } from './styles'

const emulate = import.meta.env.DEV && import.meta.env.MODE === 'emulator'

async function getConfig() {
  if (emulate) {
    return {
      apiKey: 'demo-hairnote',
      projectId: 'demo-hairnote',
      databaseURL: 'http://127.0.0.1:9010',
    }
  }
  if (import.meta.env.PROD) {
    // Hosting이 배포 프로젝트의 웹 설정을 제공하므로 번들에 키를 넣지 않는다.
    const response = await fetch('/__/firebase/init.json', { signal: AbortSignal.timeout(10000) })
    if (!response.ok) throw new Error('Firebase 설정을 불러오지 못했습니다.')
    return response.json()
  }
  return {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  }
}

// REST 요청은 네트워크가 끊기면 대기열에 넣지 않고 실패를 폼에 알린다.
async function request(book, path, method = 'GET', body, headers = {}) {
  const url = new URL('/books/' + book.user.uid + path + '.json', book.databaseURL)
  if (emulate) url.searchParams.set('ns', 'demo-hairnote-default-rtdb')
  url.searchParams.set('auth', await book.user.getIdToken())
  const response = await fetch(url, {
    method, headers, body: JSON.stringify(body), cache: 'no-store',
    signal: AbortSignal.timeout(12000),
  })
  if (response.status === 412 && method === 'PUT') return null
  if (!response.ok) {
    if ([401, 403].includes(response.status)) throw new Error('저장 권한을 확인할 수 없습니다. 새로고침해 주세요.')
    throw new Error('데이터 요청에 실패했습니다. 잠시 후 다시 시도해 주세요.')
  }
  return response.json()
}

let pending
export function openBook() {
  // StrictMode에서 두 번 실행하거나 여러 화면이 동시에 요청해도 로그인을 공유한다.
  if (!pending) pending = startSession().catch(error => {
    pending = undefined
    throw error
  })
  return pending
}

async function startSession() {
  const config = await getConfig()
  if (!config.apiKey || !config.databaseURL || !config.projectId) {
    throw new Error('Firebase 연결 설정을 확인해 주세요.')
  }
  const existing = getApps()[0]
  const auth = getAuth(existing || initializeApp(config))
  if (emulate && !existing) connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  await auth.authStateReady()
  const user = auth.currentUser || (await signInAnonymously(auth)).user
  const book = { user, databaseURL: config.databaseURL }
  if (!await request(book, '/initialized')) {
    // 비어 있는 사용자 경로에서만 최초 1회 생성한다.
    await request(book, '', 'PUT', initialBook(), { 'if-match': 'null_etag' })
  }
  return book
}

function pathFor(id) {
  if (!/^[a-zA-Z0-9_-]{1,80}$/.test(id)) throw new Error('잘못된 스타일 주소입니다.')
  return '/styles/' + id
}

export async function readStyles(book, id) {
  if (id) {
    const value = await request(book, pathFor(id))
    return value && { ...value, id }
  }
  const values = await request(book, '/styles')
  return Object.entries(values || {}).map(([key, value]) => ({ ...value, id: key }))
}

export async function saveStyle(book, id, fields) {
  if (id) {
    await request(book, pathFor(id), 'PATCH', fields)
    return id
  }
  const result = await request(book, '/styles', 'POST', {
    ...fields, liked: false, createdAt: { '.sv': 'timestamp' },
  })
  return result.name
}

export const removeStyle = (book, id) => request(book, pathFor(id), 'DELETE')
export const setLiked = (book, id, liked) => request(book, pathFor(id), 'PATCH', { liked })

export function errorMessage(error) {
  if (error.code === 'auth/operation-not-allowed') return 'Firebase 익명 로그인이 꺼져 있습니다.'
  if (error.code || error instanceof TypeError || error instanceof SyntaxError) {
    return '연결하지 못했습니다. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.'
  }
  return error.message
}
