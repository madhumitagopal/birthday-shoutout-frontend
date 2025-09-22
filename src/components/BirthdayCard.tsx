import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { QrCode, MessageSquare, Heart } from 'lucide-react';
import { BirthdayPerson } from '@/types/birthday';
import { StickyNoteWall } from './StickyNoteWall';
import { QRCodeDisplay } from './QRCodeDisplay';
import { AddMessageQR } from './AddMessageQR';
import { getStickyNotes, getTodayString } from '@/utils/localStorage';
interface BirthdayCardProps {
  person: BirthdayPerson;
  isHighlighted?: boolean;
}
export const BirthdayCard = ({
  person,
  isHighlighted
}: BirthdayCardProps) => {
  const [showQR, setShowQR] = useState(false);
  const [messageCount, setMessageCount] = useState(0);
  useEffect(() => {
    const updateMessageCount = () => {
      const notes = getStickyNotes(person.email, getTodayString());
      setMessageCount(notes.length);
    };
    updateMessageCount();
    const interval = setInterval(updateMessageCount, 1000);
    return () => clearInterval(interval);
  }, [person.email]);
  return <Card className={`h-full flex flex-col overflow-hidden transition-all duration-500 hover:shadow-2xl mt-20 ${isHighlighted ? 'ring-4 ring-primary shadow-2xl scale-105 bounce-in' : 'hover:scale-105'}`}>
      {/* Top Section - Image and Header (50%) */}
      <CardHeader className="text-center bg-gradient-to-r from-primary to-accent text-primary-foreground p-6 px-[12px] py-[10px] flex-1 flex flex-col justify-center min-h-0 mx-[12px] my-[12px]">
        <div className="relative mx-auto">
          <div className="w-32 h-32 mx-auto mb-4 rounded-full overflow-hidden border-4 border-white shadow-lg">
            {person.photoUrl ? <img src={person.photoUrl} alt={person.name} className="w-full h-full object-cover" onError={e => {
            const target = e.target as HTMLImageElement;
            target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(person.name)}&background=random&color=fff&size=200`;
          }} /> : <div className="w-full h-full bg-gradient-to-br from-party-pink to-party-purple flex items-center justify-center text-white text-3xl font-bold">
                {person.name.split(' ').map(n => n[0]).join('').toUpperCase()}
              </div>}
          </div>
          <CardTitle className="text-2xl font-bold text-white drop-shadow-lg mb-2">
            {person.name}
          </CardTitle>
          <p className="text-xl text-white/90 mb-4">🎉 Happy Birthday! 🎉</p>
          
          {person.department && <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
              {person.department}
            </Badge>}
        </div>
      </CardHeader>
      
      {/* Bottom Section - Messages (50%) */}
      <CardContent className="p-6 flex-1 flex flex-col relative min-h-0 mx-[2px]">
        <div className="flex-1 overflow-hidden">
          <StickyNoteWall person={person} isHighlighted={isHighlighted} showInputForm={false} />
        </div>

        {/* QR Code in Bottom Right Corner */}
        <AddMessageQR className="absolute bottom-4 right-4 w-20 h-20" />
        
      </CardContent>
    </Card>;
};