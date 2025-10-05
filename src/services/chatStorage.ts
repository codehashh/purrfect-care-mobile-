import { ChatSession, ChatMessage } from './healthChatbot';

class ChatStorageService {
  private getFromStorage<T>(key: string): T[] {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error(`Error reading ${key} from storage:`, error);
      return [];
    }
  }

  private saveToStorage<T>(key: string, data: T[]): void {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error(`Error saving ${key} to storage:`, error);
    }
  }

  // Chat session methods
  getChatSessions(): ChatSession[] {
    return this.getFromStorage<ChatSession>('petbond_chat_sessions');
  }

  saveChatSession(session: ChatSession): void {
    const sessions = this.getChatSessions();
    const existingIndex = sessions.findIndex(s => s.id === session.id);
    
    if (existingIndex !== -1) {
      sessions[existingIndex] = session;
    } else {
      sessions.push(session);
    }
    
    this.saveToStorage('petbond_chat_sessions', sessions);
  }

  getChatSessionsByPet(petId: string): ChatSession[] {
    return this.getChatSessions().filter(session => session.petId === petId);
  }

  deleteChatSession(sessionId: string): void {
    const sessions = this.getChatSessions().filter(s => s.id !== sessionId);
    this.saveToStorage('petbond_chat_sessions', sessions);
  }

  // Message methods
  addMessageToSession(sessionId: string, message: ChatMessage): void {
    const sessions = this.getChatSessions();
    const session = sessions.find(s => s.id === sessionId);
    
    if (session) {
      session.messages.push(message);
      session.lastActivity = new Date().toISOString();
      this.saveToStorage('petbond_chat_sessions', sessions);
    }
  }

  // Analytics and insights
  getChatAnalytics(petId: string) {
    const sessions = this.getChatSessionsByPet(petId);
    const totalMessages = sessions.reduce((sum, session) => sum + session.messages.length, 0);
    const totalSessions = sessions.length;
    const averageMessagesPerSession = totalSessions > 0 ? totalMessages / totalSessions : 0;
    
    // Most common topics (simplified analysis)
    const allMessages = sessions.flatMap(session => session.messages.filter(m => m.type === 'user'));
    const topicKeywords = ['food', 'exercise', 'health', 'behavior', 'grooming', 'vaccination'];
    const topicCounts = topicKeywords.map(keyword => ({
      topic: keyword,
      count: allMessages.filter(m => m.content.toLowerCase().includes(keyword)).length
    })).sort((a, b) => b.count - a.count);

    return {
      totalMessages,
      totalSessions,
      averageMessagesPerSession: Math.round(averageMessagesPerSession * 10) / 10,
      topTopics: topicCounts.slice(0, 5),
      lastActivity: sessions.length > 0 ? Math.max(...sessions.map(s => new Date(s.lastActivity).getTime())) : null
    };
  }

  // Cleanup old sessions (keep last 30 days)
  cleanupOldSessions(): void {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const sessions = this.getChatSessions().filter(session => 
      new Date(session.lastActivity) > thirtyDaysAgo
    );
    
    this.saveToStorage('petbond_chat_sessions', sessions);
  }
}

export const chatStorage = new ChatStorageService();