export const SITE_ORIGIN = 'https://makerspace.purduehackers.com';
export const SITE_NAME = 'The Makerspace';
export const PURDUE_HACKERS_NAME = 'Purdue Hackers';
export const PURDUE_HACKERS_URL = 'https://www.purduehackers.com/';
export const DISCORD_URL = 'https://discord.gg/phack';
export const HIVE_URL = 'https://engineering.purdue.edu/HIVE';
export const ECE_URL = 'https://engineering.purdue.edu/ECE/';
export const BRINTON_NAME = 'Chris Brinton';
export const BRINTON_URL =
  'https://engineering.purdue.edu/ECE/People/ptProfile?resource_id=218378';
export const GRANTS_URL = 'https://grants.purduehackers.com';
export const AFTERHOURS_NAME = 'The Afterhours Foundation, Inc.';
export const AFTERHOURS_URL = 'https://the.afterhours.foundation/';
export const OG_IMAGE_PATH = '/assets/hive-hero.webp';
export const OG_IMAGE_WIDTH = 1600;
export const OG_IMAGE_HEIGHT = 759;
export const OG_IMAGE_ALT =
  'Inside BHEE 280N at The Makerspace, with an electronics bench and a rack of 3D printers';

export const HOME_TITLE = 'The Makerspace at Purdue ECE | Purdue Hackers';
export const HOME_DESCRIPTION =
  'The Makerspace is a student-run hardware shop in BHEE 280N at Purdue ECE. Open to every major with no application. 3D printing, soldering, and embedded projects from Purdue Hackers.';

export const HOURS_DESCRIPTION =
  'Staffed hours and entry instructions for The Makerspace in BHEE 280N at Purdue ECE, operated by Purdue Hackers.';

export const PUBLIC_PATHS = ['/', '/hours', '/3d-printing', '/electronics', '/purdue-makerspaces'] as const;

export function absoluteUrl(path: string, site: URL | string = SITE_ORIGIN) {
  return new URL(path, site).href;
}

export function hoursTitle(range: string) {
  return `The Makerspace hours at Purdue University | ${range}`;
}

export function makerspaceJsonLd() {
  const placeId = `${SITE_ORIGIN}/#place`;
  const makerspaceId = `${SITE_ORIGIN}/#organization`;
  const purdueHackersId = `${PURDUE_HACKERS_URL}#organization`;
  const afterhoursId = `${AFTERHOURS_URL}#organization`;
  const brintonId = `${BRINTON_URL}#person`;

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
          streetAddress: 'BHEE 280N, 465 Northwestern Ave',
          addressLocality: 'West Lafayette',
          addressRegion: 'IN',
          postalCode: '47907',
          addressCountry: 'US',
        },
        containedInPlace: {
          '@type': 'Place',
          name: 'Max W. & Maileen Brown Family Hall',
          alternateName: [
            'Electrical Engineering Building',
            'BHEE',
          ],
          address: {
            '@type': 'PostalAddress',
            streetAddress: '465 Northwestern Ave',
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
        knowsAbout: [
          'Electrical and Computer Engineering',
          'embedded systems',
          'PCB soldering',
          'microcontrollers',
          '3D printing',
          'student hardware projects',
        ],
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
          'Student-run hacker community at Purdue University since 2013, backed by The Afterhours Foundation, Inc., a 501(c)(3) nonprofit. Faculty advisor: Prof. Chris Brinton, Purdue ECE. About half of members are ECE and MechE students. 3,000+ members on Discord, 120+ people building every Friday at Hack Night in the HIVE (BHEE 270/280), and µgrants of up to $1,000 for student hardware and software builds.',
        sameAs: [DISCORD_URL],
        subjectOf: { '@type': 'WebPage', url: GRANTS_URL, name: 'Purdue Hackers µgrants' },
        parentOrganization: { '@id': afterhoursId },
        member: {
          '@type': 'OrganizationRole',
          roleName: 'Faculty advisor',
          member: { '@id': brintonId },
        },
      },
      {
        '@type': 'Person',
        '@id': brintonId,
        name: BRINTON_NAME,
        honorificPrefix: 'Prof.',
        jobTitle: 'Elmore Associate Professor of Electrical and Computer Engineering',
        url: BRINTON_URL,
        affiliation: {
          '@type': 'CollegeOrUniversity',
          name: 'Elmore Family School of Electrical and Computer Engineering',
          alternateName: 'Purdue ECE',
          url: ECE_URL,
        },
      },
      {
        '@type': 'NGO',
        '@id': afterhoursId,
        name: AFTERHOURS_NAME,
        url: AFTERHOURS_URL,
        nonprofitStatus: 'Nonprofit501c3',
      },
      {
        '@type': 'CollegeOrUniversity',
        name: 'Elmore Family School of Electrical and Computer Engineering',
        alternateName: 'Purdue ECE',
        url: ECE_URL,
        parentOrganization: {
          '@type': 'CollegeOrUniversity',
          name: 'Purdue University',
          url: 'https://www.purdue.edu/',
        },
      },
    ],
  };
}

export function serializeJsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
