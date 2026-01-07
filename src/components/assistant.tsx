
'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Bot, Send } from 'lucide-react';
import { getRecipeSuggestion } from '@/ai/flows/recipe-assistant-flow';
import { Skeleton } from './ui/skeleton';
import { auth, db } from '@/lib/firebase';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { Avatar, AvatarFallback } from './ui/avatar';
import { cn } from '@/lib/utils';

type Message = {
  role: 'user' | 'assistant';
  text: string;
};

const initialMessage: Message = {
  role: 'assistant',
  text: "Hello! I'm your FridgeFriend assistant. I can help you find recipes or answer questions about how to use the app. What's on your mind?",
};

export function Assistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [foodItems, setFoodItems] = useState<string>('');

  const [position, setPosition] = useState({ bottom: 24, right: 24 });
  const [isDragging, setIsDragging] = useState(false);
  const [isClick, setIsClick] = useState(true);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const offsetRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    try {
      const storedMessages = localStorage.getItem('fridge-friend-chat');
      if (storedMessages) {
        setMessages(JSON.parse(storedMessages));
      } else {
        setMessages([initialMessage]);
      }
    } catch (error) {
      console.error('Could not read from localStorage', error);
      setMessages([initialMessage]);
    }
  }, []);

  useEffect(() => {
    try {
      if (messages.length > 0) {
        localStorage.setItem('fridge-friend-chat', JSON.stringify(messages));
      }
    } catch (error) {
      console.error('Could not write to localStorage', error);
    }
  }, [messages]);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        const q = query(
          collection(db, 'inventory'),
          where('userId', '==', user.uid)
        );
        const unsubSnapshot = onSnapshot(q, (snapshot) => {
          const items = snapshot.docs.map((doc) => doc.data().name);
          setFoodItems(items.join(', '));
        });
        return () => unsubSnapshot();
      } else {
        setFoodItems('');
      }
    });

    return () => unsubscribe();
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      offsetRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
      setIsDragging(true);
      setIsClick(true);
      buttonRef.current.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (isDragging) {
      setIsClick(false); // It's a drag, not a click
      const newRight = window.innerWidth - e.clientX - (buttonRef.current?.offsetWidth || 0) + offsetRef.current.x;
      const newBottom = window.innerHeight - e.clientY - (buttonRef.current?.offsetHeight || 0) + offsetRef.current.y;
      setPosition({ right: newRight, bottom: newBottom });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    setIsDragging(false);
    if (buttonRef.current) {
      buttonRef.current.releasePointerCapture(e.pointerId);
    }
    if (isClick) {
      setIsOpen(true);
    }
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = { role: 'user', text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const result = await getRecipeSuggestion({
        query: input,
        foodItems,
      });

      const assistantMessage: Message = {
        role: 'assistant',
        text: result.response,
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Error fetching recipe suggestion:', error);
      const errorMessage: Message = {
        role: 'assistant',
        text: 'Sorry, I had trouble getting a response. Please try again.',
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Button
        ref={buttonRef}
        className={cn(
          "fixed h-16 w-16 rounded-full shadow-lg cursor-grab",
          isDragging && "cursor-grabbing"
        )}
        style={{
          bottom: `${position.bottom}px`,
          right: `${position.right}px`,
          touchAction: 'none'
        }}
        size="icon"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <Bot className="h-8 w-8" />
      </Button>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-[425px] md:max-w-[600px] flex flex-col h-[70vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Bot /> FridgeFriend Assistant
            </DialogTitle>
            <DialogDescription>
              Ask for recipes or help with the app.
            </DialogDescription>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex gap-2 ${
                  message.role === 'user' ? 'justify-end' : ''
                }`}
              >
                {message.role === 'assistant' && (
                  <Avatar>
                    <AvatarFallback className="bg-secondary">
                      <Bot />
                    </AvatarFallback>
                  </Avatar>
                )}
                <div
                  className={`max-w-[75%] rounded-lg p-3 ${
                    message.role === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted'
                  }`}
                >
                  <p className="text-sm">{message.text}</p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex gap-2">
                <Avatar>
                  <AvatarFallback className="bg-secondary">
                    <Bot />
                  </AvatarFallback>
                </Avatar>
                <div className="bg-muted rounded-lg p-3 w-full">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-4/5 mt-2" />
                </div>
              </div>
            )}
          </div>
          <div className="p-4 border-t flex items-center gap-2">
            <Input
              placeholder="Type a message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              disabled={isLoading}
            />
            <Button onClick={handleSend} disabled={isLoading}>
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
