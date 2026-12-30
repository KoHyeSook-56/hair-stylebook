// npm run evidence로만 실행한다. Chrome의 새 익명 세션에서 직접 만든 항목만 삭제한다.
import { chromium, expect } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const baseURL = 'https://hairnote-stylebook-56.web.app'
const output = 'docs/deployment'
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({
    baseURL, locale: 'ko-KR', timezoneId: 'Asia/Seoul', reducedMotion: 'reduce',
    viewport: { width: 1120, height: 800 },
  })
  page.setDefaultTimeout(30000)
  const check = expect.configure({ timeout: 20000 })
  const click = name => page.getByRole('button', { name, exact: true }).click()
  const cards = page.locator('.card')
  const search = page.getByLabel('스타일 검색')
  const steps = []
  const shots = []
  const time = () => new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Seoul' })

  // 전체 요청 URL에는 사용자 경로와 토큰이 포함된다. 공개 기록에는 메서드와 상태만 남긴다.
  async function request(method, path, action, description) {
    const pending = page.waitForResponse(response => {
      const url = new URL(response.url())
      return response.request().method() === method && url.pathname.endsWith(path + '.json')
        && /^https:\/\/hairnote-stylebook-56[^.]*\.(?:firebaseio\.com|[\w-]+\.firebasedatabase\.app)$/.test(url.origin)
    })
    const [response] = await Promise.all([pending, action()])
    assert.equal(response.status(), 200)
    steps.push([time(), method, description, response.status()])
    return response.json()
  }

  async function capture(file, caption) {
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all(Array.from(document.images, image => image.decode()))
    })
    const image = await page.screenshot({ type: 'jpeg', quality: 91 })
    shots.push({ file, caption, image, url: page.url() })
  }

  const title = '여름 단발'
  const edited = '여름 단발 C컬'
  const note = '턱선 아래 2cm, 끝은 일자로 정리해요.'
  const revised = '턱선 아래 2cm, 끝에만 가볍게 C컬을 넣어요.'
  await request('GET', '/styles', () => page.goto('/'), '첫 방문 목록 조회')
  await check(cards).toHaveCount(9)
  await page.getByRole('link', { name: '스타일 등록' }).click()
  await click('시크한 태슬컷 사진')
  await page.getByLabel('스타일 이름').fill(title)
  await click('단발')
  await page.getByLabel('스타일 메모').fill(note)
  const { name: id } = await request('POST', '/styles', () => click('등록하기'), '새 스타일 등록')
  assert.match(id, /^[\w-]+$/)
  const path = '/styles/' + id
  await check(page).toHaveURL(baseURL + path)
  await check(page.locator('h1')).toHaveText(title)
  await check(page.locator('.info p')).toHaveText(note)
  await capture('01-create.jpg', '등록 후 상세 화면에 ‘여름 단발’과 처음 입력한 메모가 보입니다.')

  const original = await request('GET', path, () => page.reload(), '등록 직후 상세 새로고침')
  assert.equal(original.title, title)
  assert.equal(original.note, note)
  await check(page.locator('.info p')).toHaveText(note)
  const list = await request('GET', '/styles', () => page.locator('.back').click(), '목록 9개 → 10개')
  assert.equal(list[id].title, title)
  await check(cards).toHaveCount(10)
  await search.fill(title)
  await check(cards).toHaveCount(1)
  await capture('02-read.jpg', '새로고침 후 목록으로 돌아와 ‘여름 단발’을 검색하면 한 건이 나옵니다.')
  await cards.getByRole('link').click()
  await check(page).toHaveURL(baseURL + path)
  await page.getByRole('link', { name: '수정' }).click()
  await page.getByLabel('스타일 이름').fill(edited)
  await page.getByLabel('스타일 메모').fill(revised)
  await request('PATCH', path, () => click('수정 저장'), '같은 ID의 이름과 메모 변경')
  await check(page).toHaveURL(baseURL + path)
  await check(page.locator('h1')).toHaveText(edited)
  const updated = await request('GET', path, () => page.reload(), '수정 후 상세 새로고침')
  assert.equal(updated.title, edited)
  assert.equal(updated.note, revised)
  assert.equal(updated.createdAt, original.createdAt)
  await check(page.locator('.info p')).toHaveText(revised)
  await capture('03-update.jpg', '같은 주소를 새로고침해도 ‘여름 단발 C컬’과 변경한 메모가 유지됩니다.')

  await click('삭제')
  await check(page.getByRole('dialog')).toContainText(edited)
  await request('DELETE', path, () => click('삭제하기'), '직접 등록한 항목 삭제')
  await check(page).toHaveURL(baseURL + '/')
  await check(cards).toHaveCount(9)
  await search.fill(title)
  await check(page.getByText('조건에 맞는 스타일이 없어요')).toBeVisible()
  await capture('04-delete.jpg', '삭제 후 목록이 9개로 돌아오고 같은 검색어의 결과는 0건입니다.')
  const missing = await request('GET', path, () => page.goto(path), '삭제한 주소 재조회 → null')
  assert.equal(missing, null)
  await check(page.getByText('스타일을 찾을 수 없어요')).toBeVisible()
  await capture('05-recheck.jpg', '이전 상세 주소를 다시 열면 기록이 없다는 안내가 나옵니다.')

  const report = [
    '# Hairnote 배포 사이트 CRUD 실행 기록', '',
    '배포 주소 [' + baseURL + '](' + baseURL + ') · Chrome ' + browser.version() + ' · 한국 시간(KST)', '',
    '새 익명 계정에서 한 기록의 등록, 조회, 수정, 삭제를 확인했습니다. 아래 시각은 Firebase Realtime Database의 주요 응답을 받은 시각입니다. 삭제 후에는 HTTP 200과 함께 본문이 `null`인지 확인했습니다.', '',
    '| 시각 | 요청 | 확인 내용 | HTTP |', '| --- | --- | --- | --- |',
    ...steps.map(row => '| ' + row.join(' | ') + ' |'), '',
    '캡처는 웹페이지 영역입니다. 각 주소는 캡처 당시 Chrome의 주소를 읽어 기록했습니다. 상세 주소는 삭제한 테스트 기록의 주소입니다.', '',
    ...shots.flatMap(({ file, caption, url }, i) => [
      '## ' + (i + 1) + '. ' + caption, '', '`' + url + '`', '', '![' + caption + '](' + file + ')', '',
    ]),
    '[검증 코드](../../tests/deployment.mjs) · [프로젝트 소개](../../README.md)', '',
  ]
  await mkdir(output, { recursive: true })
  for (const shot of shots) await writeFile(output + '/' + shot.file, shot.image)
  await writeFile(output + '/README.md', report.join('\n'))
  console.table(steps)
} finally {
  await browser.close()
}
