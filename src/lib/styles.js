export const lengths = ['숏컷', '단발', '미디엄', '롱']

export const examples = [
  ['롱 레이어드 S컬펌', '롱', '광대 아래부터 굵은 S컬을 넣고 얼굴 옆머리는 자연스럽게 뒤로 넘긴다. 앞머리는 길게 남겨 두기.'],
  ['시크한 태슬컷', '단발', '턱선에서 일자로 자른 단발. 귀 뒤로 넘겼을 때 앞쪽에 가는 모발 몇 가닥이 남도록 한다.'],
  ['밀크브라운 빌드펌', '미디엄', '쇄골에 닿는 기장에 가벼운 층을 내고 C컬과 S컬을 섞어 뒷모습에 볼륨을 준다.'],
  ['볼륨 픽시컷', '숏컷', '목덜미는 짧게 정리하고 뒤통수에 둥근 볼륨을 남긴다. 옆머리는 귀가 살짝 보이도록 다듬기.'],
  ['내추럴 히피펌', '롱', '앞머리부터 끝까지 잔잔한 웨이브가 이어지는 스타일. 컬 크기는 너무 작지 않게 한다.'],
  ['쇄골 허쉬컷', '미디엄', '옆머리를 턱선부터 연결하고 끝은 바깥으로 살짝 뻗치게 연출한다.'],
  ['허니 브라운 단발펌', '단발', '가벼운 시스루 뱅과 굵은 웨이브를 함께 연출한다. 옆 볼륨은 귀 높이에서 살리기.'],
  ['실키 스트레이트', '롱', '층을 적게 내어 차분한 느낌을 살린다. 뒤에서 볼 때 끝이 완만한 U자가 되도록 정리한다.'],
  ['소프트 쇼트 보브', '숏컷', '긴 앞머리를 옆으로 넘기고 정수리부터 목선까지 부드럽게 층을 연결한다.'],
].map(([title, length, note], i) => ({ title, length, note, photo: i + 1 }))

export function initialBook() {
  const now = Date.now()
  const entries = examples.map((style, i) => [
    'sample-' + style.photo,
    { ...style, liked: [0, 3, 6].includes(i), createdAt: now - i },
  ])
  return { initialized: true, styles: Object.fromEntries(entries) }
}

export function validate({ title, note, length }) {
  const errors = {}
  if (!title.trim()) errors.title = '스타일 이름을 입력해 주세요.'
  else if (title.length > 40) errors.title = '40자 이내로 입력해 주세요.'
  if (!lengths.includes(length)) errors.length = '머리 길이를 선택해 주세요.'
  if (!note.trim()) errors.note = '스타일 메모를 입력해 주세요.'
  else if (note.length > 600) errors.note = '600자 이내로 입력해 주세요.'
  return errors
}

export function selectStyles(items, { query, length, sort, favorites }) {
  const word = query.trim().toLowerCase()
  return items.filter(item =>
    (!favorites || item.liked) && (!length || length === item.length) &&
    [item.title, item.note, item.length].some(value => value.toLowerCase().includes(word))
  ).sort((a, b) => {
    if (sort === 'name') return a.title.localeCompare(b.title, 'ko')
    return sort === 'old' ? a.createdAt - b.createdAt : b.createdAt - a.createdAt
  })
}
