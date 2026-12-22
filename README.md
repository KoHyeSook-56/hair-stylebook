# Hairnote · 나의 헤어 스타일북

마음에 드는 헤어스타일을 사진과 메모로 정리하는 React SPA입니다. 대표 사진 9장 중 한 장을 고르고 이름, 머리 길이, 메모를 기록합니다. 하트를 누른 스타일은 즐겨찾기에 모입니다.

[배포 사이트](https://hairnote-stylebook-56.web.app) · [GitHub 저장소](https://github.com/KoHyeSook-56/hair-stylebook) · [발표 연습](docs/walkthrough.md)

![PC에서 본 헤어 스타일북](docs/home.webp)

## 1분 체험

1. 첫 접속 시 Firebase 익명 로그인이 완료되면 예시 9개가 표시됩니다. 상단의 **스타일 등록**을 누릅니다.
2. 빈 폼을 제출해 필수 항목 표시를 확인합니다. 사진을 선택하고 이름은 ‘여름 단발’, 길이는 ‘단발’, 메모는 ‘턱선 아래 2cm’로 입력합니다. 미리보기가 즉시 바뀝니다.
3. **등록하기**를 누른 뒤 상세 화면을 새로고침합니다. 기록이 그대로 보이는지 확인합니다.
4. **수정**에서 메모를 바꿉니다. 하트를 누른 뒤 **즐겨찾기**에서 해당 기록을 찾습니다.
5. 상세 화면에서 **삭제**를 누르고 확인합니다. 목록에서 ‘여름 단발’을 검색해 빈 결과를 확인합니다.

각 브라우저의 익명 계정에 별도 기록이 저장됩니다. 같은 브라우저와 프로필로 다시 방문해 주세요. 사이트 데이터를 지우거나 시크릿 창을 닫으면 이전 계정의 기록을 복구하기 어렵습니다. 다른 사람에게 상세 링크만 보내면 해당 기록을 볼 수 없습니다. 개인정보는 입력하지 마세요.

## 개발 환경

- React 19, React Router 7, JavaScript, Vite 7
- Firebase Authentication 익명 로그인, Realtime Database REST API, Firebase Hosting
- 순수 CSS, Lucide React 아이콘, Noto Sans KR Variable
- Node.js 24, npm, Node 내장 테스트, Playwright와 Chrome

## 로컬 실행

```sh
git clone https://github.com/KoHyeSook-56/hair-stylebook.git
cd hair-stylebook
npm ci
```

### 개인 Firebase 프로젝트로 실행

Firebase 콘솔에서 웹 앱과 Realtime Database를 만들고 Authentication의 익명 로그인 제공업체를 켭니다. 데이터베이스의 규칙 탭에 [database.rules.json](database.rules.json)을 적용합니다. 저장소의 `.env.example`을 `.env`로 복사하고 웹 앱 설정에서 아래 세 값을 옮깁니다.

| 환경변수 | Firebase 웹 앱 설정 항목 |
| --- | --- |
| VITE_FIREBASE_API_KEY | apiKey |
| VITE_FIREBASE_PROJECT_ID | projectId |
| VITE_FIREBASE_DATABASE_URL | databaseURL |

```sh
npm run dev
```

터미널에 표시된 주소에서 엽니다. 기본 주소는 `http://localhost:5173`입니다. 환경변수를 수정했다면 서버를 다시 시작합니다. `.env`와 디버그 로그는 Git에서 제외합니다. 관리자 키나 서비스 계정 파일을 프런트엔드에 넣지 않습니다.

### Firebase 계정 없이 에뮬레이터로 실행

Java 25 이상이 설치된 환경에서 첫 번째 터미널에 다음 명령을 실행합니다.

```sh
npx firebase-tools@16 emulators:start --only auth,database --project demo-hairnote
```

에뮬레이터가 준비되면 두 번째 터미널을 엽니다.

```sh
npm run dev:emulator
```

`http://127.0.0.1:5173`에서 확인합니다. 이 모드는 로컬 Auth와 Database 에뮬레이터에만 연결됩니다. 배포 사이트는 원격 Firebase에 연결됩니다.

## 라우팅과 구조

| 주소 | 화면 | 역할 |
| --- | --- | --- |
| / | Collection | 전체 목록, 검색, 길이 필터, 정렬 |
| /favorites | Collection | 즐겨찾기 목록 |
| /styles/new | Editor | 신규 등록 |
| /styles/:id | Detail | 상세 조회, 즐겨찾기, 삭제 |
| /styles/:id/edit | Editor | 기존 데이터 조회 후 수정 |
| /guide | Guide | 이용 안내와 익명 계정 주의점 |
| * | NotFound | 잘못된 경로에서 목록으로 복귀 |

- `src/main.jsx`에서 공통 레이아웃과 라우트를 구성합니다. `BookGuard`는 익명 로그인과 첫 데이터 준비를 마친 뒤 기록 화면을 엽니다. 가이드와 404는 로그인 없이도 열립니다.
- `src/pages`는 화면별 데이터와 사용자 동작을 연결합니다. 등록과 수정은 같은 `StyleForm`을 씁니다.
- `src/components`는 Button, BackLink, EmptyState, RequestState, PageTitle, LengthPicker, StyleCard, StylePhoto, LikeButton 등 표시와 동작을 props로 받는 UI를 모아 둡니다.
- `src/hooks/useStyles.js`에서 목록과 상세 조회, 로딩, 실패, 재시도, 즐겨찾기 갱신을 관리합니다.
- `src/lib/firebase.js`는 인증과 원격 요청을 담당합니다. `src/lib/styles.js`는 입력 검증, 검색과 정렬, 첫 방문 예시를 담당합니다.

## 데이터 흐름

기록은 `books/{uid}/styles/{id}`에 저장됩니다. 각 항목에는 title, length, note, photo, liked, createdAt이 있습니다. 사용자 경로에 별도의 initialized 값을 두어 마지막 기록을 삭제해도 예시가 다시 생기지 않습니다.

| 사용자 동작 | 바뀌는 상태 | 보이는 결과 |
| --- | --- | --- |
| 길이 선택, 검색, 정렬 | Collection의 length, query, sort | useMemo가 표시할 목록과 개수를 새로 계산 |
| 입력, 사진 선택 | StyleForm의 fields | 입력값과 미리보기가 함께 갱신 |
| 저장 | errors, busy | 오류를 필드 옆에 표시하거나 입력을 잠그고 저장 진행 표시 |
| 저장 성공 | 라우트와 전역 알림 Context | 상세 화면에서 원격 데이터를 다시 읽고 완료 안내 표시 |
| 하트 클릭 | 원격 liked 갱신 후 현재 조회 결과 변경 | 하트 색 변경, 즐겨찾기에서 해제 시 해당 카드 제거 |
| 삭제 확인 | DELETE 성공 후 목록 이동 | 새 목록이나 빈 상태 표시 |

`useRequest`의 useEffect는 요청 함수, 조회 키, 재시도 횟수에 의존합니다. 화면을 떠나면 정리 함수가 이전 응답의 상태 변경을 막습니다. 요청이 실패하면 다시 시도할 수 있고, 폼에서 저장이 실패하면 입력한 내용을 유지합니다.

## 테스트와 배포

2026년 12월 22일에 아래 항목을 확인했습니다.

| 실행 환경 | 확인한 내용 | 결과 |
| --- | --- | --- |
| Node.js | 필수 입력, 복합 검색, 원본을 유지하는 정렬 | 3건 통과 |
| 로컬 Firebase 에뮬레이터와 Chrome | 등록부터 삭제까지의 흐름, 모바일 오류 복구, 사용자별 접근 제한 | 3건 통과 |
| 배포 사이트와 Chrome | 같은 시나리오를 원격 데이터베이스에서 재검증 | 3건 통과 |

```sh
npm test
npm run test:e2e
npm run build
```

브라우저 테스트는 로컬 에뮬레이터와 개발 서버를 실행한 상태에서 사용합니다. Chrome이 필요합니다. `APP_URL`로 배포 주소를 지정할 수도 있습니다. 브라우저 테스트는 매번 새 익명 계정을 만들어 등록·수정·삭제, 에러 복구, 모바일 화면, 계정 간 접근 차단과 빈 상태를 검사합니다.

배포는 Firebase Hosting을 사용합니다. Firebase 콘솔에서 본인 프로젝트에 웹 앱, 익명 로그인, 데이터베이스와 규칙을 준비한 뒤 아래 명령에서 PROJECT_ID를 바꿉니다.

```sh
npx firebase-tools@16 login
npm run build
npx firebase-tools@16 deploy --only hosting --project PROJECT_ID
```

운영 빌드는 [Firebase Hosting의 예약 URL](https://firebase.google.com/docs/hosting/reserved-urls)인 `/__/firebase/init.json`에서 해당 프로젝트의 웹 설정을 읽습니다. 배포용 키를 소스나 빌드 파일에 직접 넣지 않습니다. 접근 권한은 [사용자별 데이터베이스 규칙](https://firebase.google.com/docs/database/security/rules-conditions)으로 제한합니다. 페이지 주소를 직접 열거나 새로고침해도 React Router가 처리하도록 `firebase.json`에서 index.html로 연결합니다.

[이미지 제작 기록](docs/images.md)에서 기본 이미지의 생성 방법과 프롬프트를 확인할 수 있습니다.
