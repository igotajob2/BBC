import { useState } from 'react';
import { 
  Minus, 
  Plus, 
  Volume2, 
  VolumeX, 
  Copy, 
  Check,
  Printer
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

interface ArticleToolbarProps {
  content: string;
  onFontSizeChange: (size: number) => void;
  fontSize: number;
}

export function ArticleToolbar({ content, onFontSizeChange, fontSize }: ArticleToolbarProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const handleTextToSpeech = () => {
    if (!('speechSynthesis' in window)) {
      toast({
        variant: 'destructive',
        title: 'Not Supported',
        description: 'Text-to-speech is not supported in your browser.',
      });
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const textContent = content.replace(/<[^>]*>/g, '');
    const utterance = new SpeechSynthesisUtterance(textContent);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);

    toast({
      title: 'Reading Article',
      description: 'Press the button again to stop.',
    });
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast({
        title: 'Link Copied!',
        description: 'Article link copied to clipboard.',
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({
        variant: 'destructive',
        title: 'Failed to Copy',
        description: 'Could not copy the link.',
      });
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const decreaseFontSize = () => {
    if (fontSize > 12) {
      onFontSizeChange(fontSize - 2);
    }
  };

  const increaseFontSize = () => {
    if (fontSize < 24) {
      onFontSizeChange(fontSize + 2);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2 p-3 bg-muted/50 rounded-lg border border-border">
      <div className="flex items-center gap-1 border-r border-border pr-3">
        <span className="text-xs text-muted-foreground mr-1 hidden sm:inline">Text Size</span>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={decreaseFontSize}
          disabled={fontSize <= 12}
          title="Decrease font size"
        >
          <Minus className="h-3 w-3" />
        </Button>
        <span className="text-sm w-8 text-center">{fontSize}</span>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={increaseFontSize}
          disabled={fontSize >= 24}
          title="Increase font size"
        >
          <Plus className="h-3 w-3" />
        </Button>
      </div>

      <Button
        variant={isSpeaking ? 'secondary' : 'ghost'}
        size="sm"
        onClick={handleTextToSpeech}
        className="h-8 gap-1.5"
        title={isSpeaking ? 'Stop reading' : 'Read article aloud'}
      >
        {isSpeaking ? (
          <>
            <VolumeX className="h-4 w-4" />
            <span className="hidden sm:inline">Stop</span>
          </>
        ) : (
          <>
            <Volume2 className="h-4 w-4" />
            <span className="hidden sm:inline">Listen</span>
          </>
        )}
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={handleCopyLink}
        className="h-8 gap-1.5"
        title="Copy article link"
      >
        {copied ? (
          <>
            <Check className="h-4 w-4 text-green-600" />
            <span className="hidden sm:inline">Copied</span>
          </>
        ) : (
          <>
            <Copy className="h-4 w-4" />
            <span className="hidden sm:inline">Copy Link</span>
          </>
        )}
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={handlePrint}
        className="h-8 gap-1.5"
        title="Print article"
      >
        <Printer className="h-4 w-4" />
        <span className="hidden sm:inline">Print</span>
      </Button>
    </div>
  );
}