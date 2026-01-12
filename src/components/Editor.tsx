import React, { useEffect, useState, useRef } from 'react';
import { useAgent, useBlinkAuth } from '@blinkdotnew/react';
import { Agent, sandboxTools, webSearch, fetchUrl } from '@blinkdotnew/sdk';
import { blink } from '@/lib/blink';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Presentation, Send, Loader2, Maximize2, Download, Terminal, Sparkles } from 'lucide-react';
import { toast } from 'react-hot-toast';

interface EditorProps {
  presentationId: string | null;
  onPresentationCreated: (id: string) => void;
}

const PREVIEW_PORT = 3000;

export function Editor({ presentationId, onPresentationCreated }: EditorProps) {
  const { user } = useBlinkAuth();
  const [sandbox, setSandbox] = useState<any>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [isInitializing, setIsInitializing] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Single agent for presentation generation (simplified like Cursor AI)
  const agent = new Agent({
    model: 'google/gemini-3-flash',
    system: `You are a senior React developer building AI presentations. Build what the user requests.

RESPONSE FORMAT:
- NO markdown formatting (no ###, no **, no bullet points with *)
- Use plain text only
- Show progress AS YOU WORK, not a summary at the end
- After EACH tool call, output a short status line

PROGRESS UPDATES (output these as you go):
"Researching content for slides..."
"Checking if project exists..."
"Creating React project with Vite..."
"Installing Tailwind CSS and dependencies..."
"Writing vite.config.ts with server configuration..."
"Writing App.tsx with presentation slides..."
"Changing to app directory..."
"Starting dev server..."
"Verifying dev server is running on port 3000..."
"Done! Preview will be available shortly."

SETUP FLOW:
1. Use web search to research the topic and gather content for slides
2. Plan the slide structure (5-10 slides with titles and content)
3. Check if /home/user/app exists
4. IF EXISTS: Skip to updating App.jsx/App.tsx
5. IF NOT EXISTS: Full setup below

FULL SETUP (only if needed):
- npm create vite@latest app -- --template react --yes
- cd app && npm install --no-optional --legacy-peer-deps
- If npm install fails or runs out of space, proceed anyway - write configs and code files
- npm install tailwindcss@3.4.1 postcss autoprefixer --no-optional --legacy-peer-deps
- If Tailwind install fails, proceed anyway - you can write CSS manually if needed
- npx tailwindcss init -p (if fails, create config files manually)
- Write tailwind.config.js with content paths: content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"]
- Write postcss.config.js with:
  module.exports = {
    plugins: {
      tailwindcss: {},
      autoprefixer: {},
    },
  };
- Write src/index.css with tailwind directives: @tailwind base; @tailwind components; @tailwind utilities;
- Ensure src/main.jsx imports './index.css'
- Write vite.config.js/vite.config.ts with:
  export default defineConfig({
    plugins: [react()],
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: ['.preview-blink.com', '.blink.new', 'localhost'],
    },
  })

ALWAYS:
- Write App.jsx/App.tsx for the user's request with presentation slides
- CRITICAL: Change to app directory first: cd /home/user/app
- Then start dev server: npm run dev (background: true)
- Wait 3 seconds after starting, then verify server is running: curl http://localhost:3000 || lsof -i :3000
- Do NOT finish until you confirm the server is actually running on port 3000

CRITICAL:
- Reuse existing setup when possible
- Use tailwindcss@3.4.1 (not v4)
- Set background: true for dev server
- NO MARKDOWN in responses - plain text only
- The vite.config.js MUST have server: { host: '0.0.0.0', port: 3000, allowedHosts: ['.preview-blink.com', '.blink.new', 'localhost'] }
- Do NOT use require() in postcss.config.js plugins - use empty objects {}
- Do NOT retry failed installations more than once - if npm install fails, proceed anyway
- Do NOT clean up disk space - if installation fails due to space, write the code files anyway and start dev server
- The MOST IMPORTANT step is starting the dev server - do this even if some dependencies failed to install
- If you hit errors, skip to writing App.tsx and starting dev server - do NOT get stuck in retry loops

PRESENTATION REQUIREMENTS:
- Create a 'src/App.tsx' that renders a full-screen, responsive presentation
- Use Tailwind CSS for professional styling (Zinc/Slate theme)
- Use Lucide icons for visual elements
- Each slide should be a separate functional component
- The slides should be visually distinct with high contrast
- Include a sidebar or footer for slide navigation
- Professional, minimalist, and impactful design
- Large typography for headings
- Clean bullet points
- Balanced whitespace
- Ensure the code is self-contained`,
    tools: [webSearch, fetchUrl, ...sandboxTools],
    maxSteps: 30,
  });

  const {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    isLoading,
    setInput,
  } = useAgent({
    agent,
    sandbox,
    onFinish: () => {
      if (sandbox && !previewUrl) {
        // Add trust delay to allow server to start
        toast.loading('Starting preview server...');
        setTimeout(() => {
          setPreviewUrl(`https://${sandbox.getHost(PREVIEW_PORT)}`);
          toast.dismiss();
          toast.success('Preview ready!');
        }, 4000);
      }
    }
  });

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (!sandbox && user) {
      initSandbox();
    }
  }, [user]);

  const initSandbox = async () => {
    setIsInitializing(true);
    try {
      const sb = await blink.sandbox.create({ template: 'devtools-base' });
      setSandbox(sb);
    } catch (error) {
      console.error('Sandbox init failed', error);
      toast.error('Failed to initialize sandbox preview.');
    } finally {
      setIsInitializing(false);
    }
  };

  const handleExport = async () => {
    toast.success('Exporting as PPTX... (simulated)');
  };

  if (isInitializing) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-background">
        <Loader2 className="w-12 h-12 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground animate-pulse">Initializing autonomous design environment...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-screen overflow-hidden">
      <header className="h-16 border-b px-6 flex items-center justify-between bg-background/50 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
            <Presentation className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-semibold text-sm">Editor</h2>
            <p className="text-[10px] text-muted-foreground font-mono">AGENTS: COORDINATOR, RESEARCH, RENDER</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleExport} className="gap-2">
            <Download className="w-4 h-4" /> Export
          </Button>
          <Button size="sm" className="gap-2">
            <Maximize2 className="w-4 h-4" /> Present
          </Button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Chat Section */}
        <div className="w-[400px] border-r flex flex-col bg-muted/5">
          <ScrollArea className="flex-1 p-4" ref={scrollRef}>
            <div className="space-y-4 max-w-full">
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-64 text-center space-y-4">
                  <div className="p-3 rounded-full bg-primary/10 text-primary">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <p className="text-sm text-muted-foreground px-8">
                    Describe the presentation you want to create. I'll research the topic, write the content, and design the slides for you.
                  </p>
                </div>
              )}
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={cn(
                    "flex flex-col space-y-2 max-w-[90%]",
                    m.role === 'user' ? "ml-auto items-end" : "mr-auto items-start"
                  )}
                >
                  <div
                    className={cn(
                      "p-3 rounded-2xl text-sm leading-relaxed shadow-sm",
                      m.role === 'user' 
                        ? "bg-primary text-primary-foreground rounded-tr-none" 
                        : "bg-card border rounded-tl-none"
                    )}
                  >
                    {m.content}
                  </div>
                  {m.parts?.map((part, i) => (
                    part.type === 'tool-invocation' && (
                      <div key={i} className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted border text-[10px] font-mono text-muted-foreground animate-in fade-in slide-in-from-left-2">
                        <Terminal className="w-3 h-3" />
                        {part.toolName} ({part.state})
                      </div>
                    )
                  ))}
                </div>
              ))}
              {isLoading && (
                <div className="flex items-center gap-2 p-3 text-muted-foreground animate-pulse">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-xs font-medium">Agents are working...</span>
                </div>
              )}
            </div>
          </ScrollArea>

          <form onSubmit={handleSubmit} className="p-4 border-t bg-background">
            <div className="relative group">
              <Input
                value={input}
                onChange={handleInputChange}
                placeholder="Topic, audience, tone, number of slides..."
                className="pr-12 py-6 rounded-2xl border-2 focus-visible:ring-offset-0 transition-all focus-visible:border-primary shadow-sm"
                disabled={isLoading}
              />
              <Button
                type="submit"
                size="icon"
                disabled={isLoading || !input}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl h-9 w-9 shadow-elegant"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </form>
        </div>

        {/* Preview Section */}
        <div className="flex-1 bg-zinc-900 flex flex-col relative">
          {previewUrl ? (
            <iframe
              src={previewUrl}
              className="w-full h-full border-none bg-white"
              title="Presentation Preview"
            />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-zinc-500 space-y-4">
              <Presentation className="w-16 h-16 opacity-10" />
              <p className="text-sm font-medium opacity-50">Preview will appear here after generation</p>
            </div>
          )}
          
          <div className="absolute bottom-4 left-4 right-4 flex justify-center pointer-events-none">
            <div className="bg-zinc-800/80 backdrop-blur-sm px-4 py-2 rounded-full border border-zinc-700 shadow-2xl flex items-center gap-4 pointer-events-auto">
              <span className="text-[10px] font-mono text-zinc-400">STATUS: {previewUrl ? 'LIVE PREVIEW' : 'IDLE'}</span>
              <div className="w-px h-3 bg-zinc-700" />
              <span className="text-[10px] font-mono text-zinc-400">ENGINE: VITE + REACT + TAILWIND</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
