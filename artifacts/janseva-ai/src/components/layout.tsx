import { Link, useLocation } from 'wouter';
import { useLanguage } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { useQueryClient } from '@tanstack/react-query';
import { Leaf, Menu, X, LayoutDashboard, FileText, Globe, ShieldCheck, LogOut } from 'lucide-react';
import { useState } from 'react';

export function Layout({ children }: { children: React.ReactNode }) {
  const { language, setLanguage, t } = useLanguage();
  const { profileId, setProfileId } = useStore();
  const [location, setLocation] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const queryClient = useQueryClient();

  // Logout / switch account: this app has no server-side session -- phone
  // number + the locally-cached profileId is the whole "auth" state. So
  // logging out just means forgetting that id and dropping any cached
  // query data tied to it, then sending the citizen back to phone entry.
  const handleLogout = () => {
    setProfileId(null);
    queryClient.clear();
    setMenuOpen(false);
    setLocation('/');
  };

  return (
    <div className="min-h-screen bg-background font-sans text-foreground flex flex-col">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href={profileId ? `/dashboard/${profileId}` : "/"} className="flex items-center gap-2 hover:opacity-90 transition-opacity">
            <div className="bg-primary text-primary-foreground p-1.5 rounded-lg shadow-sm">
              <Leaf className="w-5 h-5" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight text-primary">
              {t('app_name')}
            </span>
          </Link>

          <div className="hidden md:flex flex-1 items-center justify-end gap-6">
            <nav className="flex items-center gap-6 text-sm font-medium">
              {profileId && (
                <>
                  <Link 
                    href={`/dashboard/${profileId}`}
                    className={`flex items-center gap-2 transition-colors hover:text-primary ${location.startsWith('/dashboard') ? 'text-primary' : 'text-muted-foreground'}`}
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    {t('dashboard')}
                  </Link>
                  <Link 
                    href={`/applications/${profileId}`}
                    className={`flex items-center gap-2 transition-colors hover:text-primary ${location.startsWith('/applications') ? 'text-primary' : 'text-muted-foreground'}`}
                  >
                    <FileText className="w-4 h-4" />
                    {t('applications')}
                  </Link>
                </>
              )}
              <Link 
                href="/schemes"
                className={`flex items-center gap-2 transition-colors hover:text-primary ${location.startsWith('/schemes') ? 'text-primary' : 'text-muted-foreground'}`}
                data-testid="link-nav-schemes"
              >
                <ShieldCheck className="w-4 h-4" />
                {t('manage_schemes')}
              </Link>
            </nav>
            

            <div className="flex items-center gap-2 ml-4 pl-4 border-l">
              <Globe className="w-4 h-4 text-muted-foreground" />
              <select 
                value={language} 
                onChange={(e) => setLanguage(e.target.value as any)}
                className="bg-transparent text-sm font-medium focus:outline-none cursor-pointer hover:text-primary transition-colors py-1"
                data-testid="select-language"
              >
                <option value="en">English</option>
                <option value="hi">हिंदी</option>
                <option value="ta">தமிழ்</option>
                <option value="te">తెలుగు</option>
                <option value="mr">मराठी</option>
              </select>
            </div>

            {profileId && (
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-destructive transition-colors ml-2 pl-2 border-l"
                data-testid="button-logout"
              >
                <LogOut className="w-4 h-4" />
                {t('logout')}
              </button>
            )}
          </div>

          <button 
            className="md:hidden p-2 text-muted-foreground hover:text-foreground"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden border-b bg-background px-4 py-4 space-y-4 shadow-lg animate-slide-up">
            <nav className="flex flex-col space-y-3">
              {profileId && (
                <>
                  <Link 
                    href={`/dashboard/${profileId}`}
                    className={`flex items-center gap-2 px-3 py-2 rounded-md ${location.startsWith('/dashboard') ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted'}`}
                    onClick={() => setMenuOpen(false)}
                  >
                    <LayoutDashboard className="w-5 h-5" />
                    {t('dashboard')}
                  </Link>
                  <Link 
                    href={`/applications/${profileId}`}
                    className={`flex items-center gap-2 px-3 py-2 rounded-md ${location.startsWith('/applications') ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted'}`}
                    onClick={() => setMenuOpen(false)}
                  >
                    <FileText className="w-5 h-5" />
                    {t('applications')}
                  </Link>
                </>
              )}
              <Link 
                href="/schemes"
                className={`flex items-center gap-2 px-3 py-2 rounded-md ${location.startsWith('/schemes') ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted'}`}
                onClick={() => setMenuOpen(false)}
                data-testid="link-nav-schemes-mobile"
              >
                <ShieldCheck className="w-5 h-5" />
                {t('manage_schemes')}
              </Link>
              {profileId && (
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-3 py-2 rounded-md text-destructive hover:bg-destructive/10 text-left"
                  data-testid="button-logout-mobile"
                >
                  <LogOut className="w-5 h-5" />
                  {t('switch_account')}
                </button>
              )}
            </nav>
            <div className="px-3 pt-3 border-t flex flex-col gap-2">
              <label className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Language / भाषा</label>
              <select 
                value={language} 
                onChange={(e) => {
                  setLanguage(e.target.value as any);
                  setMenuOpen(false);
                }}
                className="w-full bg-muted p-2 rounded-md text-sm font-medium focus:outline-none"
              >
                <option value="en">English</option>
                <option value="hi">हिंदी</option>
                <option value="ta">தமிழ்</option>
                <option value="te">తెలుగు</option>
                <option value="mr">मराठी</option>
              </select>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-6 lg:p-8">
        {children}
      </main>
    </div>
  );
}
