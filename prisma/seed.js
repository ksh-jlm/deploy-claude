/**
 * 개발/성능 검증용 시드 데이터.
 *   node prisma/seed.js          → 기본 12건
 *   node prisma/seed.js 100      → 100건 (AC-22 성능 측정용)
 *   node prisma/seed.js 100 --reset → 기존 데이터 삭제 후 생성
 */
import 'dotenv/config';
import prisma from '../src/lib/prisma.js';

const SAMPLES = [
  '기획서 초안 작성',
  '회의 자료 준비',
  '점심 예약',
  '주간 리포트 정리',
  '코드 리뷰 요청 확인',
  '배포 체크리스트 점검',
  '고객 문의 회신',
  '테스트 케이스 보강',
  '데이터베이스 백업 확인',
  '디자인 시안 피드백',
  '월간 지표 대시보드 갱신',
  '팀 회고 안건 정리',
];

async function main() {
  const count = Number(process.argv[2]) || SAMPLES.length;
  const reset = process.argv.includes('--reset');

  if (reset) {
    const { count: deleted } = await prisma.todo.deleteMany({});
    console.log(`기존 데이터 ${deleted}건 삭제`);
  }

  const rows = Array.from({ length: count }, (_, i) => ({
    content: count <= SAMPLES.length ? SAMPLES[i] : `${SAMPLES[i % SAMPLES.length]} #${i + 1}`,
    isCompleted: i % 3 === 0,
    completedAt: i % 3 === 0 ? new Date() : null,
  }));

  const result = await prisma.todo.createMany({ data: rows });
  console.log(`할일 ${result.count}건 생성 완료`);
}

main()
  .catch((err) => {
    console.error('시드 실패:', err.message);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
