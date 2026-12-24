import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  DISCORD_URL,
  HOME_DESCRIPTION,
  HOME_TITLE,
  HOURS_DESCRIPTION,
  PUBLIC_PATHS,
  PURDUE_HACKERS_URL,
  SITE_ORIGIN,
  hoursTitle,
  makerspaceJsonLd,
  serializeJsonLd,
} from '../src/lib/seo.ts';

test('robots.txt allows search and AI crawlers and points at the sitemap', async () => {
  const robots = await readFile(new URL('../public/robots.txt', import.meta.url), 'utf8');
  for (const agent of [
    'User-agent: *',
    'User-agent: GPTBot',
    'User-agent: OAI-SearchBot',
    'User-agent: ClaudeBot',
    'User-agent: PerplexityBot',
    'User-agent: Google-Extended',
  ]) {
    assert.match(
      robots,
      new RegExp(`^${agent.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'm'),
    );
  }
  assert.match(robots, /^Allow: \/$/m);
  assert.match(robots, /^Sitemap: https:\/\/makerspace\.purduehackers\.com\/sitemap\.xml$/m);
});

test('sitemap lists every public makerspace route', async () => {
  const sitemap = await readFile(new URL('../public/sitemap.xml', import.meta.url), 'utf8');
  for (const path of PUBLIC_PATHS) {
    const loc = new URL(path, SITE_ORIGIN).href;
    assert.match(sitemap, new RegExp(`<loc>${loc.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</loc>`));
  }
  assert.equal([...sitemap.matchAll(/<loc>/g)].length, PUBLIC_PATHS.length);
});

test('homepage and hours copy stay factual and query-specific', () => {
  assert.equal(HOME_TITLE, 'HIVE Makerspace at Purdue University | Purdue Hackers');
  assert.match(HOME_DESCRIPTION, /HIVE Makerspace at Purdue University \(BHEE 270\/280\)/);
  assert.match(HOME_DESCRIPTION, /Purdue Hackers/);
  assert.match(HOURS_DESCRIPTION, /HIVE Makerspace at Purdue University \(BHEE 270\/280\)/);
  assert.equal(hoursTitle('Dec 24 - 30'), 'HIVE Makerspace hours at Purdue University | Dec 24 - 30');
  for (const text of [HOME_TITLE, HOME_DESCRIPTION, HOURS_DESCRIPTION, hoursTitle('Dec 24 - 30')]) {
    assert.equal(text.includes('\u2014'), false);
    assert.equal(text.includes('\u2013'), false);
  }
});

test('JSON-LD describes HIVE Makerspace and links Purdue Hackers', () => {
  const jsonLd = makerspaceJsonLd();
  const graph = jsonLd['@graph'];
  const place = graph.find((node) => node['@type'] === 'Place');
  const makerspace = graph.find(
    (node) => node['@type'] === 'Organization' && node.name === 'HIVE Makerspace',
  );
  const purdueHackers = graph.find(
    (node) => node['@type'] === 'Organization' && node.name === 'Purdue Hackers',
  );

  assert.equal(place?.address.streetAddress, 'BHEE 270/280');
  assert.equal(makerspace?.url, `${SITE_ORIGIN}/`);
  assert.equal(purdueHackers?.url, PURDUE_HACKERS_URL);
  assert.deepEqual(purdueHackers?.sameAs, [DISCORD_URL]);
  assert.equal(makerspace?.parentOrganization['@id'], purdueHackers?.['@id']);
});

test('JSON-LD serialization escapes script-breaking characters', () => {
  const serialized = serializeJsonLd({ headline: '</script><p>x' });
  assert.equal(serialized.includes('</script>'), false);
  assert.match(serialized, /\\u003c\/script>/);
});
