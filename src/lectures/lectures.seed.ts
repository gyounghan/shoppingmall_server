import { DataSource } from 'typeorm';
import { Lecture } from './entities/lecture.entity';

const lecturesData = [
  // ─── GPS 플로터 ────────────────────────────────────────────────────────────
  {
    title: 'GARMIN GPSMAP 8612xsv 기본 설정 가이드',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    topic: 'GPS 플로터',
    views: 1420,
  },
  {
    title: 'GARMIN ECHOMAP Ultra 2 초기 설정 및 해도 불러오기',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    topic: 'GPS 플로터',
    views: 980,
  },
  {
    title: 'LOWRANCE HDS PRO 12 차트플로터 화면 구성 & 조작법',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    topic: 'GPS 플로터',
    views: 870,
  },
  {
    title: 'SIMRAD NSX 3012 네트워크 연결 및 다기기 설정',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    topic: 'GPS 플로터',
    views: 640,
  },

  // ─── 어군탐지기 ────────────────────────────────────────────────────────────
  {
    title: 'LOWRANCE HDS-12 어군탐지기 감도 & 주파수 최적화',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    topic: '어군탐지기',
    views: 1150,
  },
  {
    title: 'GARMIN 어군탐지기 CHIRP 소나 설정 완전 정복',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    topic: '어군탐지기',
    views: 930,
  },
  {
    title: '트랜스듀서 설치 위치 선정 및 각도 조정 방법',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    topic: '어군탐지기',
    views: 760,
  },
  {
    title: 'SideScan & DownScan 활용 — 수중 지형 읽는 법',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    topic: '어군탐지기',
    views: 580,
  },

  // ─── 레이더 ────────────────────────────────────────────────────────────────
  {
    title: 'FURUNO DRS4D-NXT 레이더 초기 설치 & 보정',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    topic: '레이더',
    views: 820,
  },
  {
    title: 'SIMRAD HALO20 펄스 압축 레이더 민감도 조정',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    topic: '레이더',
    views: 670,
  },
  {
    title: '레이더 목표물 추적(ARPA) 기능 활용 가이드',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    topic: '레이더',
    views: 510,
  },

  // ─── VHF 무선기 ────────────────────────────────────────────────────────────
  {
    title: 'ICOM IC-M510 VHF 무선기 DSC 설정 & 긴급호출',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    topic: 'VHF 무선기',
    views: 730,
  },
  {
    title: 'STANDARD HORIZON GX2400 AIS 수신 연동 설정',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    topic: 'VHF 무선기',
    views: 490,
  },
  {
    title: 'VHF 채널 16번 감시 운용 요령 & 통신 에티켓',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    topic: 'VHF 무선기',
    views: 340,
  },

  // ─── 자동조타 ──────────────────────────────────────────────────────────────
  {
    title: 'GARMIN GHP 20 자동조타 설치 및 캘리브레이션',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    topic: '자동조타',
    views: 610,
  },
  {
    title: 'SIMRAD AP44 오토파일럿 항로 추종 & 수동 조작 전환',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    topic: '자동조타',
    views: 420,
  },

  // ─── AIS ──────────────────────────────────────────────────────────────────
  {
    title: 'AIS 트랜스폰더 설치 & MMSI 번호 등록 방법',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    topic: 'AIS',
    views: 540,
  },
  {
    title: 'AIS 타깃 충돌 위험도 판단 & 회피 전략',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    topic: 'AIS',
    views: 390,
  },

  // ─── NMEA 네트워크 ────────────────────────────────────────────────────────
  {
    title: 'NMEA 2000 네트워크 배선 & 기기 연동 완전 가이드',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    topic: 'NMEA 네트워크',
    views: 870,
  },
  {
    title: 'NMEA 0183 vs NMEA 2000 차이점 & 컨버터 활용',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    topic: 'NMEA 네트워크',
    views: 620,
  },
];

export async function seedLectures(dataSource: DataSource): Promise<void> {
  const repo = dataSource.getRepository(Lecture);

  const existing = await repo.count();
  if (existing > 0) {
    console.log(`  강의 데이터 이미 존재 (${existing}건) — 스킵`);
    return;
  }

  const entities = repo.create(lecturesData.map((d) => ({ ...d, isActive: true })));
  await repo.save(entities);
  console.log(`  강의 ${entities.length}건 등록 완료`);
}
