export const SITE_ORIGIN = 'https://makerspace.purduehackers.com';
export const SITE_NAME = 'HIVE Makerspace';
export const PURDUE_HACKERS_NAME = 'Purdue Hackers';
export const PURDUE_HACKERS_URL = 'https://www.purduehackers.com/';
export const DISCORD_URL = 'https://discord.gg/phack';
export const HIVE_URL = 'https://engineering.purdue.edu/HIVE';
export const OG_IMAGE_PATH = '/assets/hive-hero.webp';
export const OG_IMAGE_WIDTH = 1600;
export const OG_IMAGE_HEIGHT = 759;
export const OG_IMAGE_ALT =
  'Inside BHEE 280N at HIVE Makerspace, with an electronics bench and a rack of 3D printers';

export const HOME_TITLE = 'HIVE Makerspace at Purdue University | Purdue Hackers';
export const HOME_DESCRIPTION =
  'HIVE Makerspace at Purdue University (BHEE 270/280), run with Purdue Hackers. Hours, equipment, and first-visit information for 3D printing, electronics, and hands-on projects.';

export const HOURS_DESCRIPTION =
  'Staffed hours and entry instructions for HIVE Makerspace at Purdue University (BHEE 270/280), run with Purdue Hackers.';

export const PUBLIC_PATHS = ['/', '/hours'] as const;

export function absoluteUrl(path: string, site: URL | string = SITE_ORIGIN) {
  return new URL(path, site).href;
}

export function hoursTitle(range: string) {
  return `HIVE Makerspace hours at Purdue University | ${range}`;
}

export function makerspaceJsonLd() {
  const placeId = `${SITE_ORIGIN}/#place`;
  const makerspaceId = `${SITE_ORIGIN}/#organization`;
  const purdueHackersId = `${PURDUE_HACKERS_URL}#organization`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Place',
        '@id': placeId,
        name: SITE_NAME,
        url: `${SITE_ORIGIN}/`,
        description: HOME_DESCRIPTION,
        image: absoluteUrl(OG_IMAGE_PATH),
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'BHEE 270/280',
          addressLocality: 'West Lafayette',
          addressRegion: 'IN',
          postalCode: '47907',
          addressCountry: 'US',
        },
        containedInPlace: {
          '@type': 'CollegeOrUniversity',
          name: 'Purdue University',
          url: 'https://www.purdue.edu/',
        },
      },
      {
        '@type': 'Organization',
        '@id': makerspaceId,
        name: SITE_NAME,
        url: `${SITE_ORIGIN}/`,
        description: HOME_DESCRIPTION,
        image: absoluteUrl(OG_IMAGE_PATH),
        location: { '@id': placeId },
        parentOrganization: { '@id': purdueHackersId },
        memberOf: {
          '@type': 'Organization',
          name: 'Purdue HIVE',
          url: HIVE_URL,
        },
      },
      {
        '@type': 'Organization',
        '@id': purdueHackersId,
        name: PURDUE_HACKERS_NAME,
        url: PURDUE_HACKERS_URL,
        foundingDate: '2013',
        description:
          'Student-run hacker community at Purdue University since 2013, with 3,000+ members on Discord and 120+ people building every Friday at Hack Night in the HIVE (BHEE 270/280).',
        sameAs: [DISCORD_URL],
      },
    ],
  };
}

export function serializeJsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
