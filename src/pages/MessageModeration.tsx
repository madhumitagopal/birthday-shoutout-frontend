import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { ArrowLeft, Shield, Trash2, CheckCircle, XCircle, User, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BirthdayPerson, StickyNote } from '@/types/birthday';
import { getTodayString, getStickyNotes } from '@/utils/localStorage';
import { moderateContent } from '@/utils/moderation';

interface MessageWithModeration extends StickyNote {
  isClean: boolean;
  flaggedCategories: string[];
  person: BirthdayPerson;
}

const MessageModeration = () => {
  const [messages, setMessages] = useState<MessageWithModeration[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'flagged' | 'clean'>('all');

  useEffect(() => {
    loadAllMessages();
  }, []);

  const loadAllMessages = async () => {
    setLoading(true);
    try {
      const today = getTodayString();
      const peopleStr = localStorage.getItem('birthday-people');
      const people: BirthdayPerson[] = peopleStr ? JSON.parse(peopleStr) : [];
      
      const allMessages: MessageWithModeration[] = [];
      
      // Get all messages for today for all people
      for (const person of people) {
        const notes = getStickyNotes(person.email, today);
        for (const note of notes) {
          const moderation = await moderateContent(note.message);
          allMessages.push({
            ...note,
            isClean: moderation.isClean,
            flaggedCategories: moderation.flaggedCategories,
            person
          });
        }
      }
      
      // Sort by creation time (newest first)
      allMessages.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      
      setMessages(allMessages);
    } catch (error) {
      console.error('Failed to load messages:', error);
      toast.error('Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  const deleteMessage = (messageId: string, personEmail: string) => {
    try {
      const today = getTodayString();
      const existing = getStickyNotes(personEmail, today);
      const updated = existing.filter(note => note.id !== messageId);
      localStorage.setItem(`birthday-sticky-notes-${today}-${personEmail}`, JSON.stringify(updated));
      
      setMessages(prev => prev.filter(msg => msg.id !== messageId));
      toast.success('Message deleted');
    } catch (error) {
      console.error('Failed to delete message:', error);
      toast.error('Failed to delete message');
    }
  };

  const filteredMessages = messages.filter(msg => {
    if (filter === 'flagged') return !msg.isClean;
    if (filter === 'clean') return msg.isClean;
    return true;
  });

  const flaggedCount = messages.filter(msg => !msg.isClean).length;
  const cleanCount = messages.filter(msg => msg.isClean).length;

  if (loading) {
    return (
      <div className="min-h-screen p-4 flex items-center justify-center">
        <Card className="max-w-md mx-auto text-center">
          <CardContent className="pt-6">
            <Shield className="w-12 h-12 mx-auto mb-4 text-primary" />
            <p className="text-lg">Loading messages for moderation...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <Link to="/">
              <Button variant="outline" className="mb-4">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Birthday Celebration
              </Button>
            </Link>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Shield className="w-8 h-8 text-primary" />
              Message Moderation
            </h1>
            <p className="text-muted-foreground mt-2">
              Review and moderate birthday messages for {getTodayString()}
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Messages</p>
                  <p className="text-2xl font-bold">{messages.length}</p>
                </div>
                <User className="w-8 h-8 text-primary" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Flagged Messages</p>
                  <p className="text-2xl font-bold text-destructive">{flaggedCount}</p>
                </div>
                <XCircle className="w-8 h-8 text-destructive" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Clean Messages</p>
                  <p className="text-2xl font-bold text-green-600">{cleanCount}</p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filter Buttons */}
        <div className="flex gap-2 mb-6">
          <Button
            variant={filter === 'all' ? 'default' : 'outline'}
            onClick={() => setFilter('all')}
          >
            All Messages ({messages.length})
          </Button>
          <Button
            variant={filter === 'flagged' ? 'default' : 'outline'}
            onClick={() => setFilter('flagged')}
          >
            Flagged ({flaggedCount})
          </Button>
          <Button
            variant={filter === 'clean' ? 'default' : 'outline'}
            onClick={() => setFilter('clean')}
          >
            Clean ({cleanCount})
          </Button>
        </div>

        {/* Messages List */}
        <div className="space-y-4">
          {filteredMessages.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center">
                <Shield className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-lg text-muted-foreground">
                  {filter === 'all' ? 'No messages found for today' : 
                   filter === 'flagged' ? 'No flagged messages' : 'No clean messages'}
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredMessages.map((message) => (
              <Card key={message.id} className={`${!message.isClean ? 'border-destructive bg-destructive/5' : ''}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-lg">{message.person.name}</CardTitle>
                      {!message.isClean && (
                        <Badge variant="destructive" className="text-xs">
                          Flagged
                        </Badge>
                      )}
                      {message.isClean && (
                        <Badge variant="secondary" className="text-xs bg-green-100 text-green-800">
                          Clean
                        </Badge>
                      )}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => deleteMessage(message.id, message.personEmail)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <User className="w-3 h-3" />
                      {message.person.email}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(message.timestamp).toLocaleString()}
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="bg-muted/50 rounded-lg p-4 mb-3">
                    <p className="whitespace-pre-wrap">{message.message}</p>
                  </div>
                  
                  {!message.isClean && (
                    <div className="flex flex-wrap gap-1">
                      <span className="text-sm text-muted-foreground mr-2">Issues:</span>
                      {message.flaggedCategories.map((category) => (
                        <Badge key={category} variant="outline" className="text-xs text-destructive border-destructive">
                          {category.replace('-', ' ')}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageModeration;