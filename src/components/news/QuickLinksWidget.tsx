import { Link } from 'react-router-dom';
import {
  Newspaper,
  Radio,
  MessageSquare,
  FileText,
  Mail,
  Info,
  Flag,
  Globe
} from 'lucide-react';

const quickLinks = [
  { name: 'Newspapers', href: '/newspapers', icon: Newspaper },
  { name: 'Live News', href: '/live-news', icon: Radio },
  { name: 'Elections', href: '/elections', icon: Flag },
  { name: 'Opinion', href: '/opinion', icon: MessageSquare },
  { name: 'Contact', href: '/contact', icon: Mail },
  { name: 'About Us', href: '/about', icon: Info },
];

export function QuickLinksWidget() {
  return (
    <div className="bg-card border border-border rounded-sm p-4">
      <div className="flex items-center gap-2 mb-4">
        <Globe className="h-4 w-4 text-gold" />
        <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">Quick Links</h3>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {quickLinks.map((link) => {
          const Icon = link.icon;
          return (
            <Link
              key={link.name}
              to={link.href}
              className="group flex flex-col items-start gap-2 border border-border p-3 rounded-sm transition-colors duration-300 hover:border-gold/60"
            >
              <Icon className="h-4 w-4 text-muted-foreground group-hover:text-gold transition-colors duration-300" />
              <span className="text-xs font-medium leading-tight">{link.name}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
