import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { ArrowLeft, MessageSquarePlus, Send } from 'lucide-react';
import { BirthdayPerson, StickyNote } from '@/types/birthday';
import { saveStickyNote, getTodayString } from '@/utils/localStorage';
import { fetchTodaysBirthdays } from '@/utils/googleSheets';

const STICKY_COLORS = [
  'bg-yellow-200 border-yellow-300',
  'bg-pink-200 border-pink-300',
  'bg-blue-200 border-blue-300',
  'bg-green-200 border-green-300',
  'bg-purple-200 border-purple-300',
  'bg-orange-200 border-orange-300',
];

const AddMessage = () => {
  const [people, setPeople] = useState<BirthdayPerson[]>([]);
  const [selectedPersonEmail, setSelectedPersonEmail] = useState<string>('');
  const [message, setMessage] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const loadTodaysBirthdays = async () => {
      const todaysBirthdays = await fetchTodaysBirthdays();
      setPeople(todaysBirthdays);
    };
    loadTodaysBirthdays();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedPersonEmail || !message.trim() || !authorName.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    if (message.length > 500) {
      toast.error('Message must be 500 characters or less');
      return;
    }

    setIsSubmitting(true);

    try {
      const newNote: StickyNote = {
        id: `admin-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        personEmail: selectedPersonEmail,
        message: message.trim(),
        author: authorName.trim(),
        timestamp: Date.now(),
        date: getTodayString(),
        color: STICKY_COLORS[Math.floor(Math.random() * STICKY_COLORS.length)],
      };

      saveStickyNote(newNote);

      toast.success('Message added successfully! 🎉');
      
      // Reset form
      setMessage('');
      setAuthorName('');
      setSelectedPersonEmail('');
      
      // Navigate to moderation page after a brief delay
      setTimeout(() => {
        navigate('/moderation');
      }, 1500);
      
    } catch (error) {
      console.error('Failed to add message:', error);
      toast.error('Failed to add message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedPerson = people.find(p => p.email === selectedPersonEmail);

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <Link to="/">
            <Button variant="outline" className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Birthday Celebration
            </Button>
          </Link>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <MessageSquarePlus className="w-8 h-8 text-primary" />
            Add Birthday Message
          </h1>
          <p className="text-muted-foreground mt-2">
            Add a new birthday message for {getTodayString()}
          </p>
        </div>

        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle>Create New Message</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Person Selection */}
              <div className="space-y-2">
                <Label htmlFor="person">Select Birthday Person</Label>
                <Select value={selectedPersonEmail} onValueChange={setSelectedPersonEmail}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose someone celebrating their birthday..." />
                  </SelectTrigger>
                  <SelectContent>
                    {people.map((person) => (
                      <SelectItem key={person.id} value={person.email}>
                        <div className="flex items-center gap-2">
                          {person.photoUrl && (
                            <img 
                              src={person.photoUrl} 
                              alt={person.name}
                              className="w-6 h-6 rounded-full object-cover"
                            />
                          )}
                          <span>{person.name}</span>
                          <span className="text-muted-foreground text-sm">({person.email})</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Author Name */}
              <div className="space-y-2">
                <Label htmlFor="author">Your Name</Label>
                <Input
                  id="author"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Enter your name..."
                  maxLength={100}
                />
              </div>

              {/* Message */}
              <div className="space-y-2">
                <Label htmlFor="message">Birthday Message</Label>
                <Textarea
                  id="message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write a heartfelt birthday message..."
                  className="min-h-32"
                  maxLength={500}
                />
                <div className="text-sm text-muted-foreground text-right">
                  {message.length}/500 characters
                </div>
              </div>

              {/* Preview */}
              {selectedPerson && message && authorName && (
                <div className="space-y-2">
                  <Label>Preview</Label>
                  <div className="border rounded-lg p-4 bg-muted/50">
                    <div className="flex items-center gap-2 mb-2">
                      {selectedPerson.photoUrl && (
                        <img 
                          src={selectedPerson.photoUrl} 
                          alt={selectedPerson.name}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                      )}
                      <div>
                        <p className="font-medium">To: {selectedPerson.name}</p>
                        <p className="text-sm text-muted-foreground">From: {authorName}</p>
                      </div>
                    </div>
                    <div className="bg-yellow-200 border-yellow-300 border rounded-lg p-3 shadow-sm">
                      <p className="whitespace-pre-wrap">{message}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <Button 
                type="submit" 
                className="w-full" 
                disabled={isSubmitting || !selectedPersonEmail || !message.trim() || !authorName.trim()}
              >
                {isSubmitting ? (
                  <>Adding Message...</>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Add Birthday Message
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Empty State */}
        {people.length === 0 && (
          <Card className="mt-6">
            <CardContent className="pt-6 text-center">
              <MessageSquarePlus className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-lg text-muted-foreground mb-4">
                No one has a birthday today
              </p>
              <Link to="/">
                <Button variant="outline">
                  Check back tomorrow or set up birthday data
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default AddMessage;