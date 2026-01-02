import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useUser, useLogout } from "@/hooks/use-auth";
import { LogOut, User as UserIcon } from "lucide-react";

export function Navbar() {
  const [location] = useLocation();
  const { user } = useUser();
  const { mutate: logout } = useLogout();

  return (
    <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-pink-100">
      <div className="container mx-auto px-4 h-20 flex items-center justify-between">
        <Link href="/">
          <span className="text-2xl font-bold font-display text-primary hover:scale-105 transition-transform cursor-pointer">
            Studio Glow Nails
          </span>
        </Link>

        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium hidden md:block text-muted-foreground">
                Olá, {user.name}
              </span>
              <Link href={user.role === 'admin' ? '/admin' : '/dashboard'} asChild>
                <Button variant="ghost" size="sm">
                  <UserIcon className="w-4 h-4 mr-2" />
                  Minha Área
                </Button>
              </Link>
              <Button variant="outline" size="sm" onClick={() => logout()}>
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login" asChild>
                <Button variant="ghost" size="sm" className="hidden md:inline-flex">Entrar</Button>
              </Link>
              <Link href="/login" asChild>
                <Button variant="default" size="sm" className="bg-primary hover:bg-primary/90">
                  Agendar
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
