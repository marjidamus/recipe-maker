import type { ReactNode } from "react";
import { UserButton } from "@clerk/clerk-react";
import { ChefHat } from "lucide-react";
import { Link, NavLink } from "react-router-dom";

export default function AppLayout({ children }: { children: ReactNode }) {
  const navClass = ({ isActive }: { isActive: boolean }) =>
    `text-base font-medium transition ${
      isActive ? "text-primary" : "text-muted hover:text-ink"
    }`;

  return (
    <div className="min-h-screen bg-bg">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6">
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2">
              <ChefHat className="h-8 w-8 text-primary" strokeWidth={2} />
              <span className="font-display text-2xl font-semibold text-ink">
                Sous-chef
              </span>
            </Link>
            <nav className="flex items-center gap-4">
              <NavLink to="/" end className={navClass}>
                Рецепти
              </NavLink>
              <NavLink to="/pantry" className={navClass}>
                Шкаф
              </NavLink>
              <NavLink to="/ai" className={navClass}>
                AI готвач
              </NavLink>
            </nav>
          </div>
          <UserButton />
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-8">{children}</main>
    </div>
  );
}
