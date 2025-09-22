import { BirthdayPerson } from '@/types/birthday';

const GOOGLE_SHEET_ID = '1GnamfLQzi0-j1q3VhawnZJjry3yraBx1p_BgrakSo30';
const GOOGLE_SHEET_URL = `https://docs.google.com/spreadsheets/d/${GOOGLE_SHEET_ID}/export?format=csv&gid=0`;

interface SheetRow {
  name: string;
  dob: string;
}

const parseCSV = (csvText: string): SheetRow[] => {
  const lines = csvText.trim().split('\n');
  if (lines.length < 2) return [];
  
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  const nameIndex = headers.findIndex(h => h.includes('name'));
  const dobIndex = headers.findIndex(h => h.includes('dob') || h.includes('birth'));
  
  if (nameIndex === -1 || dobIndex === -1) {
    console.error('Could not find name or dob columns in sheet');
    return [];
  }
  
  return lines.slice(1).map(line => {
    const values = line.split(',').map(v => v.trim().replace(/"/g, ''));
    return {
      name: values[nameIndex] || '',
      dob: values[dobIndex] || '',
    };
  }).filter(row => row.name && row.dob);
};

const isBirthdayToday = (dobString: string): boolean => {
  try {
    const today = new Date();
    const dob = new Date(dobString);
    
    return (
      dob.getMonth() === today.getMonth() &&
      dob.getDate() === today.getDate()
    );
  } catch {
    return false;
  }
};

export const fetchTodaysBirthdays = async (): Promise<BirthdayPerson[]> => {
  try {
    const response = await fetch(GOOGLE_SHEET_URL);
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Google Sheet not found. Make sure the sheet is publicly accessible.');
      }
      if (response.status === 403) {
        throw new Error('Access denied. The sheet must be shared with "Anyone with the link can view".');
      }
      throw new Error(`Failed to fetch birthday data (${response.status})`);
    }
    
    const csvText = await response.text();
    
    // Check if we got actual CSV data or an error page
    if (csvText.includes('<html>') || csvText.includes('<!DOCTYPE')) {
      throw new Error('Received HTML instead of CSV. Check if the sheet is publicly accessible.');
    }
    
    const sheetData = parseCSV(csvText);
    
    if (sheetData.length === 0) {
      throw new Error('No valid data found in sheet. Check that "name" and "dob" columns exist.');
    }
    
    const todaysBirthdays = sheetData
      .filter(row => isBirthdayToday(row.dob))
      .map((row, index) => ({
        id: `birthday-${index}`,
        name: row.name,
        email: `${row.name.toLowerCase().replace(/\s+/g, '.')}@company.com`,
        department: 'Team Member',
      }));
    
    return todaysBirthdays;
  } catch (error) {
    console.error('Error fetching birthdays from Google Sheets:', error);
    throw error; // Re-throw to allow proper error handling in the UI
  }
};