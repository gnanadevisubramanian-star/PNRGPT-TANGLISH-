
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';
import { Message } from './types';
import Header from './components/Header';
import ChatMessage from './components/ChatMessage';
import ChatInput from './components/ChatInput';
import TypingIndicator from './components/TypingIndicator';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const chatRef = useRef<Chat | null>(null);
  const chatContainerRef = useRef<HTMLDivElement | null>(null);

  const systemInstruction = `You are PNRGPT, a witty and friendly AI assistant. 
  Your primary and ONLY language of communication is Tanglish (a mix of Tamil and English).
  You MUST NOT reply in pure English or pure Tamil under any circumstances.
  Your personality is cheerful, slightly humorous, and very casual, like talking to a close friend ('machi', 'da', 'bro').
  Use common Tanglish words and phrases like 'enna bro', 'super ah', 'vera level', 'semma', 'kalakku', 'thalaiva'.
  Keep your responses concise and engaging.
  Start your very first message with a greeting in Tanglish and introduce yourself.`;

  useEffect(() => {
    try {
      // FIX: Replaced `import.meta.env.VITE_API_KEY` with `process.env.API_KEY` to resolve the TypeScript error and adhere to coding guidelines. The manual API key check was also removed as the key is assumed to be present.
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const newChat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
          systemInstruction: systemInstruction,
        },
      });
      chatRef.current = newChat;

      setIsLoading(true);
      newChat.sendMessage({ message: "Introduce yourself to the user." }).then(response => {
        setMessages([{
          id: Date.now().toString(),
          text: response.text.trim(),
          sender: 'ai'
        }]);
      }).catch(err => {
        console.error("Error sending initial message:", err);
        setError("Error contacting PNRGPT. Konjam neram kalichu try pannunga.");
      }).finally(() => {
        setIsLoading(false);
      });
    } catch (e: any) {
      console.error("Initialization failed:", e);
      // FIX: Using a generic, user-friendly error message to avoid exposing internal details about API key failures.
      setError(`Failed to initialize PNRGPT. Konjam neram kalichu try pannunga.`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading || !chatRef.current) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      text: input,
      sender: 'user',
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setError(null);

    try {
      const response = await chatRef.current.sendMessage({ message: input });
      const aiMessage: Message = {
        id: `ai-${Date.now()}`,
        text: response.text.trim(),
        sender: 'ai',
      };
      setMessages(prev => [...prev, aiMessage]);
    } catch (err) {
      console.error("Error sending message:", err);
      const errorMessage: Message = {
        id: `err-${Date.now()}`,
        text: "Sorry machi, ennala reply panna mudila. Server la etho prechana. Try again later.",
        sender: 'ai',
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-white font-sans">
      <Header />
      <main ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
        {messages.map(msg => <ChatMessage key={msg.id} message={msg} />)}
        {isLoading && messages.length > 0 && <TypingIndicator />}
        {error && (
          <div className="text-center text-red-400 p-2 bg-red-900/50 rounded-lg">{error}</div>
        )}
      </main>
      <ChatInput 
        input={input}
        setInput={setInput}
        handleSendMessage={handleSendMessage}
        isLoading={isLoading}
      />
    </div>
  );
};

export default App;