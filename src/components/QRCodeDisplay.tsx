import { useState, useEffect } from 'react';
import { generateQRCode, createPersonUrl } from '@/utils/qrCode';
import { Download, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
interface QRCodeDisplayProps {
  personEmail: string;
}
export const QRCodeDisplay = ({
  personEmail
}: QRCodeDisplayProps) => {
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    const generateQR = async () => {
      setIsLoading(true);
      const url = createPersonUrl(personEmail);
      const qrCode = await generateQRCode(url);
      setQrCodeDataUrl(qrCode);
      setIsLoading(false);
    };
    generateQR();
  }, [personEmail]);
  const handleDownload = () => {
    if (qrCodeDataUrl) {
      const link = document.createElement('a');
      link.href = qrCodeDataUrl;
      link.download = `birthday-qr-${personEmail}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };
  const personUrl = createPersonUrl(personEmail);
  if (isLoading) {
    return <div className="flex flex-col items-center space-y-3 p-4 bg-white rounded-lg border shadow-md">
        <div className="animate-pulse bg-gray-200 w-48 h-48 rounded-lg"></div>
        <p className="text-sm text-muted-foreground">Generating QR code...</p>
      </div>;
  }
  return <div className="flex flex-col items-center space-y-3 p-4 bg-white rounded-lg border shadow-md px-0 py-0">
      {qrCodeDataUrl && <img src={qrCodeDataUrl} alt="QR Code for birthday messages" className="w-48 h-48 rounded-lg border-2 border-primary/20" />}
      
      

      <div className="flex gap-2">
        
        
      </div>
    </div>;
};