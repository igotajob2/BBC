import { Facebook, Twitter, Linkedin, Link2, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface SocialShareProps {
  title: string;
  url?: string;
}

const DISCORD_LINK = 'https://discord.com/channels/1139705914803359764/1459092902432211035';

export function SocialShare({ title, url }: SocialShareProps) {
  const shareUrl = url || window.location.href;

  const shareLinks = [
    {
      name: 'Facebook',
      icon: Facebook,
      href: DISCORD_LINK,
      color: 'border border-border hover:border-gold hover:text-gold',
    },
    {
      name: 'Twitter',
      icon: Twitter,
      href: DISCORD_LINK,
      color: 'border border-border hover:border-gold hover:text-gold',
    },
    {
      name: 'LinkedIn',
      icon: Linkedin,
      href: DISCORD_LINK,
      color: 'border border-border hover:border-gold hover:text-gold',
    },
    {
      name: 'WhatsApp',
      icon: MessageCircle,
      href: DISCORD_LINK,
      color: 'border border-border hover:border-gold hover:text-gold',
    },
  ];

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success('Link copied to clipboard!');
    } catch (err) {
      toast.error('Failed to copy link');
    }
  };

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs uppercase tracking-wide text-muted-foreground">Share:</span>
      {shareLinks.map((link) => (
        <a
          key={link.name}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Share on ${link.name}`}
        >
          <Button 
            variant="ghost" 
            size="icon" 
            className={`h-8 w-8 ${link.color} transition-colors`}
          >
            <link.icon className="h-4 w-4" />
          </Button>
        </a>
      ))}
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 hover:bg-primary hover:text-primary-foreground transition-colors"
        onClick={copyToClipboard}
        aria-label="Copy link"
      >
        <Link2 className="h-4 w-4" />
      </Button>
    </div>
  );
}