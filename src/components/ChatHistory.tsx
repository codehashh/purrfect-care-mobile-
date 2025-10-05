import React, { useState, useEffect } from 'react';
import { MessageCircle, Clock, Trash2, Search, Filter } from 'lucide-react';
import { Pet } from '../types';
import { ChatSession } from '../services/healthChatbot';
import { chatStorage } from '../services/chatStorage';
import { petTypeConfigs } from '../config/petTypes';

interface ChatHistoryProps {
  pets: Pet[];
  selectedPet: Pet | null;
  onSelectSession: (session: ChatSession) => void;
}

const ChatHistory: React.FC<ChatHistoryProps> = ({ pets, selectedPet, onSelectSession }) => {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPet, setFilterPet] = useState<string>('all');

  useEffect(() => {
    loadSessions();
  }, [selectedPet]);

  const loadSessions = () => {
    const allSessions = chatStorage.getChatSessions();
    setSessions(allSessions.sort((a, b) => 
      new Date(b.lastActivity).getTime() - new Date(a.lastActivity).getTime()
    ));
  };

  const handleDeleteSession = (sessionId: string) => {
    if (window.confirm('Are you sure you want to delete this chat session?')) {
      chatStorage.deleteChatSession(sessionId);
      loadSessions();
      
      // Show success message
      const successDiv = document.createElement('div');
      successDiv.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
      successDiv.textContent = 'Chat session deleted! 🗑️';
      document.body.appendChild(successDiv);
      setTimeout(() => document.body.removeChild(successDiv), 2000);
    }
  };

  const filteredSessions = sessions.filter(session => {
    const pet = pets.find(p => p.id === session.petId);
    if (!pet) return false;

    const matchesSearch = searchTerm === '' || 
      session.messages.some(msg => 
        msg.content.toLowerCase().includes(searchTerm.toLowerCase())
      ) || pet.name.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesPetFilter = filterPet === 'all' || session.petId === filterPet;

    return matchesSearch && matchesPetFilter;
  });

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <MessageCircle className="w-6 h-6 text-blue-500" />
          <h3 className="text-xl font-bold text-gray-800">Chat History</h3>
        </div>
        <span className="text-sm text-gray-500">{filteredSessions.length} sessions</span>
      </div>

      {/* Search and Filter */}
      <div className="flex space-x-3 mb-4">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search conversations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <select
          value={filterPet}
          onChange={(e) => setFilterPet(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="all">All Pets</option>
          {pets.map(pet => {
            const config = petTypeConfigs[pet.type];
            return (
              <option key={pet.id} value={pet.id}>
                {config?.emoji} {pet.name}
              </option>
            );
          })}
        </select>
      </div>

      {/* Session List */}
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {filteredSessions.map(session => {
          const pet = pets.find(p => p.id === session.petId);
          const config = pet ? petTypeConfigs[pet.type] : null;
          const lastMessage = session.messages[session.messages.length - 1];
          const messageCount = session.messages.length;

          return (
            <div
              key={session.id}
              className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors group"
              onClick={() => onSelectSession(session)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="text-lg">{config?.emoji}</span>
                    <span className="font-semibold text-gray-800">{pet?.name}</span>
                    <span className="text-sm text-gray-500">• {messageCount} messages</span>
                  </div>
                  
                  {lastMessage && (
                    <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                      {lastMessage.type === 'user' ? 'You: ' : 'AI: '}
                      {lastMessage.content}
                    </p>
                  )}
                  
                  <div className="flex items-center space-x-2 text-xs text-gray-500">
                    <Clock className="w-3 h-3" />
                    <span>{new Date(session.lastActivity).toLocaleDateString()}</span>
                    <span>{new Date(session.lastActivity).toLocaleTimeString([], { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}</span>
                  </div>
                </div>
                
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteSession(session.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1 text-red-500 hover:text-red-700 transition-all duration-200"
                  title="Delete session"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filteredSessions.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <MessageCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p className="text-sm">
            {searchTerm || filterPet !== 'all' 
              ? 'No chat sessions match your search criteria' 
              : 'No chat sessions yet'
            }
          </p>
        </div>
      )}
    </div>
  );
};

export default ChatHistory;