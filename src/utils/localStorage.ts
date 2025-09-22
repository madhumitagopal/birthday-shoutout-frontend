import { StickyNote, BirthdayPerson } from '@/types/birthday';

const STORAGE_KEY = 'birthday-sticky-notes';
const BIRTHDAY_PEOPLE_KEY = 'birthday-people';

export const getTodayString = (): string => {
  return new Date().toISOString().split('T')[0];
};

export const getStickyNotes = (personEmail: string, date: string = getTodayString()): StickyNote[] => {
  try {
    const stored = localStorage.getItem(`${STORAGE_KEY}-${date}-${personEmail}`);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

export const saveStickyNote = (note: StickyNote): void => {
  try {
    const existing = getStickyNotes(note.personEmail, note.date);
    const updated = [...existing, note];
    localStorage.setItem(`${STORAGE_KEY}-${note.date}-${note.personEmail}`, JSON.stringify(updated));
  } catch (error) {
    console.error('Failed to save sticky note:', error);
  }
};

export const clearAllStickyNotes = (): void => {
  try {
    const keys = Object.keys(localStorage).filter(key => key.startsWith(STORAGE_KEY));
    keys.forEach(key => localStorage.removeItem(key));
  } catch (error) {
    console.error('Failed to clear sticky notes:', error);
  }
};

export const getBirthdayPeople = (): BirthdayPerson[] => {
  try {
    const stored = localStorage.getItem(BIRTHDAY_PEOPLE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

export const saveBirthdayPeople = (people: BirthdayPerson[]): void => {
  try {
    localStorage.setItem(BIRTHDAY_PEOPLE_KEY, JSON.stringify(people));
  } catch (error) {
    console.error('Failed to save birthday people:', error);
  }
};