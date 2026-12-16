"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const SIDEBAR_ROUTES = ["/dashboard", "/transfers"];

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview" },
  { href: "/transfers/new", label: "New Transfer" },
  { href: "/login", label: "Passkey Access" },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "/";
  const useSidebar = SIDEBAR_ROUTES.some((prefix) => pathname.startsWith(prefix));

  if (useSidebar) {
    return (
      <div className="vf-shell">
        <aside className="vf-sidebar" aria-label="Workspace navigation">
          <div>
            <Link href="/" className="vf-sidebar-brand">
              VerifyFlow
            </Link>
            <nav aria-label="Primary navigation" className="vf-sidebar-nav">
              {NAV_ITEMS.map((item) => {
                const isActive =
                  item.href === "/dashboard"
                    ? pathname === "/dashboard"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`vf-nav-link${isActive ? " vf-nav-link-active" : ""}`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="vf-sidebar-footer">
            <div className="vf-mono" style={{ color: "#334155", fontWeight: 500 }}>
              demo@verifyflow.dev
            </div>
            <div style={{ marginTop: "2px" }}>Seeded workspace</div>
          </div>
        </aside>

        <main className="vf-shell-main">{children}</main>
      </div>
    );
  }

  return (
    <>
      <header className="vf-topbar">
        <div className="vf-topbar-inner">
          <Link
            href="/"
            style={{
              fontWeight: 700,
              fontSize: "1rem",
              letterSpacing: "-0.02em",
              color: "#0F172A",
              textDecoration: "none",
            }}
          >
            VerifyFlow
          </Link>
          <nav aria-label="Primary navigation" className="vf-topbar-nav">
            {pathname === "/login" ? (
              <Link href="/">Back to home</Link>
            ) : (
              <>
                <Link href="/dashboard">Overview</Link>
                <Link href="/transfers/new">New Transfer</Link>
                <Link href="/login">Passkey Access</Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="vf-public-main">{children}</main>
    </>
  );
}
