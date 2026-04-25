import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { LogOut, User } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout, isLoggingOut } = useAuth();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans selection:bg-primary selection:text-primary-foreground">
      <header className="border-b border-border/40 bg-card/50 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <img 
              src="/casino/logo.png" 
              alt="Casino Royale Logo" 
              className="w-[52px] h-[52px] rounded-full shadow-[0_0_15px_rgba(255,215,0,0.6)] group-hover:shadow-[0_0_25px_rgba(255,215,0,0.9)] transition-shadow object-cover" 
            />
            <span className="font-black text-xl tracking-tight bg-gradient-to-r from-amber-200 to-amber-500 bg-clip-text text-transparent hidden sm:block">
              Casino Royale
            </span>
          </Link>

          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-4">
                {user.isAdmin && (
                  <Link href="/panel">
                    <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary">
                      Panel Admin
                    </Button>
                  </Link>
                )}
                <div className="flex items-center gap-3 bg-secondary/50 rounded-full pl-1 pr-4 py-1 border border-border/50">
                  <div className="w-8 h-8 rounded-full bg-card flex items-center justify-center text-primary">
                    <User size={16} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-medium leading-none text-muted-foreground">{user.username}</span>
                    <span className="text-sm font-bold text-primary leading-none mt-1">
                      ${Number(user.balance ?? 0).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => logout()} 
                  disabled={isLoggingOut}
                  className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-full"
                >
                  <LogOut size={18} />
                </Button>
              </div>
            ) : (
              <Link href="/login">
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_15px_rgba(255,170,0,0.3)]">
                  Iniciar sesión
                </Button>
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col">
        {children}
      </main>
    </div>
  );
}