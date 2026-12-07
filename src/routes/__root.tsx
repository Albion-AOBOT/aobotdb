import { HeadContent, Link, Scripts, createRootRoute } from '@tanstack/react-router'
import { QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'
import type { ReactNode } from 'react'

import { t } from '../shared/i18n'
import { createQueryClient } from '../shared/query-client'
import { battleSearch, goldSearch, itemCatalogSearch, killSearch } from '../shared/search'
import { buttonStyles } from '../shared/ui/Button'
import { ErrorState } from '../shared/ui/ErrorState'
import { Icon } from '../shared/ui/Icon'
import { ThemeToggle } from '../shared/ui/ThemeToggle'
import appCss from '../styles/app.css?url'

const themeBoot = `(function(){try{var m=localStorage.getItem('aobotdb-theme')||'system';var d=m==='dark'||(m==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d){document.documentElement.classList.add('dark');}document.documentElement.style.colorScheme=d?'dark':'light';}catch(e){}})();`

const navLinkClass =
  'rounded-md border-2 border-transparent px-3 text-sm font-bold transition-[background-color,border-color,box-shadow,transform] duration-150 hover:border-ink hover:bg-surface-2 data-[status=active]:border-ink data-[status=active]:bg-highlight data-[status=active]:text-on-accent data-[status=active]:shadow-brutal-xs'

function NavLinks({ className }: { className?: string }) {
  return (
    <nav className={className}>
      <Link
        activeOptions={{ exact: true, includeSearch: false }}
        className={navLinkClass}
        to="/"
      >
        {t('nav.home')}
      </Link>
      <Link
        activeOptions={{ includeSearch: false }}
        className={navLinkClass}
        search={battleSearch}
        to="/battles"
      >
        {t('nav.battles')}
      </Link>
      <Link
        activeOptions={{ includeSearch: false }}
        className={navLinkClass}
        search={killSearch}
        to="/kills"
      >
        {t('nav.kills')}
      </Link>
      <Link
        activeOptions={{ exact: true, includeSearch: false }}
        className={navLinkClass}
        search={itemCatalogSearch}
        to="/market"
      >
        {t('nav.market')}
      </Link>
      <Link
        activeOptions={{ exact: true, includeSearch: false }}
        className={navLinkClass}
        search={goldSearch}
        to="/market/gold"
      >
        {t('nav.gold')}
      </Link>
      <Link
        activeOptions={{ includeSearch: false }}
        className={navLinkClass}
        to="/status"
      >
        {t('nav.status')}
      </Link>
    </nav>
  )
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: t('home.titleMeta') },
      { name: 'description', content: t('home.descriptionMeta') },
      { name: 'theme-color', content: '#FFD84A' },
    ],
    links: [{ rel: 'stylesheet', href: appCss }],
  }),
  shellComponent: RootDocument,
  errorComponent: ({ error }) => (
    <main className="mx-auto w-full max-w-3xl p-5">
      <ErrorState error={error} />
    </main>
  ),
})

function RootDocument({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => createQueryClient())

  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script dangerouslySetInnerHTML={{ __html: themeBoot }} />
      </head>
      <body className="min-h-screen bg-bg text-ink">
        <QueryClientProvider client={queryClient}>
          <header className="sticky top-0 z-40 border-b-2 border-ink bg-bg/95 backdrop-blur dark:border-ink/20">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-5 py-3 sm:px-7 sm:py-4">
              <Link
                activeOptions={{ exact: true, includeSearch: false }}
                className="flex items-center gap-2"
                to="/"
              >
                <span
                  aria-hidden="true"
                  className="grid size-9 place-items-center rounded-md border-2 border-ink bg-accent text-sm font-black text-on-accent shadow-brutal-xs -rotate-3"
                >
                  AO
                </span>
                <span className="font-display text-xl font-black tracking-tight">
                  {t('common.app')}
                </span>
              </Link>
              <NavLinks className="hidden items-center gap-1 md:flex [&_a]:py-1.5" />
              <div className="ml-auto flex items-center gap-2">
                <Link
                  aria-label={t('nav.search')}
                  className="inline-flex size-11 items-center justify-center rounded-md border-2 border-ink bg-surface text-ink shadow-brutal-xs transition hover:-translate-y-0.5 sm:size-9"
                  search={{ q: '' }}
                  to="/search"
                >
                  <Icon name="search" />
                </Link>
                <ThemeToggle />
                <details className="relative md:hidden">
                  <summary className="inline-flex h-11 cursor-pointer list-none items-center gap-2 rounded-md border-2 border-ink bg-surface px-3 text-sm font-bold shadow-brutal-xs sm:h-9 [&::-webkit-details-marker]:hidden">
                    <Icon name="menu" size={16} />
                    {t('common.menu')}
                  </summary>
                  <div className="absolute right-0 z-50 mt-2 flex w-44 flex-col gap-1 rounded-xl border-2 border-ink bg-surface p-2 font-bold shadow-brutal">
                    <NavLinks className="flex flex-col gap-1 [&_a]:py-2.5" />
                    <Link className={`${navLinkClass} py-2.5`} search={{ q: '' }} to="/search">
                      {t('nav.search')}
                    </Link>
                  </div>
                </details>
              </div>
            </div>
          </header>

          <main className="mx-auto w-full max-w-7xl px-5 py-6 sm:px-7 sm:py-10">{children}</main>

          <footer className="border-t-2 border-ink">
            <div className="bg-alliance text-on-accent">
              <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-8 sm:px-7">
                <div className="max-w-xl space-y-1">
                  <p className="text-[11px] font-black uppercase tracking-[0.22em] text-on-accent">
                    {t('footer.eyebrow')}
                  </p>
                  <p className="font-display text-xl font-black leading-tight sm:text-2xl">
                    {t('footer.source')}
                  </p>
                </div>
                <Link className={buttonStyles('secondary', 'md')} to="/status">
                  {t('footer.status')}
                  <Icon name="arrow-right" size={16} />
                </Link>
              </div>
            </div>
            <div className="border-t-2 border-ink bg-surface">
              <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-5 py-4 text-xs text-muted-fg sm:px-7">
                <span className="font-bold text-ink">{t('common.app')}</span>
                <span>{t('footer.tagline')}</span>
              </div>
            </div>
          </footer>
          <Scripts />
        </QueryClientProvider>
      </body>
    </html>
  )
}
