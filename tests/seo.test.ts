import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { equipment, printProfiles } from '../src/data/equipment.ts';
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

test('the home page links each public route and the guide uses its own canonical path', async () => {
  const home = await readFile(new URL('../src/pages/index.astro', import.meta.url), 'utf8');
  for (const path of PUBLIC_PATHS.slice(1)) {
    assert.ok(home.includes(`href="${path}"`));
    const page = await readFile(new URL(`../src/pages${path}.astro`, import.meta.url), 'utf8');
    assert.ok(page.includes(`path="${path}"`));
  }
});

test('directions keep the room and floor available without the campus map', async () => {
  const source = await readFile(new URL('../src/pages/purdue-makerspaces.astro', import.meta.url), 'utf8');
  const text = source.slice(source.indexOf('</figure>')).replace(/\s+/g, ' ');
  for (const item of ['BHEE 280N', 'second floor', 'Brown Family Hall', '465 Northwestern Ave']) {
    assert.ok(text.includes(item));
  }
  assert.ok(source.includes('https://www.openstreetmap.org/copyright'));
  assert.ok(text.includes('href="/hours"'));
  assert.ok(text.includes('https://discord.gg/'));
  assert.ok(text.includes('href={directions}'));
});

test('the diagrams and equipment list agree on single-nozzle limits', () => {
  const inventory = equipment
    .find((section) => section.id === 'printing')!
    .groups.find((group) => group.layout === 'gallery')!.items;
  assert.equal(printProfiles.core.volume, '250 × 220 × 270 mm');
  assert.equal(printProfiles.h2d.volume, '325 × 320 × 325 mm');
  for (const { name, volume } of Object.values(printProfiles)) {
    const item = inventory.find((candidate) => candidate.name === name);
    const single = item?.specs?.find((s) => s.label === 'Single nozzle');
    const limit = single ?? item?.specs?.find((s) => s.label === 'Build volume');
    assert.equal(limit?.value, volume);
  }
});

test('the size comparison leads directly to STL submission', async () => {
  const source = await readFile(new URL('../src/pages/3d-printing.astro', import.meta.url), 'utf8');
  assert.match(source, /https:\/\/print\.purduehackers\.com\/submit/);
  assert.match(source, /width × depth × height/i);
  assert.match(source, /<dd>\{volume\}<\/dd>/);
  for (const key of Object.keys(printProfiles)) {
    assert.ok(source.includes('printProfiles.' + key));
    const machine = key === 'core' ? 'prusa-core-one-plus' : 'bambu-lab-h2d-pro';
    assert.ok(source.includes('/assets/' + machine + '-print-volume.webp'));
  }
});

test('each guide has one primary action and ships its own illustration and preview', async () => {
  for (const slug of ['purdue-makerspaces', '3d-printing']) {
    const page = await readFile(new URL('../src/pages/' + slug + '.astro', import.meta.url), 'utf8');
    assert.equal(page.match(/class="action"/g)?.length, 1);
    assert.doesNotMatch(page, /<(?:canvas|script|input|form)\b|blog\.purduehackers\.com/);
    const images = page.match(/\/assets\/[a-z0-9-]+\.webp/g) ?? [];
    assert.ok(images.some((path) => path.endsWith('-card.webp')));
    assert.ok(images.some((path) => !path.endsWith('-card.webp')));
    for (const path of images) {
      const image = await readFile(new URL('../public' + path, import.meta.url));
      assert.equal(image.toString('ascii', 8, 12), 'WEBP');
    }
  }
});

test('the print guide connects CAD export, the live queue and pickup in the shop', async () => {
  const source = await readFile(new URL('../src/pages/3d-printing.astro', import.meta.url), 'utf8');
  const guide = source.split('slot="details"')[1].replace(/\s+/g, ' ');
  for (const term of ['Inventor', 'SOLIDWORKS', 'Fusion', 'Onshape', 'millimeters', '10 files', '500 MiB', 'PLA', 'PETG', 'BHEE 280N']) {
    assert.ok(guide.includes(term), term);
  }
  for (const url of ['https://print.purduehackers.com/', '/hours', '/purdue-makerspaces']) {
    assert.ok(guide.includes('href="' + url + '"'), url);
  }
});

test('students can find the bench and continue to the print guide from the directions', async () => {
  const source = await readFile(new URL('../src/pages/purdue-makerspaces.astro', import.meta.url), 'utf8');
  const directions = source.split('slot="details"')[1].replace(/\s+/g, ' ');
  for (const term of ['every major', 'personal projects', 'soldering irons', 'doorbell', 'second floor']) {
    assert.ok(directions.includes(term), term);
  }
  for (const url of ['/#electronics', '/3d-printing', '/hours', '/#visit']) {
    assert.ok(directions.includes('href="' + url + '"'), url);
  }
});
