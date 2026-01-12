import { useState } from 'react';
import { useBlinkAuth } from '@blinkdotnew/react';
import { AuthScreen } from '@/components/AuthScreen';
import { Sidebar } from '@/components/Sidebar';
import { Editor } from '@/components/Editor';
import { Loader2 } from 'lucide-react';

function App() {
  const { isAuthenticated, isLoading } = useBlinkAuth();
  const [selectedPresentationId, setSelectedPresentationId] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthScreen />;
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar
        onSelect={setSelectedPresentationId}
        selectedId={selectedPresentationId}
      />
      <main className="flex-1 relative overflow-hidden">
        <Editor
          presentationId={selectedPresentationId}
          onPresentationCreated={setSelectedPresentationId}
        />
      </main>
    </div>
  );
}

export default App;
