# Hairnote 배포 사이트 CRUD 실행 기록

배포 주소 [https://hairnote-stylebook-56.web.app](https://hairnote-stylebook-56.web.app) · Chrome 159.0.8154.113 · 한국 시간(KST)

새 익명 계정에서 한 기록의 등록, 조회, 수정, 삭제를 확인했습니다. 아래 시각은 Firebase Realtime Database의 주요 응답을 받은 시각입니다. 삭제 후에는 HTTP 200과 함께 본문이 `null`인지 확인했습니다.

| 시각 | 요청 | 확인 내용 | HTTP |
| --- | --- | --- | --- |
| 2026-12-30 15:00:24 | GET | 첫 방문 목록 조회 | 200 |
| 2026-12-30 15:00:25 | POST | 새 스타일 등록 | 200 |
| 2026-12-30 15:00:26 | GET | 등록 직후 상세 새로고침 | 200 |
| 2026-12-30 15:00:27 | GET | 목록 9개 → 10개 | 200 |
| 2026-12-30 15:00:28 | PATCH | 같은 ID의 이름과 메모 변경 | 200 |
| 2026-12-30 15:00:30 | GET | 수정 후 상세 새로고침 | 200 |
| 2026-12-30 15:00:30 | DELETE | 직접 등록한 항목 삭제 | 200 |
| 2026-12-30 15:00:31 | GET | 삭제한 주소 재조회 → null | 200 |

캡처는 웹페이지 영역입니다. 각 주소는 캡처 당시 Chrome의 주소를 읽어 기록했습니다. 상세 주소는 삭제한 테스트 기록의 주소입니다.

## 1. 등록 후 상세 화면에 ‘여름 단발’과 처음 입력한 메모가 보입니다.

`https://hairnote-stylebook-56.web.app/styles/-PA4XG8GYcNIuMubCir5`

![등록 후 상세 화면에 ‘여름 단발’과 처음 입력한 메모가 보입니다.](01-create.jpg)

## 2. 새로고침 후 목록으로 돌아와 ‘여름 단발’을 검색하면 한 건이 나옵니다.

`https://hairnote-stylebook-56.web.app/`

![새로고침 후 목록으로 돌아와 ‘여름 단발’을 검색하면 한 건이 나옵니다.](02-read.jpg)

## 3. 같은 주소를 새로고침해도 ‘여름 단발 C컬’과 변경한 메모가 유지됩니다.

`https://hairnote-stylebook-56.web.app/styles/-PA4XG8GYcNIuMubCir5`

![같은 주소를 새로고침해도 ‘여름 단발 C컬’과 변경한 메모가 유지됩니다.](03-update.jpg)

## 4. 삭제 후 목록이 9개로 돌아오고 같은 검색어의 결과는 0건입니다.

`https://hairnote-stylebook-56.web.app/`

![삭제 후 목록이 9개로 돌아오고 같은 검색어의 결과는 0건입니다.](04-delete.jpg)

## 5. 이전 상세 주소를 다시 열면 기록이 없다는 안내가 나옵니다.

`https://hairnote-stylebook-56.web.app/styles/-PA4XG8GYcNIuMubCir5`

![이전 상세 주소를 다시 열면 기록이 없다는 안내가 나옵니다.](05-recheck.jpg)

[검증 코드](../../tests/deployment.mjs) · [프로젝트 소개](../../README.md)
