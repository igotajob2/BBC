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
  { name: 'Newspapers', href: '/newspapers', icon: Newspaper, color: 'bg-blue-500' },
  { name: 'Live News', href: '/live-news', icon: Radio, color: 'bg-red-500' },
  { name: 'Elections', href: '/elections', icon: Flag, color: 'bg-indigo-500' },
  { name: 'Opinion', href: '/opinion', icon: MessageSquare, color: 'bg-purple-500' },
  { name: 'Contact', href: '/contact', icon: Mail, color: 'bg-orange-500' },
  { name: 'About Us', href: '/about', icon: Info, color: 'bg-cyan-500' },
];

export function QuickLinksWidget() {
  return (
    <div className="bg-card rounded-xl border border-border p-4 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <Globe className="h-4 w-4 text-primary" />
        <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">Quick Links</h3>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {quickLinks.map((link) => {
          const Icon = link.icon;
          return (
            <Link
              key={link.name}
              to={link.href}
              className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted transition-colors group"
            >
              <div className={`w-8 h-8 ${link.color} rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform`}>
                <Icon className="h-4 w-4 text-white" />
              </div>
              <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                {link.name}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
