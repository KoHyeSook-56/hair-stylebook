import { Button, EmptyState, PageTitle } from '../components/UI'

export function Guide() {
  return <section className="guide">
    <PageTitle title="이용 가이드" eyebrow="HAIRNOTE GUIDE" />
    <h2>처음 열면 예시 9개가 보여요</h2>
    <p>예시도 자유롭게 수정하고 삭제할 수 있어요. 하트가 채워진 사진은 즐겨찾기에 모입니다. 머리 길이와 검색어를 함께 쓰면 원하는 스타일을 더 빨리 찾을 수 있어요.</p>
    <h2>내 스타일을 기록해 보세요</h2>
    <p>스타일 등록에서 대표 사진을 고르고 이름, 머리 길이, 메모를 입력하세요. 등록한 뒤에는 사진을 누르면 자세한 메모를 보거나 기록을 수정하고 삭제할 수 있어요.</p>
    <h2>같은 브라우저에서 다시 열어 주세요</h2>
    <p>Firebase 익명 계정으로 자동 로그인해 기록을 저장해요. 다른 브라우저나 기기에서는 새 스타일북이 열립니다. 사이트 데이터를 지우거나 시크릿 창을 닫으면 기존 기록에 다시 접근할 수 없어요. 고객 이름이나 연락처 등 개인정보는 적지 마세요.</p>
    <Button to="/">스타일북으로</Button>
  </section>
}

export function NotFound() {
  return <EmptyState title="404 · 페이지를 찾을 수 없어요" description="주소를 확인하거나 스타일북으로 돌아가세요.">
    <Button to="/">스타일북으로</Button>
  </EmptyState>
}
