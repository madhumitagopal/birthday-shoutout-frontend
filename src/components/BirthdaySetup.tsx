import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Settings, ExternalLink, RefreshCw } from 'lucide-react';
import { BirthdayPerson } from '@/types/birthday';
import { clearAllStickyNotes } from '@/utils/localStorage';
import { fetchTodaysBirthdays } from '@/utils/googleSheets';

interface BirthdaySetupProps {
  people: BirthdayPerson[];
  onPeopleChange: (people: BirthdayPerson[]) => void;
}

export const BirthdaySetup = ({ people, onPeopleChange }: BirthdaySetupProps) => {
  const [sheetId, setSheetId] = useState('1GnamfLQzi0-j1q3VhawnZJjry3yraBx1p_BgrakSo30');
  const [isLoading, setIsLoading] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);

  const handleClearAll = () => {
    if (confirm('Are you sure you want to clear all birthday messages? This cannot be undone.')) {
      clearAllStickyNotes();
      toast.success('All birthday messages have been cleared');
    }
  };

  const handleRefreshData = async () => {
    setIsLoading(true);
    setLastError(null);
    
    try {
      const birthdays = await fetchTodaysBirthdays();
      onPeopleChange(birthdays);
      toast.success(`Refreshed! Found ${birthdays.length} birthday${birthdays.length === 1 ? '' : 's'} today`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      setLastError(errorMessage);
      toast.error(`Failed to fetch birthdays: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  };

  const extractSheetId = (url: string): string => {
    const match = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    return match ? match[1] : url;
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader className="text-center bg-gradient-to-r from-primary to-accent text-primary-foreground">
        <CardTitle className="text-2xl font-bold flex items-center justify-center gap-2">
          <Settings className="w-6 h-6" />
          🎂 Google Sheet Configuration
        </CardTitle>
      </CardHeader>
      
      <CardContent className="p-6 space-y-6">
        {/* Google Sheet Configuration */}
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="sheet-url">Google Sheet URL or ID</Label>
            <Input
              id="sheet-url"
              placeholder="https://docs.google.com/spreadsheets/d/SHEET_ID/edit or just SHEET_ID"
              value={sheetId}
              onChange={(e) => setSheetId(extractSheetId(e.target.value))}
            />
            <p className="text-sm text-muted-foreground">
              Your sheet must be publicly accessible and have "name" and "dob" columns
            </p>
          </div>

          <div className="flex gap-3">
            <Button 
              onClick={handleRefreshData} 
              disabled={isLoading}
              className="flex-1 gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              {isLoading ? 'Fetching...' : 'Refresh Birthday Data'}
            </Button>
            
            <Button 
              variant="outline" 
              asChild
              className="gap-2"
            >
              <a 
                href={`https://docs.google.com/spreadsheets/d/${sheetId}/edit`}
                target="_blank" 
                rel="noopener noreferrer"
              >
                <ExternalLink className="w-4 h-4" />
                Open Sheet
              </a>
            </Button>
          </div>

          {lastError && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
              <p className="text-sm text-destructive font-medium">Error accessing Google Sheet:</p>
              <p className="text-sm text-destructive/80 mt-1">{lastError}</p>
              <p className="text-xs text-muted-foreground mt-2">
                Make sure the sheet is publicly accessible (Anyone with the link can view)
              </p>
            </div>
          )}

          {people.length > 0 && (
            <div className="p-3 bg-primary/10 border border-primary/20 rounded-lg">
              <p className="text-sm text-primary font-medium">
                ✅ Successfully loaded {people.length} birthday{people.length === 1 ? '' : 's'} for today
              </p>
            </div>
          )}
        </div>

        {/* Current Birthday People */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Today's Birthdays ({people.length})</h3>
            <Button 
              variant="destructive" 
              size="sm" 
              onClick={handleClearAll}
              className="gap-2"
            >
              Clear All Messages
            </Button>
          </div>
          
          {people.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>No birthdays found for today.</p>
              <p className="text-sm">Check your Google Sheet or refresh the data.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {people.map((person) => (
                <div 
                  key={person.id} 
                  className="p-3 bg-muted/50 rounded-lg border flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                    {person.photoUrl ? (
                      <img src={person.photoUrl} alt={person.name} className="w-full h-full object-cover" />
                    ) : (
                      person.name.split(' ').map(n => n[0]).join('').toUpperCase()
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{person.name}</p>
                    <p className="text-sm text-muted-foreground">{person.email}</p>
                    {person.department && (
                      <p className="text-xs text-muted-foreground">{person.department}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};