// wedding-private.json 을 Netlify 환경 변수에 붙여 넣을 한 줄로 바꿔 보여 준다.
//   node scripts/private-info.mjs
// 나온 한 줄을 Netlify 의 환경 변수 NEXT_PUBLIC_WEDDING_PRIVATE 값으로 넣고 다시 배포한다.
import fs from 'node:fs';
import path from 'node:path';

const file = path.join(process.cwd(), 'wedding-private.json');

if (!fs.existsSync(file)) {
  console.error('wedding-private.json 이 없습니다. wedding-private.sample.json 을 복사해 이름을 바꾼 뒤 내용을 채워 주세요.');
  process.exit(1);
}

let data;
try {
  data = JSON.parse(fs.readFileSync(file, 'utf8'));
} catch (error) {
  console.error(`wedding-private.json 의 모양이 맞지 않습니다: ${error.message}`);
  process.exit(1);
}

const line = JSON.stringify(data);
const bytes = Buffer.byteLength(line, 'utf8');

console.log(line);
console.error(`\n위 한 줄(${bytes}바이트)을 Netlify 환경 변수 NEXT_PUBLIC_WEDDING_PRIVATE 에 넣어 주세요.`);
if (bytes > 3000) console.error('길이가 깁니다. 실명·전화·계좌처럼 꼭 감출 것만 남기고 나머지는 wedding-config.ts 에 적어 주세요.');
