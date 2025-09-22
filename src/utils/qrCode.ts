import QRCode from 'qrcode';

export const generateQRCode = async (url: string): Promise<string> => {
  try {
    const qrCodeDataUrl = await QRCode.toDataURL(url, {
      width: 200,
      margin: 2,
      color: {
        dark: '#9333ea', // Primary color
        light: '#ffffff',
      },
    });
    return qrCodeDataUrl;
  } catch (error) {
    console.error('Error generating QR code:', error);
    return '';
  }
};

export const createPersonUrl = (personEmail: string): string => {
  const baseUrl = window.location.origin + window.location.pathname;
  return `${baseUrl}?person=${encodeURIComponent(personEmail)}`;
};