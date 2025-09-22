import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Send, AlertCircle, MessageSquare } from 'lucide-react';
import { BirthdayPerson, StickyNote } from '@/types/birthday';
import { getStickyNotes, saveStickyNote, getTodayString } from '@/utils/localStorage';
import { moderateContent } from '@/utils/moderation';
interface StickyNoteWallProps {
  person: BirthdayPerson;
  isHighlighted?: boolean;
  showInputForm?: boolean;
}
const STICKY_COLORS = ['bg-yellow-200 border-yellow-300', 'bg-pink-200 border-pink-300', 'bg-blue-200 border-blue-300', 'bg-green-200 border-green-300', 'bg-purple-200 border-purple-300', 'bg-orange-200 border-orange-300'];
export const StickyNoteWall = ({
  person,
  isHighlighted,
  showInputForm = true
}: StickyNoteWallProps) => {
  const [notes, setNotes] = useState<StickyNote[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  useEffect(() => {
    const loadNotes = () => {
      const storedNotes = getStickyNotes(person.email, getTodayString());
      setNotes(storedNotes);
    };
    loadNotes();
    const interval = setInterval(loadNotes, 2000); // Refresh every 2 seconds
    return () => clearInterval(interval);
  }, [person.email]);
  const handleSubmit = async () => {
    if (!newMessage.trim() || !authorName.trim()) {
      toast.error('Please fill in both your name and message');
      return;
    }
    setIsSubmitting(true);
    try {
      // Moderate the content
      const moderation = await moderateContent(newMessage);
      if (!moderation.isClean) {
        toast.error('Your message was flagged and cannot be posted. Please keep it friendly and appropriate!');
        setIsSubmitting(false);
        return;
      }
      const note: StickyNote = {
        id: Date.now().toString(),
        personEmail: person.email,
        message: newMessage.trim(),
        author: authorName.trim(),
        timestamp: Date.now(),
        date: getTodayString(),
        color: STICKY_COLORS[Math.floor(Math.random() * STICKY_COLORS.length)]
      };
      saveStickyNote(note);
      setNotes(prev => [...prev, note]);
      setNewMessage('');
      toast.success(`Your birthday message for ${person.name} has been posted! 🎉`);
    } catch (error) {
      console.error('Error posting message:', error);
      toast.error('Failed to post message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };
  return <div className="space-y-4">
      {/* Input Form - Only show when specified or highlighted */}
      {(showInputForm || isHighlighted) && <div className={`p-4 rounded-lg border-2 border-dashed ${isHighlighted ? 'border-primary bg-primary/5' : 'border-muted-foreground/30 bg-muted/20'}`}>
          <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
            💌 Leave a Birthday Message
            {isHighlighted && <span className="text-primary">✨</span>}
          </h3>
          
          <div className="space-y-3">
            <Input placeholder="Your name" value={authorName} onChange={e => setAuthorName(e.target.value)} className="text-sm" />
            <Textarea placeholder={`Write a birthday message for ${person.name}...`} value={newMessage} onChange={e => setNewMessage(e.target.value)} className="text-sm resize-none" rows={3} maxLength={500} />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <AlertCircle className="w-3 h-3" />
                Messages are moderated
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">
                  {newMessage.length}/500
                </span>
                <Button onClick={handleSubmit} disabled={isSubmitting || !newMessage.trim() || !authorName.trim()} size="sm" className="gap-2">
                  <Send className="w-4 h-4" />
                  {isSubmitting ? 'Posting...' : 'Post'}
                </Button>
              </div>
            </div>
          </div>
        </div>}

      {/* Messages Display */}
      {notes.length > 0 && <div className="space-y-3">
          <h4 className="font-medium text-sm text-muted-foreground flex items-center gap-2">
            <MessageSquare className="w-4 h-4" />
            🎈 Birthday Messages ({notes.length})
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-96 overflow-y-auto">
            {notes.map(note => <div key={note.id} className={`sticky-note p-3 rounded-lg border-2 shadow-md ${note.color}`}>
                <p className="text-sm text-gray-800 mb-2">{note.message}</p>
                <div className="flex justify-between items-center text-xs text-gray-600">
                  <span className="font-medium">- {note.author}</span>
                  <span>{new Date(note.timestamp).toLocaleTimeString()}</span>
                </div>
              </div>)}
          </div>
        </div>}

      {notes.length === 0 && <div className="text-center text-muted-foreground py-[100px]">
          <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">No messages yet</p>
          <p className="text-xs">Scan the QR to leave a birthday message!</p>
        </div>}
    </div>;
};