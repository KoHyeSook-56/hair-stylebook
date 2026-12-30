# Hairnote · 나의 헤어 스타일북

마음에 드는 헤어스타일을 사진과 메모로 정리하는 React SPA입니다. 대표 사진 9장 중 한 장을 고르고 이름, 머리 길이, 메모를 기록합니다. 하트를 누른 스타일은 즐겨찾기에 모입니다.

[배포 사이트](https://hairnote-stylebook-56.web.app) · [배포 화면 5장과 실행 기록](docs/deployment/README.md) · [GitHub 저장소](https://github.com/KoHyeSook-56/hair-stylebook) · [발표 연습](docs/walkthrough.md)

## 배포 사이트에서 확인한 CRUD

**목록 → 등록 → 상세 조회 → 수정 → 삭제 → 목록** 순서로 확인했습니다. 2026년 12월 30일 Chrome에서 [https://hairnote-stylebook-56.web.app](https://hairnote-stylebook-56.web.app)을 새 익명 계정으로 열고, 한 기록을 끝까지 추적했습니다.

| 등록 · POST | 조회 · GET | 수정 · PATCH | 삭제 · DELETE |
| --- | --- | --- | --- |
| [![여름 단발 등록 완료](docs/deployment/01-create.jpg)](docs/deployment/01-create.jpg) | [![여름 단발 검색 결과 1건](docs/deployment/02-read.jpg)](docs/deployment/02-read.jpg) | [![여름 단발 C컬로 수정 후 새로고침](docs/deployment/03-update.jpg)](docs/deployment/03-update.jpg) | [![삭제 완료 알림과 검색 결과 0건](docs/deployment/04-delete.jpg)](docs/deployment/04-delete.jpg) |
| ‘여름 단발’ 등록 후 9개 → 10개 | 새로고침 후 메모 유지, 검색 1건 | 같은 ID에서 이름과 메모 변경 후 새로고침해도 유지 | 10개 → 9개, 같은 검색어로 0건 |

삭제 전과 같은 상세 주소를 다시 열어 [‘스타일을 찾을 수 없어요’ 화면](docs/deployment/05-recheck.jpg)까지 확인했습니다. [검증 코드](tests/deployment.mjs)는 Firebase가 삭제된 기록에 대해 HTTP 200과 함께 `null`을 반환하는지 검사합니다.

## Firebase를 선택한 이유와 연동 과정에서 어려웠던 점

회원가입 없이 바로 써 보고, 새로고침해도 각자의 시술 메모가 남는 스타일북을 만들고 싶었습니다. **Firebase Authentication**의 익명 로그인으로 사용자마다 UID를 발급받고, **Realtime Database**에 `books/{uid}/styles/{id}` 단위로 저장했습니다. 한 건의 이름과 메모만 고칠 때는 REST API의 `PATCH`로 즐겨찾기와 등록일을 유지할 수 있습니다. **Firebase Hosting**에서는 React 앱을 배포하고 상세 주소로 바로 접속할 때도 앱을 열 수 있습니다.

| 연동할 때 풀어야 했던 문제 | 구현한 방법 | 확인 방법 |
| --- | --- | --- |
| 새로고침 때 기존 로그인 복원이 끝나기 전에 새 계정을 만들면 내 기록이 사라진 것처럼 보입니다. | [`startSession`](src/lib/firebase.js)에서 `authStateReady()`를 기다리고, 기존 사용자가 없을 때만 익명 로그인합니다. `openBook`은 동시에 들어온 요청이 같은 로그인 작업을 기다리게 합니다. | 등록과 수정 후 같은 주소를 새로고침해 이름과 메모를 대조했습니다. |
| UID로 저장 경로를 나눠도 다른 계정의 접근을 막아야 합니다. | REST 요청마다 ID 토큰을 보내고 [데이터베이스 규칙](database.rules.json)에서 `auth.uid == $uid`일 때만 읽기와 쓰기를 허용합니다. | [브라우저 테스트](tests/stylebook.spec.js)에서 다른 익명 계정과 비로그인 요청의 읽기가 401 또는 403으로 거절되는지 검사했습니다. |
| 첫 방문과 마지막 기록을 지운 경우는 모두 목록이 비어 있습니다. | 목록 밖에 `initialized`를 남깁니다. 첫 방문에는 `If-Match: null_etag` 조건으로 사용자 경로가 비어 있을 때만 예시를 만듭니다. | 마지막 기록까지 삭제한 뒤 새로고침해도 예시 9개가 다시 생기지 않았습니다. |
| 배포한 상세 주소를 새로고침하면 서버가 해당 경로의 파일을 찾게 됩니다. | [`firebase.json`](firebase.json)의 Hosting 재작성 규칙으로 `index.html`을 열고 React Router가 상세 경로를 해석하게 했습니다. | 등록·수정 후 상세 화면과 삭제 후 같은 주소를 직접 열어 확인했습니다. |

## 1분 체험

1. 첫 접속 시 Firebase 익명 로그인이 완료되면 예시 9개가 표시됩니다. 상단의 **스타일 등록**을 누릅니다.
2. 빈 폼을 제출해 필수 항목 표시를 확인합니다. 사진을 선택하고 이름은 ‘여름 단발’, 길이는 ‘단발’, 메모는 ‘턱선 아래 2cm’로 입력합니다. 미리보기가 즉시 바뀝니다.
3. **등록하기**를 누른 뒤 상세 화면을 새로고침합니다. 기록이 그대로 보이는지 확인합니다.
4. **수정**에서 메모를 바꿉니다. 하트를 누른 뒤 **즐겨찾기**에서 해당 기록을 찾습니다.
5. 상세 화면에서 **삭제**를 누르고 확인합니다. 목록에서 ‘여름 단발’을 검색해 빈 결과를 확인합니다.

각 브라우저의 익명 계정에 별도 기록이 저장됩니다. 같은 브라우저와 프로필로 다시 방문해 주세요. 사이트 데이터를 지우거나 시크릿 창을 닫으면 이전 계정의 기록을 복구하기 어렵습니다. 다른 사람에게 상세 링크만 보내면 해당 기록을 볼 수 없습니다. 개인정보는 입력하지 마세요.

![PC에서 본 헤어 스타일북](docs/home.webp)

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

## 경로에 따라 화면이 바뀌는 과정

[`src/main.jsx`](src/main.jsx)의 `Layout`은 공통 메뉴와 하단을 유지하고 `Outlet`에 현재 경로의 화면을 표시합니다. 아래 첫 다섯 경로는 `BookGuard`에서 익명 로그인과 초기 데이터 준비가 끝나면 열립니다. 이용 가이드와 404 화면은 로그인 없이 열립니다.

| 주소 | 화면 | 데이터와 렌더링 순서 |
| --- | --- | --- |
| `/` | [Collection](src/pages/Collection.jsx) | 목록 조회 → 검색·길이·정렬 조건 적용 → 개수와 카드 표시 |
| `/favorites` | Collection | `favorites`가 참 → 하트를 누른 항목만 표시 → 하트 해제 시 해당 카드 제거 |
| `/styles/new` | [Editor](src/pages/Editor.jsx) | 빈 `StyleForm` → 입력·검증 → POST로 받은 ID의 상세 화면으로 이동 |
| `/styles/:id` | [Detail](src/pages/Detail.jsx) | ID로 한 건 조회 → 사진과 메모 표시 → 삭제 확인 후 DELETE 성공 시 목록으로 이동 |
| `/styles/:id/edit` | Editor | `EditStyle`이 한 건 조회 → 기존 값으로 폼 채우기 → PATCH 성공 후 같은 ID의 상세 화면으로 이동 |
| `/guide` | [Guide](src/pages/Guide.jsx) | 이용 방법과 익명 계정 주의점 표시 |
| `*` | NotFound | 일치하는 경로가 없으면 404 안내와 목록 복귀 버튼 표시 |

## 폴더와 컴포넌트를 나눈 기준

- [`src/pages`](src/pages)는 경로에 맞는 데이터를 선택하고 사용자 동작을 다음 화면으로 연결합니다. 입력 검증과 저장을 담당하는 `StyleForm`은 등록·수정 화면에, 삭제 창을 관리하는 `StyleDetail`은 상세 화면에 두었습니다.
- [`src/components`](src/components)는 여러 화면에서 쓰는 UI를 모았습니다. [UI.jsx](src/components/UI.jsx)의 `Button`, `BackLink`, `PageTitle`, `EmptyState`, `RequestState`, `LengthPicker`는 버튼·제목·상태·선택 방식을 통일합니다. [StyleCard.jsx](src/components/StyleCard.jsx)의 `StyleCard`는 목록과 즐겨찾기에서, `StylePhoto`는 카드·상세·미리보기에서, `LikeButton`은 카드와 상세에서 씁니다.
- [`src/hooks`](src/hooks/useStyles.js)는 요청과 결과 갱신을 관리합니다. 목록의 `useStyles(book)`은 배열을, 상세와 수정의 `useStyles(book, id)`는 한 건을 읽습니다. 로딩·오류·재시도 처리를 공유하고, `updateLike`에서 배열의 해당 항목 또는 상세 객체만 교체합니다.
- [`src/lib`](src/lib)는 화면과 독립적인 로직을 둡니다. [firebase.js](src/lib/firebase.js)는 인증과 REST 통신을, [styles.js](src/lib/styles.js)는 검증·검색·정렬과 예시 생성을 담당합니다.

### 조회 중, 실패, 성공과 빈 화면

[`RequestState`](src/components/UI.jsx)는 `BookGuard`에서 로그인 준비 상태를, `Collection`에서 목록을, `Detail`과 `EditStyle`에서 한 건의 조회 상태를 처리합니다.

| 조건 | 화면과 다음 동작 |
| --- | --- |
| 조회 중 · `request.loading` | 응답을 기다리는 동안 로딩 표시와 안내 문구가 보입니다. |
| 요청 실패 · `request.error` | 오류와 **다시 시도** 버튼을 표시합니다. 누르면 `retry()`가 `attempt`를 늘려 다시 조회합니다. |
| 상세 조회 성공 · 데이터가 `null` | 삭제된 기록이면 ‘스타일을 찾을 수 없어요’와 목록 복귀 버튼을 표시합니다. |
| 조회 성공 · 데이터가 있음 | `children`을 렌더링해 카드 목록, 상세 내용 또는 기존 값을 채운 수정 폼을 보여 줍니다. |
| 목록 조회 성공 · 표시할 항목이 0개 | 빈 배열도 `children`으로 넘어갑니다. `Collection`은 검색 조건이 있으면 초기화, 즐겨찾기가 비면 둘러보기, 전체 기록이 비면 첫 등록 버튼을 보여 줍니다. |

### 사용자 동작과 상태 변화

| 사용자 동작 | 바뀌는 상태와 코드 | 보이는 결과 |
| --- | --- | --- |
| ‘단발’ 선택 | `LengthPicker`가 부모에게 받은 `onChange('단발')` 호출 → `Collection`의 `setLength` 실행 | 새 `length`가 `value`로 전달되어 단발 버튼이 선택되고, 기본 예시 9개 중 2개만 표시 |
| 검색·정렬 | `query` 또는 `sort` 변경 → `useMemo`가 `selectStyles` 재실행 | 서버 재요청 없이 표시할 카드와 개수 갱신 |
| 이름·메모 입력, 사진 선택 | `StyleForm`의 `change`가 `fields` 갱신 | 미리보기와 글자 수 갱신 |
| 빈 폼 제출 | `validate(fields)` → `setErrors(issues)` 후 제출 중단 | 이름·길이·메모 옆에 각각 오류 안내 |
| 검증 통과 후 저장 | `busy=true`로 입력과 중복 제출 차단 | ‘저장 중…’ 표시 → 성공 시 상세 재조회와 완료 알림 |
| 저장 실패 | `errors.submit` 설정, `busy=false`, `fields` 유지 | 오류를 읽고 입력한 내용 그대로 다시 저장 가능 |
| 하트 클릭 | `setLiked` 성공 후 `updateLike`로 `liked` 반영 | 하트 색 변경, 즐겨찾기에서 해제 시 해당 카드 제거 |
| 삭제 확인 | `confirmDelete` → `removeStyle` 성공 → `navigate('/')` | 목록 재조회 후 남은 카드 또는 첫 등록 안내 표시 |

[`useRequest`](src/hooks/useStyles.js)의 `useEffect`는 첫 렌더링 후 실행됩니다. 의존성 `[load, key, attempt]`에서 `load`는 실행할 함수, `key`는 조회 대상, `attempt`는 재시도 횟수입니다. 함수나 대상이 바뀌면 새 요청을 보내고, 같은 대상을 다시 읽을 때는 `attempt`를 늘립니다. 정리 함수는 `active=false`로 이전 응답이 새 결과를 덮어쓰지 않게 합니다.

## 테스트와 배포

| 실행 환경과 확인일 | 확인한 내용 | 결과 |
| --- | --- | --- |
| Node.js · 2026-12-30 | 필수 입력, 복합 검색, 원본을 유지하는 정렬 | 3건 통과 |
| 로컬 Firebase 에뮬레이터와 Chrome · 2026-12-22 | 등록부터 삭제까지의 흐름, 모바일 오류 복구, 사용자별 접근 제한 | 3건 통과 |
| 배포 사이트와 Chrome · 2026-12-30 | CRUD와 저장 실패 복구, 모바일 화면, 사용자별 접근 제한과 빈 목록 | 3건 통과 |
| 배포 사이트와 Chrome · 2026-12-30 | 같은 ID의 등록, 새로고침, 수정, 삭제 및 재조회 | [화면 5장과 응답 기록](docs/deployment/README.md) |

```sh
npm test
npm run test:e2e
npm run build
```

브라우저 테스트는 로컬 에뮬레이터와 개발 서버를 실행한 상태에서 사용합니다. Chrome이 필요합니다. `APP_URL`로 배포 주소를 지정할 수도 있습니다. 브라우저 테스트는 매번 새 익명 계정을 만들어 등록·수정·삭제, 에러 복구, 모바일 화면, 계정 간 접근 차단과 빈 상태를 검사합니다.

배포 화면을 다시 기록하려면 Chrome과 의존성을 설치한 후 `npm run evidence`를 실행합니다. 이 명령은 위 Hairnote 배포 주소에서 새 익명 세션을 만들고 테스트용 스타일 한 건을 등록·수정·삭제합니다. 검증을 통과하면 `docs/deployment`의 화면 5장과 실행 기록을 교체합니다.

배포는 Firebase Hosting을 사용합니다. Firebase 콘솔에서 본인 프로젝트에 웹 앱, 익명 로그인, 데이터베이스와 규칙을 준비한 뒤 아래 명령에서 PROJECT_ID를 바꿉니다.

```sh
npx firebase-tools@16 login
npm run build
npx firebase-tools@16 deploy --only hosting --project PROJECT_ID
```

운영 빌드는 [Firebase Hosting의 예약 URL](https://firebase.google.com/docs/hosting/reserved-urls)인 `/__/firebase/init.json`에서 해당 프로젝트의 웹 설정을 읽습니다. 배포용 키를 소스나 빌드 파일에 직접 넣지 않습니다. 접근 권한은 [사용자별 데이터베이스 규칙](https://firebase.google.com/docs/database/security/rules-conditions)으로 제한합니다. 페이지 주소를 직접 열거나 새로고침해도 React Router가 처리하도록 `firebase.json`에서 index.html로 연결합니다.

[이미지 제작 기록](docs/images.md)에서 기본 이미지의 생성 방법과 프롬프트를 확인할 수 있습니다.
