import { DataSource } from 'typeorm';
import { Notice } from './entities/notice.entity';

const noticesData = [
  {
    title: '명장쇼핑몰 서비스 오픈 안내',
    content: '안녕하세요, 명장쇼핑몰입니다.\n\n해양 전자기기 전문 쇼핑몰 명장이 공식 오픈하였습니다.\n\nGPS 플로터, 어군탐지기, 레이더, VHF 무선기 등 국내외 최고 브랜드의 제품을 한곳에서 만나보세요.\n\n앞으로도 더 좋은 서비스로 보답하겠습니다. 감사합니다.',
    isImportant: true,
  },
  {
    title: '제품 A/S 및 사용성 서비스 이용 안내',
    content: '명장쇼핑몰에서 구매하신 제품의 A/S 및 사용 문의는 [사용성 서비스] 메뉴를 이용해 주세요.\n\n■ 접수 방법\n- 로그인 후 사용성 서비스 페이지에서 신청\n- 구매하신 제품 선택 → 서비스 유형 선택 → 문의 내용 작성\n\n■ 처리 기간\n- 일반 문의: 1~2 영업일 이내\n- A/S 접수: 3~5 영업일 이내\n\n문의사항이 있으시면 고객지원 문의답변 메뉴를 이용해 주세요.',
    isImportant: true,
  },
  {
    title: '설 연휴 배송 및 고객센터 운영 안내',
    content: '설 연휴 기간 배송 및 고객센터 운영 일정을 안내드립니다.\n\n■ 배송 지연 기간: 1월 28일(화) ~ 2월 2일(일)\n■ 정상 배송 재개: 2월 3일(월)\n\n연휴 기간 중 접수된 주문은 2월 3일부터 순차적으로 처리될 예정입니다.\n\n고객 여러분의 양해를 부탁드립니다.',
    isImportant: false,
  },
  {
    title: '개인정보처리방침 개정 안내',
    content: '개인정보처리방침이 아래와 같이 개정되었음을 알려드립니다.\n\n■ 시행일: 2026년 2월 1일\n■ 주요 변경 내용\n- 수집하는 개인정보 항목 구체화\n- 개인정보 보유 기간 명확화\n- 제3자 제공 내역 업데이트\n\n자세한 내용은 개인정보처리방침 페이지를 확인해 주세요.',
    isImportant: false,
  },
  {
    title: '신규 브랜드 입점 안내 — HUMMINBIRD',
    content: '안녕하세요, 명장쇼핑몰입니다.\n\n세계적인 어군탐지기 브랜드 HUMMINBIRD 제품이 새롭게 입점되었습니다.\n\nHELIX 시리즈를 비롯한 다양한 어군탐지기 라인업을 만나보세요.\n\n입점 기념 특가 이벤트도 준비되어 있으니 많은 관심 부탁드립니다.',
    isImportant: false,
  },
];

export async function seedNotices(dataSource: DataSource): Promise<void> {
  const repo = dataSource.getRepository(Notice);
  const existing = await repo.count();
  if (existing > 0) {
    console.log(`  공지사항 이미 존재 (${existing}건) — 스킵`);
    return;
  }
  const entities = repo.create(noticesData.map((d) => ({ ...d, isActive: true })));
  await repo.save(entities);
  console.log(`  공지사항 ${entities.length}건 등록 완료`);
}
