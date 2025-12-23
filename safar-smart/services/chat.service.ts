// services/chat.service.ts
export interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'ai' | 'system';
  createdAt: number;
}

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

export const chatService = {
  async sendMessage(message: string): Promise<ChatMessage> {
    // Simulate network latency
    await sleep(1000); 

    // Simple Keyword-based AI simulation
    let responseText = "I can help you plan your trip to Pakistan. Try asking about 'hotels' or 'places to visit'.";

    const lowerMsg = message.toLowerCase();
    if (lowerMsg.includes('hello') || lowerMsg.includes('hi')) {
      responseText = "As-salamu alaykum! Where would you like to go today?";
    } else if (lowerMsg.includes('naran')) {
      responseText = "Naran is beautiful! I recommend visiting Saif-ul-Malook lake. The weather is currently cold, so pack warm clothes.";
    } else if (lowerMsg.includes('food') || lowerMsg.includes('eat')) {
      responseText = "You must try the local Trout fish in Naran, or the Chapli Kababs if you are in Peshawar.";
    }

    return {
      id: Date.now().toString(),
      text: responseText,
      sender: 'ai',
      createdAt: Date.now(),
    };
  }
};