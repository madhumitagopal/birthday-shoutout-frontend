import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { PartyPopper, Settings, Calendar, Users, Heart, Gift, ChevronLeft, ChevronRight, Shield, MessageSquarePlus } from 'lucide-react';
import { BirthdayPerson } from '@/types/birthday';
import { getTodayString } from '@/utils/localStorage';
import { fetchTodaysBirthdays } from '@/utils/googleSheets';
import { BirthdayCard } from '@/components/BirthdayCard';
import { BirthdaySetup } from '@/components/BirthdaySetup';
import { ConfettiEffect } from '@/components/ConfettiEffect';
const Index = () => {
  const [people, setPeople] = useState<BirthdayPerson[]>([]);
  const [showSetup, setShowSetup] = useState(false);
  const [highlightedPerson, setHighlightedPerson] = useState<string | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  useEffect(() => {
    // Load birthday people from Google Sheets
    const loadBirthdays = async () => {
      const todaysBirthdays = await fetchTodaysBirthdays();
      setPeople(todaysBirthdays);

      // Check for URL parameter to highlight specific person
      const urlParams = new URLSearchParams(window.location.search);
      const personEmail = urlParams.get('person');
      if (personEmail && todaysBirthdays.find(p => p.email === personEmail)) {
        setHighlightedPerson(personEmail);
        toast.success('🎉 Scroll down to leave a birthday message!');
      }

      // Show confetti if there are birthdays
      if (todaysBirthdays.length > 0) {
        setShowConfetti(true);
        toast.success(`🎂 ${todaysBirthdays.length} birthday${todaysBirthdays.length === 1 ? '' : 's'} today!`);
      }
    };
    loadBirthdays();
  }, []);

  // Auto-rotate carousel every 2 minutes when there are multiple birthdays
  useEffect(() => {
    if (people.length > 1) {
      const interval = setInterval(() => {
        setCurrentSlide(prev => (prev + 1) % people.length);
      }, 120000); // 2 minutes
      return () => clearInterval(interval);
    }
  }, [people.length]);
  const nextSlide = () => {
    setCurrentSlide(prev => (prev + 1) % people.length);
  };
  const prevSlide = () => {
    setCurrentSlide(prev => (prev - 1 + people.length) % people.length);
  };
  const today = new Date();
  const todayString = today.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  if (showSetup) {
    return <div className="min-h-screen p-4">
        <div className="max-w-6xl mx-auto">
          <div className="mb-6 text-center">
            <Button variant="outline" onClick={() => setShowSetup(false)} className="mb-4">
              ← Back to Birthday Celebration
            </Button>
          </div>
          <BirthdaySetup people={people} onPeopleChange={setPeople} />
        </div>
      </div>;
  }
  return <div className="min-h-screen flex flex-col">
      <ConfettiEffect trigger={showConfetti} />
      
      {/* Header */}
      <header className="bg-gradient-to-r from-primary via-accent to-secondary text-primary-foreground px-[10px] py-[10px] flex-shrink-0">
        <div className="max-w-6xl mx-auto relative">
          {/* Setup and Moderation buttons positioned in top right */}
          <div className="absolute top-0 right-0 flex flex-col gap-2">
            <Button variant="secondary" onClick={() => setShowSetup(true)} className="gap-1 bg-white/20 text-white border-white/30 hover:bg-white/30 text-sm px-3 py-1">
              <Settings className="w-4 h-4" />
              Setup & Manage
            </Button>
            <Link to="/add-message">
              <Button variant="secondary" className="gap-1 bg-white/20 text-white border-white/30 hover:bg-white/30 text-sm px-3 py-1 w-full">
                <MessageSquarePlus className="w-4 h-4" />
                Add Message
              </Button>
            </Link>
            <Link to="/moderation">
              <Button variant="secondary" className="gap-1 bg-white/20 text-white border-white/30 hover:bg-white/30 text-sm px-3 py-1 w-full">
                <Shield className="w-4 h-4" />
                Moderate Messages
              </Button>
            </Link>
          </div>
          
          {/* Centered content */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-4 mb-4">
              <PartyPopper className="w-12 h-12" />
              <h1 className="text-4xl font-bold md:text-2xl">
                🎉 Office Birthday Party! 🎉
              </h1>
              <Gift className="w-12 h-12" />
            </div>
            
            <p className="text-lg mb-4 text-primary-foreground/90 md:text-base">
              {todayString}
            </p>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col max-w-6xl mx-auto w-full">
        {people.length === 0 ? <div className="flex-1 flex items-center justify-center">
            <Card className="max-w-2xl mx-auto text-center">
              <CardHeader>
                <CardTitle className="text-2xl flex items-center justify-center gap-2">
                  <Heart className="w-8 h-8 text-primary" />
                  No Birthdays Today
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-lg text-muted-foreground">
                  No one is celebrating their birthday today according to the Google Sheet.
                </p>
              </CardContent>
            </Card>
          </div> : <div className="flex-1 flex flex-col">
            {people.length === 1 ?
        // Single birthday - full height layout
        <div className="flex-1 pt-[5px]">
                <BirthdayCard person={people[0]} isHighlighted={highlightedPerson === people[0].email} />
              </div> :
        // Multiple birthdays - show carousel with full height
        <div className="relative flex-1 flex flex-col">
                <div className="overflow-hidden rounded-lg flex-1">
                  <div className="flex transition-transform duration-500 ease-in-out h-full" style={{
              transform: `translateX(-${currentSlide * 100}%)`
            }}>
                    {people.map((person, index) => <div key={person.id} className="w-full flex-shrink-0 px-4 h-full">
                        <BirthdayCard person={person} isHighlighted={highlightedPerson === person.email} />
                      </div>)}
                  </div>
                </div>

                {/* Carousel Controls */}
                <button onClick={prevSlide} className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white rounded-full p-2 shadow-lg transition-colors z-10">
                  <ChevronLeft className="w-6 h-6 text-gray-700" />
                </button>
                
                <button onClick={nextSlide} className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white rounded-full p-2 shadow-lg transition-colors z-10">
                  <ChevronRight className="w-6 h-6 text-gray-700" />
                </button>

                {/* Dots Indicator */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
                  {people.map((_, index) => <button key={index} onClick={() => setCurrentSlide(index)} className={`w-3 h-3 rounded-full transition-colors ${index === currentSlide ? 'bg-primary' : 'bg-primary/30'}`} />)}
                </div>
              </div>}
          </div>}
      </main>

    </div>;
};
export default Index;