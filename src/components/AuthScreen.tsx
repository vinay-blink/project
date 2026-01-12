import React from 'react';
import { blink } from '@/lib/blink';
import { Button } from '@/components/ui/button';
import { Sparkles } from 'lucide-react';

export function AuthScreen() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background">
      <div className="flex flex-col items-center space-y-6 max-w-md text-center">
        <div className="p-4 rounded-2xl bg-primary text-primary-foreground shadow-2xl animate-bounce">
          <Sparkles className="w-12 h-12" />
        </div>
        <h1 className="text-4xl font-bold tracking-tight">Agentic AI Slides</h1>
        <p className="text-muted-foreground text-lg">
          Transform your ideas into professional presentations instantly using autonomous AI agents.
        </p>
        <Button 
          size="lg" 
          onClick={() => blink.auth.login(window.location.href)}
          className="w-full text-lg h-12 shadow-elegant hover:scale-[1.02] transition-transform"
        >
          Get Started
        </Button>
      </div>
    </div>
  );
}
