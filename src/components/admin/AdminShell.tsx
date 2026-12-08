"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  Banknote,
  ExternalLink,
  FileText,
  FolderOpen,
  Handshake,
  Images,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  ReceiptText,
  ScrollText,
  ShieldCheck,
  Tags,
  UserRound,
  UserPen,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { signOutAdmin } from "@/app/admin/_actions/auth";
import { clsx } from "@/lib/clsx";
import { allows, allowsApps, INVOICES, type Grant } from "@/lib/team/permissions";
import { ToastProvider } from "./overlay";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
  /** Whether this person's role can open the tab. The page checks again; this only hides the link. */
  shows: (grant: Grant) => boolean;
};

const tab = (key: string) => (grant: Grant) => allows(grant, key);

/**
 * One admin, five areas: your apps, the blog, the affiliate program, merchant
 * email and the team share this sidebar rather than each having a shell of
 * its own. Each person sees only the tabs their role opens.
 */
const NAV: { label?: string; items: NavItem[] }[] = [
  { items: [{ href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true, shows: tab("overview") }] },
  {
    label: "Apps",
    items: [
      { href: "/admin/apps", label: "Your apps", icon: LayoutGrid, shows: allowsApps },
      { href: "/admin/invoices", label: "Invoices", icon: ReceiptText, shows: tab(INVOICES) },
    ],
  },
  {
    label: "Blog",
    items: [
      { href: "/admin/blog", label: "Posts", icon: FileText, shows: tab("blog.posts") },
      { href: "/admin/blog/categories", label: "Categories", icon: FolderOpen, shows: tab("blog.categories") },
      { href: "/admin/blog/tags", label: "Tags", icon: Tags, shows: tab("blog.tags") },
      { href: "/admin/blog/media", label: "Media", icon: Images, shows: tab("blog.media") },
      { href: "/admin/blog/settings", label: "Authors", icon: UserPen, shows: tab("blog.authors") },
    ],
  },
  {
    label: "Affiliates",
    items: [
      { href: "/admin/affiliates", label: "Overview", icon: Handshake, exact: true, shows: tab("affiliates.overview") },
      { href: "/admin/affiliates/partners", label: "Partners", icon: Users, shows: tab("affiliates.partners") },
      { href: "/admin/affiliates/payouts", label: "Payouts", icon: Banknote, shows: tab("affiliates.payouts") },
      { href: "/admin/affiliates/events", label: "Ingest log", icon: ScrollText, shows: tab("affiliates.events") },
    ],
  },
  {
    label: "Merchants",
    items: [
      { href: "/admin/email", label: "Email", icon: Mail, shows: tab("email") },
      { href: "/admin/announcements", label: "Announcements", icon: Megaphone, shows: tab("announcements") },
    ],
  },
  {
    label: "Settings",
    items: [
      { href: "/admin/team", label: "Team", icon: ShieldCheck, shows: tab("team") },
      { href: "/admin/account", label: "My account", icon: UserRound, shows: () => true },
    ],
  },
];

/**
 * The one entry to highlight: the longest href the path sits under.
 *
 * "Posts" is `/admin/blog`, and every other blog entry lives beneath it, so a
 * plain prefix test would light Posts up on the Tags page as well. Longest
 * match wins instead — `/admin/blog/tags` beats `/admin/blog` there — while an
 * editor at `/admin/blog/12/edit` still falls back to Posts, which is where it
 * belongs.
 */
function activeHref(pathname: string): string | null {
  let best: string | null = null;
  for (const { href, exact } of NAV.flatMap((group) => group.items)) {
    const matches = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
    if (matches && (!best || href.length > best.length)) best = href;
  }
  return best;
}

