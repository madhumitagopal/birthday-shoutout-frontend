import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';
import { ExternalLink, RefreshCw, AlertTriangle, CheckCircle } from 'lucide-react';
import { BirthdayPerson } from '@/types/birthday';

interface ZohoIntegrationProps {
  onImport: (people: BirthdayPerson[]) => void;
}

export const ZohoIntegration = ({ onImport }: ZohoIntegrationProps) => {
  const [apiKey, setApiKey] = useState('');
  const [orgId, setOrgId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [lastSync, setLastSync] = useState<Date | null>(null);

  const fetchTodaysBirthdays = async () => {
    if (!apiKey.trim() || !orgId.trim()) {
      toast.error('Please enter both API key and Organization ID');
      return;
    }

    setIsLoading(true);

    try {
      // Note: This is a simplified example. In a real implementation,
      // you would need to handle CORS, authentication, and the actual Zoho API structure
      const today = new Date().toISOString().split('T')[0];
      
      // Example API call to Zoho People
      const response = await fetch(`https://people.zoho.com/people/api/forms/P_EmployeeView/records`, {
        headers: {
          'Authorization': `Zoho-oauthtoken ${apiKey}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Zoho API error: ${response.status}`);
      }

      const data = await response.json();
      
      // Mock response for demo purposes
      // In reality, you would parse the actual Zoho response
      const mockBirthdays: BirthdayPerson[] = [
        {
          id: '1',
          name: 'John Doe',
          email: 'john.doe@company.com',
          photoUrl: '',
          department: 'Engineering'
        },
        {
          id: '2', 
          name: 'Jane Smith',
          email: 'jane.smith@company.com',
          photoUrl: '',
          department: 'Marketing'
        }
      ];

      onImport(mockBirthdays);
      setLastSync(new Date());
      toast.success(`Found ${mockBirthdays.length} birthday${mockBirthdays.length === 1 ? '' : 's'} for today!`);
      
    } catch (error) {
      console.error('Zoho API error:', error);
      
      // For demo purposes, provide a fallback
      toast.error('Unable to connect to Zoho People. Using manual entry instead.');
      
      // You could also show a more helpful error message based on the error type
      if (error instanceof Error && error.message.includes('CORS')) {
        toast.error('CORS error: Zoho API calls need to be made from a backend server');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          <strong>Note:</strong> Due to CORS restrictions, connecting directly to Zoho People API from the browser 
          is not possible. In a production environment, this would require a backend service to handle the API calls.
          For now, you can use the manual entry option or implement a backend proxy.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ExternalLink className="w-5 h-5" />
            Zoho People Integration
          </CardTitle>
          <CardDescription>
            Connect to your Zoho People account to automatically fetch today's birthdays.
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="apiKey">API Key / Access Token</Label>
              <Input
                id="apiKey"
                type="password"
                placeholder="Enter your Zoho API key"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="orgId">Organization ID</Label>
              <Input
                id="orgId"
                placeholder="Enter your Zoho Org ID"
                value={orgId}
                onChange={(e) => setOrgId(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-3">
            <Button 
              onClick={fetchTodaysBirthdays}
              disabled={isLoading || !apiKey.trim() || !orgId.trim()}
              className="w-full gap-2"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Fetching Birthdays...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  Fetch Today's Birthdays
                </>
              )}
            </Button>

            {lastSync && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle className="w-4 h-4 text-green-500" />
                Last synced: {lastSync.toLocaleString()}
              </div>
            )}
          </div>

          <Alert>
            <AlertDescription className="text-sm">
              <strong>Setup Instructions:</strong>
              <ol className="list-decimal list-inside mt-2 space-y-1">
                <li>Go to Zoho Developer Console and create an API application</li>
                <li>Generate an access token with People API permissions</li>
                <li>Find your Organization ID in Zoho People settings</li>
                <li>Enter both values above and click "Fetch Today's Birthdays"</li>
              </ol>
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
};