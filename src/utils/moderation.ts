export interface ModerationResult {
  isClean: boolean;
  flaggedCategories: string[];
}

// Simple client-side content filter
const BLOCKED_WORDS = [
  'spam', 'offensive', 'inappropriate', 'hate', 'harassment'
];

const TOXIC_PATTERNS = [
  /fuck|shit|damn/gi,
  /hate|stupid|idiot/gi,
  /kill|die|death/gi
];

export const moderateContent = async (message: string): Promise<ModerationResult> => {
  const cleanMessage = message.toLowerCase().trim();
  
  // Check for blocked words
  const hasBlockedWords = BLOCKED_WORDS.some(word => 
    cleanMessage.includes(word.toLowerCase())
  );
  
  // Check for toxic patterns
  const hasToxicPatterns = TOXIC_PATTERNS.some(pattern => 
    pattern.test(cleanMessage)
  );
  
  // Check message length (prevent spam)
  const isTooLong = message.length > 500;
  const isTooShort = message.trim().length < 2;
  
  const flaggedCategories = [];
  
  if (hasBlockedWords) flaggedCategories.push('inappropriate-language');
  if (hasToxicPatterns) flaggedCategories.push('toxic-content');
  if (isTooLong) flaggedCategories.push('too-long');
  if (isTooShort) flaggedCategories.push('too-short');
  
  return {
    isClean: flaggedCategories.length === 0,
    flaggedCategories
  };
};

// For future enhancement with OpenAI API
export const moderateWithAPI = async (message: string, apiKey?: string): Promise<ModerationResult> => {
  if (!apiKey) {
    return moderateContent(message);
  }
  
  try {
    const response = await fetch('https://api.openai.com/v1/moderations', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        input: message,
      }),
    });
    
    if (!response.ok) {
      throw new Error('API request failed');
    }
    
    const result = await response.json();
    const moderation = result.results[0];
    
    return {
      isClean: !moderation.flagged,
      flaggedCategories: Object.keys(moderation.categories).filter(
        key => moderation.categories[key]
      ),
    };
  } catch (error) {
    console.error('API moderation failed, using fallback:', error);
    return moderateContent(message);
  }
};