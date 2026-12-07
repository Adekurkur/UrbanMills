"use client";

import { BarChart3, ChevronLeft, Menu, Moon, PanelLeftOpen, Sun, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore, useState } from "react";
import { navigation } from "@/lib/navigation";
import { setTheme, subscribePreferences, syncTheme } from "@/lib/preferences";
import { Button } from "./ui/primitives";

function subscribe(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const dark = useSyncExternalStore(subscribe, () => document.documentElement.dataset.theme === "dark", () => false);
  const current = navigation.find(({ path }) => path === pathname)?.name ?? "Marketing Hub";

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", syncTheme);
    const unsubscribe = subscribePreferences(syncTheme);
    return () => {
      media.removeEventListener("change", syncTheme);
      unsubscribe();
    };
  }, []);

  function toggleTheme() {
    setTheme(dark ? "light" : "dark");
  }

  return (
    <div className={`workspace ${collapsed ? "workspace-collapsed" : ""}`}>
      {mobile && <button className="mobile-overlay" aria-label="Close navigation" onClick={() => setMobile(false)} />}
      <aside id="navigation" className={`sidebar ${mobile ? "sidebar-open" : ""}`}>
        <div className="brand">
          <Link href="/" onClick={() => setMobile(false)} aria-label="Urban Mills home" className="brand-link">
            <Image src="/urban-mills-flat.png" alt="Urban Mills" width={232} height={287} className="urban-logo" unoptimized />
            <span className="brand-caption sidebar-text">
              <span className="brand-mark"><BarChart3 size={20} aria-hidden="true" /></span>
              <span className="brand-title">Marketing<span>Hub</span><small>Management workspace</small></span>
            </span>
          </Link>
          <Button variant="ghost" className="mobile-close" aria-label="Close navigation" onClick={() => setMobile(false)}><X size={18} /></Button>
        </div>
        <nav aria-label="Main navigation">
          <p className="nav-label sidebar-text">WORKSPACE</p>
          {navigation.map(({ path, name, icon: Icon }) => (
            <Link key={path} href={path} onClick={() => setMobile(false)} className={`nav-link ${pathname === path ? "nav-active" : ""}`} aria-label={name} aria-current={pathname === path ? "page" : undefined} title={collapsed ? name : undefined}>
              <Icon size={18} strokeWidth={1.85} /><span className="sidebar-text">{name}</span>
            </Link>
          ))}
        </nav>
        <div className="sidebar-footer">
          <Button variant="ghost" className="collapse-button" aria-expanded={!collapsed} aria-controls="navigation" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} onClick={() => setCollapsed(!collapsed)}>
            {collapsed ? <PanelLeftOpen size={18} /> : <ChevronLeft size={18} />}<span className="sidebar-text">Collapse sidebar</span>
          </Button>
          <div className="workspace-profile">
            <span className="profile-mark">MH</span>
            <span className="sidebar-text"><strong>Marketing Team</strong><small>Executive workspace</small></span>
          </div>
        </div>
      </aside>
      <div className="app-body">
        <header className="topbar">
          <Button variant="ghost" className="mobile-toggle" aria-label="Open navigation" aria-expanded={mobile} aria-controls="navigation" onClick={() => setMobile(true)}><Menu size={20} /></Button>
          <div className="breadcrumb"><span>Workspace</span><span aria-hidden="true">/</span><strong>{current}</strong></div>
          <Button variant="outline" className="theme-button" onClick={toggleTheme} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} title={dark ? "Switch to light mode" : "Switch to dark mode"}>{dark ? <Sun size={17} /> : <Moon size={17} />}</Button>
        </header>
        <main id="main-content">{children}</main>
      </div>
    </div>
  );
}
