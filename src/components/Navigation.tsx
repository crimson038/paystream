import { motion } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import { PushUniversalAccountButton } from '@pushchain/ui-kit';
import { Home, LayoutDashboard, Store } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Logo } from './Logo';

export const Navigation = () => {
  const location = useLocation();

  const links = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/merchant', label: 'Merchant', icon: Store },
  ];

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="fixed top-0 left-0 right-0 z-50 glass border-b border-border/50"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-3 group">
              <Logo />
              <span className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent group-hover:from-secondary group-hover:to-primary transition-all duration-300">
                PayStream
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-1">
              {links.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  to={href}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-300 relative group',
                    location.pathname === href
                      ? 'bg-primary/20 text-primary shadow-[0_0_15px_rgba(34,211,238,0.2)]'
                      : 'text-muted-foreground hover:text-primary hover:bg-primary/10'
                  )}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </Link>
              ))}
            </div>
          </div>

          <PushUniversalAccountButton />
        </div>
      </div>
    </motion.nav>
  );
};
