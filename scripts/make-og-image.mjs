/*
 * 링크 미리보기 사진 만들기
 * 카카오톡 등에 주소를 붙였을 때 뜨는 사진은 가로로 긴 모양(1200×630)이라,
 * 세로 사진을 그대로 쓰면 가운데만 잘려 사람이 반쯤 잘린다.
 * 대표 사진에서 사람이 있는 높이를 골라 잘라 public/images/og.jpg 로 저장한다.
 *
 * 쓰는 법 (대표 사진을 바꿨을 때 다시 실행):
 *   node scripts/make-og-image.mjs            ← 지금 사진에 맞춘 위치(0.84)로 자르기
 *   node scripts/make-og-image.mjs 0.3        ← 위에서 30% 지점부터 자르기 (0 = 맨 위, 1 = 맨 아래)
 */
import sharp from 'sharp';

const SOURCE = 'public/images/main.jpeg';
const TARGET = 'public/images/og.jpg';
const WIDTH = 1200;
const HEIGHT = 630;

const position = Number(process.argv[2] ?? 0.84);
const { width, height } = await sharp(SOURCE).metadata();
const cropHeight = Math.min(height, Math.round((width * HEIGHT) / WIDTH));
const top = Math.round((height - cropHeight) * Math.min(Math.max(position, 0), 1));

await sharp(SOURCE)
  .extract({ left: 0, top, width, height: cropHeight })
  .resize(WIDTH, HEIGHT)
  .jpeg({ quality: 86, mozjpeg: true })
  .toFile(TARGET);

console.log(`${TARGET} 저장: 원본 ${width}×${height} 에서 위쪽 ${top}px 부터 ${cropHeight}px 높이를 잘랐습니다.`);
