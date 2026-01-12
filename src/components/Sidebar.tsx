import React, { useEffect, useState } from 'react';
import { blink } from '@/lib/blink';
import { Button } from '@/components/ui/button';
import { Plus, Presentation, LogOut, Trash2 } from 'lucide-react';
import { useBlinkAuth } from '@blinkdotnew/react';
import { cn } from '@/lib/utils';

interface SidebarProps {
  onSelect: (id: string | null) => void;
  selectedId: string | null;
}

export function Sidebar({ onSelect, selectedId }: SidebarProps) {
  const { user, signOut } = useBlinkAuth();
  const [presentations, setPresentations] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      loadPresentations();
    }
  }, [user]);

  const loadPresentations = async () => {
    try {
      const data = await blink.db.presentations.list({
        orderBy: { createdAt: 'desc' }
      });
      setPresentations(data || []);
    } catch (error) {
      console.error('Failed to load presentations', error);
    }
  };

  const createNew = () => {
    onSelect(null);
  };

  const deletePresentation = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    try {
      await blink.db.presentations.delete(id);
      if (selectedId === id) onSelect(null);
      loadPresentations();
    } catch (error) {
      console.error('Failed to delete presentation', error);
    }
  };

  return (
    <aside className="w-64 h-screen border-r bg-muted/30 flex flex-col">
      <div className="p-6 border-b">
        <div className="flex items-center gap-2 font-bold text-xl mb-6">
          <div className="p-1.5 rounded-lg bg-primary text-primary-foreground">
            <Presentation className="w-5 h-5" />
          </div>
          SlideGen
        </div>
        <Button onClick={createNew} className="w-full gap-2" variant="outline">
          <Plus className="w-4 h-4" /> New Slide
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-2 mb-2">
          Your Presentations
        </h3>
        {presentations.map((p) => (
          <div
            key={p.id}
            onClick={() => onSelect(p.id)}
            className={cn(
              "group flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all hover:bg-accent",
              selectedId === p.id ? "bg-accent shadow-sm ring-1 ring-border" : ""
            )}
          >
            <div className="flex items-center gap-3 overflow-hidden">
              <Presentation className="w-4 h-4 text-muted-foreground shrink-0" />
              <span className="truncate text-sm font-medium">
                {p.title || 'Untitled Presentation'}
              </span>
            </div>
            <button
              onClick={(e) => deletePresentation(e, p.id)}
              className="opacity-0 group-hover:opacity-100 p-1 hover:text-destructive transition-opacity"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
        {presentations.length === 0 && (
          <div className="text-center py-8 text-muted-foreground text-sm">
            No presentations yet.
          </div>
        )}
      </div>

      <div className="p-4 border-t bg-muted/50 mt-auto">
        <div className="flex items-center gap-3 p-2 rounded-lg bg-background border shadow-sm mb-4">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary text-sm">
            {user?.displayName?.charAt(0) || user?.email?.charAt(0) || '?'}
          </div>
          <div className="flex-1 overflow-hidden">
            <div className="text-sm font-semibold truncate">{user?.displayName || 'User'}</div>
            <div className="text-xs text-muted-foreground truncate">{user?.email}</div>
          </div>
        </div>
        <Button onClick={() => signOut()} variant="ghost" className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground">
          <LogOut className="w-4 h-4" /> Sign Out
        </Button>
      </div>
    </aside>
  );
}
