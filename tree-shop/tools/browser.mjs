// QA용: 캐시된 headless chromium을 띄운다. const {browser} = await launch()
import { chromium } from 'playwright-core';
import { readdirSync, existsSync } from 'node:fs';
import { homedir } from 'node:os';

const CACHE = `${homedir()}/.cache/ms-playwright`;
export function findChrome() {
  for (const dir of readdirSync(CACHE).filter((d) => d.startsWith('chromium'))) {
    const p = `${CACHE}/${dir}/chrome-headless-shell-linux64/chrome-headless-shell`;
    if (existsSync(p)) return p;
  }
  throw new Error('headless chromium을 찾지 못했습니다');
}
export const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true };
export async function launch() {
  return { browser: await chromium.launch({ executablePath: findChrome() }) };
}