function initials(name: string, email: string): string {
  const source = name.trim() || email;
  const parts = source.split(/[\s@._-]+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "A";
}

function LogoutButton({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <form action={signOutAdmin}>
      <button
        type="submit"
        className={clsx(
          "inline-flex items-center gap-2 rounded-lg text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-brand",
          className,
        )}
      >
        <LogOut aria-hidden className="size-4" />
        <span className={compact ? "sr-only sm:not-sr-only" : undefined}>Log out</span>
      </button>
    </form>
  );
}

export default function AdminShell({
  admin,
  children,
}: {
  admin: { name: string; email: string; roleName: string; grant: Grant };
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  /* Close the drawer on navigation. */
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const current = activeHref(pathname);
  const nav = NAV.map((group) => ({ ...group, items: group.items.filter((item) => item.shows(admin.grant)) })).filter(
    (group) => group.items.length > 0,
  );

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center gap-2.5 border-b border-zinc-800 px-5">
        <span className="grid size-8 place-items-center rounded-lg bg-brand text-sm font-black text-white">G</span>
        <div className="leading-tight">
          <p className="text-sm font-extrabold text-white">Growmerce</p>
          <p className="text-[11px] font-semibold tracking-wide text-zinc-400 uppercase">Admin</p>
        </div>
      </div>

      <nav aria-label="Admin" className="flex-1 overflow-y-auto px-3 py-4">
        {nav.map((group, index) => (
          <div key={group.label ?? index} className={clsx(index > 0 && "mt-5")}>
            {group.label && (
              <p className="px-3 pb-1.5 text-[11px] font-bold tracking-wider text-zinc-500 uppercase">{group.label}</p>
            )}
            <div className="space-y-0.5">
              {group.items.map(({ href, label, icon: Icon }) => {
                const active = href === current;
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={clsx(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition-colors",
                      active ? "bg-white/10 text-white" : "text-zinc-400 hover:bg-white/5 hover:text-white",
                    )}
                  >
                    <Icon aria-hidden className={clsx("size-[18px]", active && "text-brand")} />
                    {label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="space-y-1 border-t border-zinc-800 p-3">
        <a
          href="/blog"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold text-zinc-400 hover:bg-white/5 hover:text-white"
        >
          <ExternalLink aria-hidden className="size-[18px]" />
          View blog
        </a>
        <LogoutButton className="w-full px-3 py-2 text-zinc-400 hover:bg-white/5 hover:text-white [&>svg]:size-[18px] gap-3" />
      </div>
    </div>
  );

  return (
    <ToastProvider>
      <div className="min-h-dvh bg-zinc-50 font-sans text-zinc-900">
        {/* Desktop sidebar */}
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-zinc-950 lg:block">{sidebar}</aside>

        {/* Mobile drawer */}
        <div className={clsx("fixed inset-0 z-40 lg:hidden", open ? "visible" : "invisible")} aria-hidden={!open}>
          <div
            className={clsx("absolute inset-0 bg-zinc-950/50 transition-opacity", open ? "opacity-100" : "opacity-0")}
            onClick={() => setOpen(false)}
          />
          <aside
            className={clsx(
              "absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-zinc-950 shadow-2xl transition-transform duration-200",
              open ? "translate-x-0" : "-translate-x-full",
            )}
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute top-4 right-3 rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
              aria-label="Close menu"
            >
              <X className="size-5" />
            </button>
            {sidebar}
          </aside>
        </div>

        <div className="lg:pl-64">
          <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-zinc-200 bg-white/90 px-4 backdrop-blur sm:px-6">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="-ml-1 rounded-lg p-2 text-zinc-600 hover:bg-zinc-100 lg:hidden"
              aria-label="Open menu"
              aria-expanded={open}
            >
              <Menu className="size-5" />
            </button>
            <div className="flex-1" />
            <div className="flex min-w-0 items-center gap-3">
              <Link href="/admin/account" className="flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-brand">
                <div className="hidden min-w-0 text-right sm:block">
                  <p className="truncate text-sm font-bold text-zinc-900">{admin.name || "Admin"}</p>
                  <p className="truncate text-xs text-zinc-500">
                    {admin.roleName} · {admin.email}
                  </p>
                </div>
                <span
                  aria-hidden
                  className="grid size-9 shrink-0 place-items-center rounded-full bg-brand/10 text-xs font-extrabold text-brand"
                >
                  {initials(admin.name, admin.email)}
                </span>
              </Link>
              <LogoutButton
                compact
                className="h-9 border border-zinc-200 bg-white px-3 text-zinc-700 shadow-xs hover:bg-zinc-50"
              />
            </div>
          </header>

          <main className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
        </div>
      </div>
    </ToastProvider>
  );
}
