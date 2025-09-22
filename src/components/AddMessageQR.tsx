import { useState, useEffect } from 'react';
import { generateQRCode } from '@/utils/qrCode';

interface AddMessageQRProps {
  className?: string;
}

export const AddMessageQR = ({ className = '' }: AddMessageQRProps) => {
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const generateQR = async () => {
      setIsLoading(true);
      const url = 'https://party-shout-wall.lovable.app/add-message';
      const qrCode = await generateQRCode(url);
      setQrCodeDataUrl(qrCode);
      setIsLoading(false);
    };
    generateQR();
  }, []);

  if (isLoading) {
    return (
      <div className={`bg-white rounded-lg border shadow-sm ${className}`}>
        <div className="animate-pulse bg-gray-200 w-20 h-20 rounded-lg"></div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg border shadow-sm overflow-hidden ${className}`}>
      {qrCodeDataUrl && (
        <img 
          src={qrCodeDataUrl} 
          alt="QR Code to add birthday message" 
          className="w-full h-full object-cover"
          title="Scan to add a birthday message"
        />
      )}
    </div>
  );
};