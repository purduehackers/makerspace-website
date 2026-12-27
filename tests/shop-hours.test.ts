import test from 'node:test';
import assert from 'node:assert/strict';
import ical from 'node-ical';
import { formatSchedule } from '../src/lib/shop-hours.ts';

function schedule(title: string, place: string, description: string) {
  const calendar = ical.sync.parseICS([
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'BEGIN:VEVENT', 'UID:hours',
    'DTSTART:20270115T230000Z', 'DTEND:20270116T010000Z',
    'SUMMARY:' + title, 'LOCATION:' + place, 'DESCRIPTION:' + description,
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n'));
  return formatSchedule(calendar, new Date('2027-01-15T16:00:00Z')).entries[0];
}

test('a calendar entry gives the room, date and first visit instructions', () => {
  const shift = schedule('HIVE Makerspace', 'The HIVE (BHEE 280N)', 'Meet in the HIVE (BHEE 280N).');
  assert.equal(shift.title, '');
  assert.equal(shift.location, 'BHEE 280N');
  assert.equal(shift.description, 'Meet in BHEE 280N.');
  assert.equal(shift.day, 'Fri');
});

test('retains offsite locations, specific event titles and PrintHive', () => {
  const shift = schedule('PrintHive setup', 'WALC 3007', 'Start at the HIVE.');
  assert.equal(shift.title, 'PrintHive setup');
  assert.equal(shift.location, 'WALC 3007');
  assert.equal(shift.description, 'Start at Brown Family Hall.');
});
