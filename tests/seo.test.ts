import { matchingModes } from '../src/data/equipment.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  AFTERHOURS_URL,
  BRINTON_URL,
  DISCORD_URL,
  ECE_URL,
  GRANTS_URL,
  HOME_DESCRIPTION,
  HOME_TITLE,
  HOURS_DESCRIPTION,
  PUBLIC_PATHS,
  PURDUE_HACKERS_URL,
  SITE_NAME,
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
  assert.equal(SITE_NAME, 'The Makerspace');
  assert.equal(HOME_TITLE, 'The Makerspace at Purdue ECE | Purdue Hackers');
  assert.match(HOME_DESCRIPTION, /The Makerspace/);
  assert.match(HOME_DESCRIPTION, /BHEE 280N/);
  assert.match(HOME_DESCRIPTION, /Purdue ECE/);
  assert.match(HOME_DESCRIPTION, /no application/);
  assert.match(HOME_DESCRIPTION, /Purdue Hackers/);
  assert.match(HOURS_DESCRIPTION, /The Makerspace in BHEE 280N at Purdue ECE/);
  assert.equal(hoursTitle('Dec 24 - 30'), 'The Makerspace hours at Purdue University | Dec 24 - 30');
  for (const text of [HOME_TITLE, HOME_DESCRIPTION, HOURS_DESCRIPTION, hoursTitle('Dec 24 - 30')]) {
    assert.equal(text.includes('\u2014'), false);
    assert.equal(text.includes('\u2013'), false);
    assert.equal(/HIVE Makerspace/i.test(text), false);
  }
});

test('JSON-LD describes The Makerspace at Purdue ECE and links Purdue Hackers', () => {
  const jsonLd = makerspaceJsonLd();
  const graph = jsonLd['@graph'];
  const place = graph.find((node) => node['@type'] === 'Place' && node.name === SITE_NAME);
  const makerspace = graph.find(
    (node) => node['@type'] === 'Organization' && node.name === SITE_NAME,
  );
  const purdueHackers = graph.find(
    (node) => node['@type'] === 'Organization' && node.name === 'Purdue Hackers',
  );
  const afterhours = graph.find(
    (node) => node['@type'] === 'NGO' && node.name === 'The Afterhours Foundation, Inc.',
  );
  const ece = graph.find(
    (node) => node['@type'] === 'CollegeOrUniversity' && node.alternateName === 'Purdue ECE',
  );
  const brinton = graph.find(
    (node) => node['@type'] === 'Person' && node.name === 'Chris Brinton',
  );

  assert.equal(place?.address.streetAddress, 'BHEE 280N, 465 Northwestern Ave');
  assert.equal(place?.containedInPlace.name, 'Max W. & Maileen Brown Family Hall');
  assert.equal(makerspace?.url, `${SITE_ORIGIN}/`);
  assert.equal(purdueHackers?.url, PURDUE_HACKERS_URL);
  assert.deepEqual(purdueHackers?.sameAs, [DISCORD_URL]);
  assert.equal(purdueHackers?.subjectOf.url, GRANTS_URL);
  assert.equal(makerspace?.parentOrganization['@id'], purdueHackers?.['@id']);
  assert.equal(purdueHackers?.parentOrganization['@id'], afterhours?.['@id']);
  assert.equal(afterhours?.url, AFTERHOURS_URL);
  assert.equal(ece?.url, ECE_URL);
  assert.equal(brinton?.url, BRINTON_URL);
  assert.equal(purdueHackers?.member.roleName, 'Faculty advisor');
  assert.equal(purdueHackers?.member.member['@id'], brinton?.['@id']);
  assert.match(purdueHackers?.description ?? '', /About half of members are ECE and MechE students/);
  assert.equal(JSON.stringify(jsonLd).includes('HIVE Makerspace'), false);
});

test('homepage copy includes ECE advisor and membership facts', async () => {
  const homepage = await readFile(new URL('../src/pages/index.astro', import.meta.url), 'utf8');
  assert.match(homepage, /About half of Purdue Hackers are ECE and MechE students/);
  assert.match(homepage, /Prof\. Chris Brinton/);
  assert.match(homepage, /Purdue ECE/);
});

test('public pages use The Makerspace and never HIVE Makerspace', async () => {
  const pages = await Promise.all([
    readFile(new URL('../src/pages/index.astro', import.meta.url), 'utf8'),
    readFile(new URL('../src/pages/hours.astro', import.meta.url), 'utf8'),
    readFile(new URL('../src/lib/seo.ts', import.meta.url), 'utf8'),
  ]);
  for (const page of pages) {
    assert.equal(/HIVE Makerspace/i.test(page), false);
  }
  assert.match(pages[0], /<span>The<\/span> Makerspace/);
  assert.match(pages[1], /The Makerspace/);
  assert.match(pages[2], /SITE_NAME = 'The Makerspace'/);
});

test('JSON-LD serialization escapes script-breaking characters', () => {
  const serialized = serializeJsonLd({ headline: '</script><p>x' });
  assert.equal(serialized.includes('</script>'), false);
  assert.match(serialized, /\\u003c\/script>/);
});

test('the home page links every guide and each uses the shared equipment inventory', async () => {
  const home = await readFile(new URL('../src/pages/index.astro', import.meta.url), 'utf8');
  for (const path of PUBLIC_PATHS.slice(1)) {
    assert.ok(home.includes(`href="${path}"`));
    const page = await readFile(new URL(`../src/pages${path}.astro`, import.meta.url), 'utf8');
    assert.ok(page.includes(`path="${path}"`));
    if (path !== '/hours') assert.ok(page.includes('../data/equipment'));
  }
});

test('print fit uses the reachable volume per nozzle in the given orientation', () => {
  assert.equal(matchingModes(250, 220, 270).length, 3);
  assert.equal(matchingModes(250, 221, 270).length, 2);
  assert.equal(matchingModes(300, 320, 325).length, 2);
  assert.deepEqual(matchingModes(310, 200, 100), ['Bambu Lab H2D Pro (single nozzle)']);
  assert.deepEqual(matchingModes(325, 320, 325), ['Bambu Lab H2D Pro (single nozzle)']);
  assert.deepEqual(matchingModes(320, 325, 325), []);
  for (const width of [326, 350, 0, -1, NaN, Infinity]) {
    assert.deepEqual(matchingModes(width, 100, 100), []);
  }
});

test('the comparison points to primary sources and our bench and printer guides', async () => {
  const page = await readFile(new URL('../src/pages/purdue-makerspaces.astro', import.meta.url), 'utf8');
  for (const link of ['/electronics', '/3d-printing', 'www.purdue.edu/bidc/get-started/',
    'lib.purdue.edu/knowledgelab/', 'guides.lib.purdue.edu/3dprinting/Home']) {
    assert.ok(page.includes(link));
  }
});
