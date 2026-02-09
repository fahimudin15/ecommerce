"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ShoppingCart, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Session {
  user?: {
    id: string;
    email?: string;
    name?: string;
    role?: string;
  };
}

export function Header() {
  const [session, setSession] = useState<Session | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    // Check if user is logged in by attempting to fetch cart
    const checkSession = async () => {
      try {
        const response = await fetch("/api/cart");
        if (response.status === 401) {
          setSession(null);
        } else if (response.ok) {
          // User is logged in (we'd need a separate endpoint for session info)
          setSession({ user: { id: "authenticated" } as any });
        }
      } catch (error) {
        // Handle error silently
      }
    };

    checkSession();
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/signin", { method: "POST" }); // This would need to be a logout endpoint
      setSession(null);
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <header className="bg-primary text-primary-foreground sticky top-0 z-50 shadow">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="text-2xl font-bold">
            Shop
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            <Link href="/products" className="hover:opacity-80 transition-opacity">
              Products
            </Link>
            <Link href="/cart" className="hover:opacity-80 transition-opacity">
              <ShoppingCart className="w-5 h-5" />
            </Link>

            {session?.user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="text-primary-foreground">
                    Account
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard">Dashboard</Link>
                  </DropdownMenuItem>
                  {session.user.role === "admin" && (
                    <DropdownMenuItem asChild>
                      <Link href="/admin">Admin</Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={handleLogout}>
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link href="/auth/signin">
                <Button variant="secondary">Sign In</Button>
              </Link>
            )}
          </nav>

          {/* Mobile Navigation */}
          <div className="md:hidden flex items-center gap-4">
            <Link href="/cart">
              <ShoppingCart className="w-5 h-5" />
            </Link>
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <nav className="md:hidden pb-4 space-y-2">
            <Link
              href="/products"
              className="block py-2 hover:opacity-80 transition-opacity"
            >
              Products
            </Link>
            {session?.user ? (
              <>
                <Link
                  href="/dashboard"
                  className="block py-2 hover:opacity-80 transition-opacity"
                >
                  Dashboard
                </Link>
                {session.user.role === "admin" && (
                  <Link
                    href="/admin"
                    className="block py-2 hover:opacity-80 transition-opacity"
                  >
                    Admin
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="block w-full text-left py-2 hover:opacity-80 transition-opacity"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                href="/auth/signin"
                className="block py-2 hover:opacity-80 transition-opacity"
              >
                Sign In
              </Link>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}
