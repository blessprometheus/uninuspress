"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";

interface NavItem {
  href: string;
  label: string;
  desc: string;
  icon: ReactNode;
  roles: string[];
}

const ICON = "h-5 w-5 shrink-0";
const svgProps = {
  className: ICON,
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  viewBox: "0 0 24 24",
};

const NAV: NavItem[] = [
  {
    href: "/dashboard",
    label: "Pengajuan",
    desc: "Naskah & status",
    roles: ["USER", "ADMIN", "PELAKSANA"],
    icon: (
      <svg {...svgProps}>
        <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
        <path d="M14 3v5h5M9 13h6M9 17h6" />
      </svg>
    ),
  },
  {
    href: "/dashboard/katalog",
    label: "Katalog Buku",
    desc: "Kelola buku terbit",
    roles: ["ADMIN"],
    icon: (
      <svg {...svgProps}>
        <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" />
        <path d="M4 19V5M9 7h6" />
      </svg>
    ),
  },
  {
    href: "/dashboard/konten",
    label: "Konten Situs",
    desc: "Beranda, Tentang, Paket, Kontak",
    roles: ["ADMIN"],
    icon: (
      <svg {...svgProps}>
        <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
      </svg>
    ),
  },
  {
    href: "/dashboard/pengguna",
    label: "Pengguna",
    desc: "Akun penulis, pelaksana, admin",
    roles: ["ADMIN"],
    icon: (
      <svg {...svgProps}>
        <circle cx="9" cy="8" r="3.5" />
        <path d="M2.5 20a6.5 6.5 0 0 1 13 0M17 11a3 3 0 1 0 0-6M21.5 20a5 5 0 0 0-4-4.9" />
      </svg>
    ),
  },
  {
    href: "/dashboard/log",
    label: "Log Aktivitas",
    desc: "Riwayat aksi admin",
    roles: ["ADMIN"],
    icon: (
      <svg {...svgProps}>
        <path d="M12 8v4l3 2M3 12a9 9 0 1 0 3-6.7M3 4v5h5" />
      </svg>
    ),
  },
];

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-uninus-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-uninus-darker";

function roleLabel(roles: string[]): string {
  if (roles.includes("ADMIN")) return "Admin";
  if (roles.includes("PELAKSANA")) return "Pelaksana";
  return "Penulis";
}

export default function DashboardShell({ children }: { children: ReactNode }) {
  const { user, ready, logout, hasRole } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (ready && !user) router.replace("/masuk");
  }, [ready, user, router]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  if (!ready || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-gray-500" role="status">
        Memeriksa sesi...
      </div>
    );
  }

  const roles = user.roles as string[];
  const isStaff = hasRole("ADMIN") || hasRole("PELAKSANA");
  const items = NAV.filter((n) => n.roles.some((r) => roles.includes(r)));
  const pageTitle = NAV.find((n) => (n.href === "/dashboard" ? pathname === n.href : pathname.startsWith(n.href)))?.label ?? "Dashboard";

  async function handleLogout() {
    await logout();
    router.replace("/masuk");
  }

  const sidebar = (
    <div className="flex h-full flex-col bg-uninus-darker text-white">
      <div className="flex items-center gap-3 px-5 py-5">
        <Image src="/logo-uninus.jpg" alt="Logo UNINUS" width={40} height={40} className="h-10 w-10 rounded-lg bg-white object-contain p-1" />
        <div className="leading-tight">
          <p className="text-sm font-extrabold">
            UNINUS<span className="text-uninus-yellow"> Press</span>
          </p>
          <p className="text-[11px] font-medium text-white/60">{roleLabel(roles)}</p>
        </div>
      </div>

      <nav aria-label="Menu dashboard" className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
        <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-white/40">Menu utama</p>
        {items.map((item) => {
          const active = item.href === "/dashboard" ? pathname === item.href : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3 py-2 transition-colors ${FOCUS} ${
                active ? "bg-white text-uninus-darker shadow-sm" : "text-white/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              {item.icon}
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{item.label}</span>
                <span className={`block truncate text-[11px] ${active ? "text-uninus-darker/60" : "text-white/50"}`}>{item.desc}</span>
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-white/10 px-3 py-3">
        {!isStaff && (
          <Link
            href="/"
            className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-sm font-semibold text-white/80 hover:bg-white/10 hover:text-white ${FOCUS}`}
          >
            <svg {...svgProps}>
              <path d="m3 11 9-8 9 8M5 10v10h14V10" />
            </svg>
            Situs UNINUS Press
          </Link>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-white/80 hover:bg-red-500/20 hover:text-white ${FOCUS}`}
        >
          <svg {...svgProps}>
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
          </svg>
          Keluar
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-uninus-soft/40">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 lg:block">{sidebar}</aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" aria-label="Tutup menu" className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="relative h-full w-72 max-w-[85%]">{sidebar}</div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-ink/10 bg-white/90 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Buka menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-ink hover:bg-uninus-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-uninus lg:hidden"
            >
              <svg {...svgProps}>
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <h1 className="font-display text-xl font-semibold text-ink">{pageTitle}</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden text-right leading-tight sm:block">
              <p className="text-sm font-semibold text-ink">{user.name}</p>
              <p className="text-xs text-gray-500">{roleLabel(roles)}</p>
            </div>
            <span
              aria-hidden
              className="flex h-10 w-10 items-center justify-center rounded-full bg-uninus text-sm font-bold text-white"
            >
              {user.name.trim().charAt(0).toUpperCase()}
            </span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
          {pathname === "/dashboard" && <GreetingBanner name={user.name} role={roleLabel(roles)} />}
          {children}
        </main>
      </div>
    </div>
  );
}

function greeting(): string {
  const h = new Date().getHours();
  if (h < 11) return "Selamat pagi";
  if (h < 15) return "Selamat siang";
  if (h < 18) return "Selamat sore";
  return "Selamat malam";
}

function GreetingBanner({ name, role }: { name: string; role: string }) {
  const [text, setText] = useState("Selamat datang");
  useEffect(() => setText(greeting()), []);
  return (
    <section className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-uninus-dark to-uninus-darker p-6 text-white shadow-sm sm:p-8">
      <div aria-hidden className="absolute -right-10 -top-16 h-52 w-52 rounded-full bg-white/10" />
      <div aria-hidden className="absolute -bottom-20 right-24 h-40 w-40 rounded-full bg-uninus-yellow/20" />
      <p className="relative text-sm font-semibold text-white/70">{role}</p>
      <h2 className="relative mt-1 font-display text-2xl font-semibold sm:text-3xl">
        {text}, {name}!
      </h2>
      <p className="relative mt-2 max-w-xl text-sm text-white/80">
        Kelola pengajuan naskah dan pantau statusnya langsung dari sini.
      </p>
    </section>
  );
}
