import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  Menu,
  X,
  Droplets
} from 'lucide-react';
import { cn } from '../lib/utils-css';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Visão Geral' },
  { to: '/leads', icon: Users, label: 'Leads' },
  { to: '/calendar', icon: CalendarDays, label: 'Calendário' },
];

export function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex w-full bg-secondary/30 text-foreground transition-colors duration-300">
      
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-4 left-4 z-50 h-[calc(100vh-2rem)] w-64 glass rounded-2xl transition-all duration-300 ease-in-out lg:translate-x-0 lg:static lg:flex-shrink-0 flex flex-col overflow-hidden lg:mr-0 lg:ml-4",
          sidebarOpen ? "translate-x-0" : "-translate-x-[110%]"
        )}
      >
        <div className="py-6 flex items-center justify-center px-2 border-b border-border/50 bg-transparent">
          <div className="relative group w-full flex items-center justify-center h-24 sm:h-28">
            <img 
              src="/logo.png" 
              alt="Jackie Clean" 
              className="max-h-full max-w-full object-contain drop-shadow-md transition-transform duration-500 hover:scale-105" 
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
                (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
              }} 
            />
            <div className="hidden flex items-center gap-2">
              <Droplets className="h-6 w-6 text-primary" />
              <span className="font-bold text-xl tracking-tight text-gradient">Jackie Clean</span>
            </div>
          </div>
          <button 
            className="lg:hidden text-muted-foreground hover:text-foreground p-2.5 rounded-xl min-w-[44px] min-h-[44px] flex items-center justify-center"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 px-4 py-4 rounded-xl transition-all duration-300 text-sm font-medium min-h-[48px]",
                  isActive
                    ? "bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-md shadow-primary/25 translate-x-1"
                    : "text-muted-foreground hover:bg-white/50 hover:text-foreground hover:translate-x-1"
                )
              }
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-6 border-t border-border/50 mt-auto flex flex-col items-center justify-center">
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2">Desenvolvido por</span>
          <img 
            src="/logo sem fundo-copia.png" 
            alt="Saderi Sistemas" 
            className="h-8 w-auto object-contain transition-all duration-300" 
          />
        </div>
      </aside>

      {/* Main Content Pane */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Mobile Header */}
        <header className="h-20 flex items-center justify-between px-4 sm:px-6 lg:hidden glass border-b-0 m-4 rounded-2xl mb-0 sticky top-4 z-30">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-3 -ml-2 text-muted-foreground hover:text-foreground rounded-xl transition-colors min-w-[48px] min-h-[48px] flex items-center justify-center"
          >
            <Menu className="h-6 w-6" />
          </button>
          
          <div className="flex items-center gap-2 font-bold h-16">
            <img src="/logo.png" alt="Jackie Clean" className="h-full py-1 object-contain scale-110" 
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
                (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
              }} 
            />
            <div className="hidden flex items-center gap-1">
               <Droplets className="h-5 w-5 text-primary" />
               <span className="text-gradient">Jackie Clean</span>
            </div>
          </div>
          
          <div className="w-8" /> {/* Balance spacer */}
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8 relative flex flex-col">
          <div className="flex-1">
            <Outlet />
          </div>

          <footer className="mt-auto pt-8 pb-4 flex flex-col items-center justify-center opacity-70 hover:opacity-100 transition-opacity">
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2">Desenvolvido por</span>
            <img 
              src="/logo sem fundo-copia.png" 
              alt="Saderi Sistemas" 
              className="h-10 sm:h-12 w-auto object-contain transition-all duration-300 pointer-events-none" 
            />
          </footer>
        </main>
      </div>

    </div>
  );
}
