import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, X } from 'lucide-react';
import { useSeoHead } from '../hooks/useSeoHead';
import LanguageSwitcher from '../i18n/LanguageSwitcher';
import { cn } from '../lib/utils';
import { findRoute } from '../seo/routes.ts';
import { SOURCE_URL } from '../site';
import { ALL_TOOLS, TOOL_CATALOG, type ToolEntry } from '../tool-catalog';
import ModeToggle from './mode-toggle';
import ToolGuide from './ToolGuide';
import { Button, buttonVariants } from './ui/button';

/** Tools that get their own link in the header instead of a place in a menu. */
const PINNED = ['merge', 'split', 'compress'];
const CONVERTERS = TOOL_CATALOG.find(({ category }) => category === 'convert')?.tools ?? [];
const OTHERS = ALL_TOOLS.filter((tool) => !PINNED.includes(tool.key) && !CONVERTERS.includes(tool));

const FOOTER_COLUMNS = [
  {
    heading: 'layout.footer.product',
    links: [
      { to: '/', label: 'layout.nav.home' },
      { to: '/features', label: 'layout.nav.features' },
      { to: '/tools', label: 'layout.nav.tools' },
      { to: '/faq', label: 'layout.nav.faq' },
    ],
  },
  {
    heading: 'layout.footer.company',
    links: [
      { to: '/about', label: 'layout.footer.about' },
      { to: '/contact', label: 'layout.footer.contact' },
      { to: SOURCE_URL, label: 'layout.footer.sourceCode' },
    ],
  },
  {
    heading: 'layout.footer.legal',
    links: [
      { to: '/security', label: 'layout.footer.security' },
      { to: '/privacy', label: 'layout.footer.privacy' },
      { to: '/terms', label: 'layout.footer.terms' },
    ],
  },
];

const navLinkClass = cn(buttonVariants({ variant: 'ghost' }), 'font-bold uppercase tracking-wide');

function Brand({ className }: { className?: string }) {
  return (
    <Link to="/" className="text-2xl font-black tracking-tight" aria-label="ZeroPDF">
      Zero<span className={cn('inline-block -rotate-1 px-1.5', className)}>PDF</span>
    </Link>
  );
}

function ToolMenu({ label, tools }: { label: string; tools: ToolEntry[] }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: Event) => {
      if (event.target instanceof Node && !menu.current?.contains(event.target)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  return (
    <div ref={menu} className="relative">
      <Button
        variant="ghost"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="font-bold tracking-wide uppercase"
      >
        {label} <ChevronDown className={cn('transition-transform', open && 'rotate-180')} aria-hidden />
      </Button>
      {open && (
        <ul className="absolute top-full left-0 z-50 mt-1 min-w-56 overflow-hidden rounded-xl border border-border bg-popover shadow-lg">
          {tools.map(({ path, key, icon: Icon }) => (
            <li key={path}>
              <Link
                to={path}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 px-4 py-2 text-sm font-medium hover:bg-muted"
              >
                <Icon className="size-4" aria-hidden /> {t(`home.tools.${key}`)}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Header() {
  const { t } = useTranslation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const MobileIcon = mobileOpen ? X : Menu;

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background px-4 md:px-8 xl:px-16">
      <div className="flex items-center gap-3 py-3">
        <Brand className="bg-foreground text-background" />
        <nav className="hidden items-center gap-1 lg:flex">
          {ALL_TOOLS.filter(({ key }) => PINNED.includes(key)).map(({ path, key }) => (
            <Link key={path} to={path} className={navLinkClass}>{t(`home.tools.${key}`)}</Link>
          ))}
          <ToolMenu label={t('layout.nav.convert')} tools={CONVERTERS} />
          <ToolMenu label={t('layout.nav.allTools')} tools={OTHERS} />
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <ModeToggle />
          <LanguageSwitcher />
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label={t('layout.mobileMenu')}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            <MobileIcon />
          </Button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="max-h-[calc(100svh-4rem)] overflow-y-auto pb-4 lg:hidden">
          {ALL_TOOLS.map(({ path, key, icon: Icon }) => (
            <Link
              key={path}
              to={path}
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3 rounded-lg px-2 py-2.5 font-bold hover:bg-muted"
            >
              <Icon className="size-4" aria-hidden /> {t(`home.tools.${key}`)}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}

function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="mt-auto bg-black px-4 text-sm text-gray-400 md:px-8 xl:px-16">
      <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="text-white">
          <Brand className="bg-gray-600" />
          <p className="mt-3 text-gray-400">{t('layout.footer.tagline')}</p>
        </div>
        {FOOTER_COLUMNS.map(({ heading, links }) => (
          <nav key={heading} aria-label={t(heading)}>
            <h2 className="mb-4 font-black tracking-widest uppercase">{t(heading)}</h2>
            <ul className="flex flex-col gap-2">
              {links.map(({ to, label }) => (
                <li key={to}>
                  {to.startsWith('/')
                    ? <Link to={to} className="hover:text-white">{t(label)}</Link>
                    : <a href={to} rel="noopener" className="hover:text-white">{t(label)}</a>}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <p className="border-t border-white/10 py-4 text-center text-xs">{t('layout.footer.copyright')}</p>
    </footer>
  );
}

export default function Layout() {
  const { t, i18n } = useTranslation();
  const { pathname } = useLocation();
  useSeoHead();

  const route = findRoute(pathname);
  const isTool = route?.kind === 'tool';
  return (
    <>
      <Header />
      <main className="w-full flex-1 px-4 md:px-8 xl:px-16">
        <Outlet />
        {/* The guides are only written in English so far. */}
        {route && isTool && i18n.language === 'en' && <ToolGuide route={route} />}
      </main>
      {isTool ? (
        <p className="pb-6 text-center text-xs text-muted-foreground">
          <a href={SOURCE_URL} rel="noopener" className="underline">{t('layout.footer.sourceCode')}</a>
          {' · AGPL-3.0'}
        </p>
      ) : <Footer />}
    </>
  );
}
