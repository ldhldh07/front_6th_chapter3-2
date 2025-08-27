import { Event } from '../types';
import { getWeekDates, isDateInRange } from './dateUtils';
import { generateInstances, toUtcDateOnly } from './repeatUtils';

function filterEventsByDateRange(events: Event[], start: Date, end: Date): Event[] {
  return events.filter((event) => {
    const eventDate = new Date(event.date);
    return isDateInRange(eventDate, start, end);
  });
}

function containsTerm(target: string, term: string) {
  return target.toLowerCase().includes(term.toLowerCase());
}

function searchEvents(events: Event[], term: string) {
  return events.filter(
    ({ title, description, location }) =>
      containsTerm(title, term) || containsTerm(description, term) || containsTerm(location, term)
  );
}

function expandWithinRange(events: Event[], start: Date, end: Date): Event[] {
  return events.flatMap((ev) =>
    ev.repeat.type === 'none' ? [ev] : generateInstances(ev, start, end)
  );
}

function filterEventsByDateRangeAtWeek(events: Event[], currentDate: Date) {
  const weekDates = getWeekDates(currentDate);
  const start = toUtcDateOnly(weekDates[0]);
  const end = toUtcDateOnly(weekDates[6]);
  const merged = expandWithinRange(events, start, end);
  return filterEventsByDateRange(merged, start, end);
}

function filterEventsByDateRangeAtMonth(events: Event[], currentDate: Date) {
  const monthStartLocal = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const monthEndLocal = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth() + 1,
    0,
    23,
    59,
    59,
    999
  );
  const start = toUtcDateOnly(monthStartLocal);
  const end = toUtcDateOnly(monthEndLocal);
  const merged = expandWithinRange(events, start, end);
  return filterEventsByDateRange(merged, start, end);
}

export function getFilteredEvents(
  events: Event[],
  searchTerm: string,
  currentDate: Date,
  view: 'week' | 'month'
): Event[] {
  const searchedEvents = searchEvents(events, searchTerm);

  if (view === 'week') {
    return filterEventsByDateRangeAtWeek(searchedEvents, currentDate);
  }

  if (view === 'month') {
    return filterEventsByDateRangeAtMonth(searchedEvents, currentDate);
  }

  return searchedEvents;
}
