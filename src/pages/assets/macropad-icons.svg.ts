import { symbols } from '../../data/key-icons';

export const prerender = true;

export function GET() {
  const icons = symbols.map((path, i) => {
    const x = 8 + (i % 3) * 48;
    const y = 8 + Math.floor(i / 3) * 48;
    return `<path transform="translate(${x} ${y})" d="${path}"/>`;
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="36mm" height="24mm" viewBox="0 0 144 96">
    <title>Six keycap icons from Purdue Hackers</title>
    ${icons.join('\n    ')}
  </svg>`;
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml' } });
}
