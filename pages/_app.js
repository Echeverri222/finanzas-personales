import '../styles/globals.css';
import localFont from 'next/font/local';
import { ThemeProvider } from 'next-themes';
import { SWRConfig } from 'swr';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import { UserProvider } from '../contexts/UserContext';
import Layout from '../components/Layout';
import Auth from '../components/Auth';
import RecurringProcessor from '../components/RecurringProcessor';
import ErrorBoundary from '../components/ErrorBoundary';
import { ConfirmProvider } from '../components/feedback/ConfirmProvider';
import { SWR_CONFIG } from '../lib/swr';

// Font files live in the repo (styles/fonts/, latin subset, variable weight,
// SIL OFL licenses alongside). next/font/google downloaded them on every
// build, and a malformed reply from Google Fonts failed a Vercel deploy;
// the build no longer needs the network for this.
//
// `variable` exposes it as --font-inter, which
// tailwind.config.js maps onto fontFamily.sans/display -- both halves are
// required, and styles/globals.css must not hardcode 'Inter' any more or it
// would keep asking for a web font that is no longer requested.
const inter = localFont({
  src: '../styles/fonts/inter-latin.woff2',
  weight: '100 900',
  variable: '--font-inter',
  display: 'swap',
});

// Money only, never body copy. Both reference designs reach for the same idea
// from opposite directions -- Stitch mandates `tabular-nums` on every numeric
// cell, Figma Make sets amounts in JetBrains Mono -- because a column of pesos
// that does not align vertically is genuinely harder to scan. A true monospace
// gets that plus a deliberate "this is a figure, not prose" signal.
//
// Amount.tsx uses weights 500-700, all served by this one variable file.
// No metric-adjusted fallback: the default one is Arial, and a proportional
// stand-in for a monospace face would shift columns more, not less.
const jetbrainsMono = localFont({
  src: '../styles/fonts/jetbrains-mono-latin.woff2',
  weight: '500 700',
  variable: '--font-mono',
  display: 'swap',
  adjustFontFallback: false,
});

function AppContent({ Component, pageProps }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Cargando...</div>
      </div>
    );
  }

  // Require authentication - no demo bypass
  if (!user) {
    return <Auth />;
  }

  return (
    <ErrorBoundary>
      <UserProvider>
        <ConfirmProvider>
          <RecurringProcessor />
          <Layout>
            <ErrorBoundary>
              <Component {...pageProps} />
            </ErrorBoundary>
          </Layout>
        </ConfirmProvider>
      </UserProvider>
    </ErrorBoundary>
  );
}

export default function MyApp({ Component, pageProps }) {
  return (
    <ErrorBoundary>
      {/* SWRConfig sits OUTSIDE both providers so any hook can reach the cache,
          and inside the outer ErrorBoundary so a throw during render is still
          caught. It holds no state of its own -- the cache is SWR's module-level
          default provider, which is also what lib/swr.js clears on sign-out. */}
      <SWRConfig value={SWR_CONFIG}>
        {/* ThemeProvider sits above AuthProvider on purpose: the "Cargando..."
            state and the whole Auth screen render before any user exists, and
            they need the theme too. attribute="class" matches
            darkMode: "class" in tailwind.config.js. disableTransitionOnChange
            stops every `transition-colors` in the app animating at once on
            toggle, which reads as a lag spike rather than a theme change. */}
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <div className={`${inter.variable} ${jetbrainsMono.variable} font-sans`}>
            <AuthProvider>
              <AppContent Component={Component} pageProps={pageProps} />
            </AuthProvider>
          </div>
        </ThemeProvider>
      </SWRConfig>
    </ErrorBoundary>
  );
}
