import React from 'react';
import { cn } from '../../lib/utils-css';

export type BadgeProps = {
  className?: string;
  variant?: 'default' | 'success' | 'warning' | 'destructive' | 'outline';
  children: React.ReactNode;
};

export function Badge({ className, variant = 'default', children }: BadgeProps) {
  const variants = {
    default: "bg-primary text-primary-foreground hover:bg-primary/80",
    success: "bg-emerald-500/15 text-emerald-700 border border-emerald-500/20",
    warning: "bg-yellow-500/15 text-yellow-700 border border-yellow-500/20",
    destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/80",
    outline: "text-foreground border border-border",
  };

  return (
    <div className={cn(
      "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
      variants[variant],
      className
    )}>
      {children}
    </div>
  );
}
