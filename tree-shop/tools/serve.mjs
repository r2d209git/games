// 의존성 없는 정적 서버. 사용: node tools/serve.mjs [포트] [주소]
// 기본은 이 컴퓨터에서만 열린다. 같은 공유기의 휴대전화에서 열려면: node tools/serve.mjs 8080 0.0.0.0
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const PORT = Number(process.argv[2] ?? 8080);
const HOST = process.argv[3] ?? '127.0.0.1';
const LOCAL = HOST === '127.0.0.1';
// 점으로 시작하는 이름은 내주지 않는다. 작업 문서(docs)는 이 컴퓨터에서만 보인다.
const SERVED = LOCAL ? /^(index\.html|(css|js|audio|docs)(\/[\w-][\w.-]*)+)$/ : /^(index\.html|(css|js|audio)(\/[\w-][\w.-]*)+)$/;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.mp3': 'audio/mpeg',
};

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x').pathname;
    const path = url === '/' ? '/index.html' : decodeURIComponent(url);
    const file = resolve(ROOT, `.${path}`);
    // 주소가 아니라 다 풀린 실제 경로로 검사한다(%2e%2e%2f 따위로 빠져나가지 못하게)
    if (!SERVED.test(relative(ROOT, file).split(sep).join('/'))) throw new Error('not served');
    const body = await readFile(file);
    res.writeHead(200, {
      'content-type': TYPES[extname(file)] ?? 'application/octet-stream',
      'cache-control': 'no-store', 'x-content-type-options': 'nosniff',
    });
    res.end(body);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('없는 길입니다.');
  }
}).listen(PORT, HOST, () => console.log(`트리 가게: http://${HOST}:${PORT}/`));
