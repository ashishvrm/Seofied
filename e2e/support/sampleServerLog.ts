import { gzipSync } from 'node:zlib';

/**
 * A week of combined-format access log for the seeded client's audit fixture pages
 * (halcyon.example/page-N): real Googlebot (66.249.66.1 verifies by DNS), a fake Googlebot
 * (scanme.nmap.org's address, which doesn't), AI and SEO crawlers, scripts and visitors.
 */
export function sampleServerLog(): Buffer {
  const lines: string[] = [];
  const GOOGLEBOT_MOBILE =
    'Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)';
  const GOOGLEBOT_DESKTOP = 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)';
  const visitors = [
    { ip: '45.33.32.156', agent: GOOGLEBOT_DESKTOP, every: 9 },
    { ip: '20.171.207.1', agent: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)', every: 3 },
    { ip: '52.230.152.1', agent: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot', every: 5 },
    { ip: '34.162.0.1', agent: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)', every: 4 },
    {
      ip: '44.221.181.1',
      agent: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)',
      every: 6,
    },
    { ip: '54.36.148.1', agent: 'Mozilla/5.0 (compatible; AhrefsBot/7.0; +http://ahrefs.com/robot/)', every: 4 },
    { ip: '198.51.100.20', agent: 'curl/8.4.0', every: 7 },
    {
      ip: '81.2.69.142',
      agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_6) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',
      every: 1,
    },
  ];
  const status = (page: number) => (page % 13 === 7 ? 404 : page % 17 === 9 ? 301 : 200);
  const path = (page: number) => (page === 0 ? '/' : `/page-${page}`);
  let sequence = 0;
  for (let day = 1; day <= 7; day += 1) {
    for (let hour = 0; hour < 24; hour += 2) {
      const stamp = `${String(day).padStart(2, '0')}/Oct/2026:${String(hour).padStart(2, '0')}:14:07 +0000`;
      // Googlebot crawls the linked pages, an old campaign URL, a parameter URL and its assets.
      const googlePages = [0, 1, 2, 3, 5, 7, 9, 12, 14, 18, 20 + (hour % 10)];
      for (const page of googlePages) {
        const agent = page % 4 === 0 ? GOOGLEBOT_DESKTOP : GOOGLEBOT_MOBILE;
        lines.push(`66.249.66.1 - - [${stamp}] "GET ${path(page)} HTTP/1.1" ${status(page)} 18234 "-" "${agent}"`);
      }
      lines.push(`66.249.66.1 - - [${stamp}] "GET /spring-campaign-2024 HTTP/1.1" 200 9120 "-" "${GOOGLEBOT_MOBILE}"`);
      lines.push(`66.249.66.1 - - [${stamp}] "GET /page-3?sort=newest&session=abc HTTP/1.1" 200 18234 "-" "${GOOGLEBOT_MOBILE}"`);
      lines.push(`66.249.66.1 - - [${stamp}] "GET /assets/app.${day}.js HTTP/1.1" 200 120334 "-" "${GOOGLEBOT_MOBILE}"`);
      if (day === 4 && hour >= 10 && hour <= 14) lines.push(`66.249.66.1 - - [${stamp}] "GET /page-2 HTTP/1.1" 503 0 "-" "${GOOGLEBOT_MOBILE}"`);
      for (const visitor of visitors) {
        if (sequence % visitor.every !== 0) continue;
        const page = (sequence * 7 + visitor.every) % 30;
        const target = visitor.agent === GOOGLEBOT_DESKTOP ? '/wp-login.php' : path(page);
        lines.push(
          `${visitor.ip} - - [${stamp}] "GET ${target} HTTP/1.1" ${target === '/wp-login.php' ? 404 : status(page)} 5120 "https://www.google.com/" "${visitor.agent}"`,
        );
      }
      sequence += 1;
    }
  }
  lines.push('this line is not part of any log format');
  return gzipSync(`${lines.join('\n')}\n`);
}
