import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Layout from './components/Layout';
import { ThemeProvider } from './components/theme-provider';
import { Spinner } from './components/tool/controls';

// Each page is its own chunk, so visitors only download the engines their tool needs.
const Home = lazy(() => import('./pages/HomePage'));
const Tools = lazy(() => import('./pages/ToolsPage'));
const Features = lazy(() => import('./pages/FeaturesPage'));
const Security = lazy(() => import('./pages/SecurityPage'));
const Faq = lazy(() => import('./pages/FaqPage'));
const About = lazy(() => import('./pages/AboutPage'));
const Contact = lazy(() => import('./pages/ContactPage'));
const Privacy = lazy(() => import('./pages/PrivacyPolicyPage'));
const Terms = lazy(() => import('./pages/TermsPage'));
const Sitemap = lazy(() => import('./pages/SitemapPage'));
const Compare = lazy(() => import('./pages/ComparePage'));
const NotFound = lazy(() => import('./pages/NotFoundPage'));

const Merge = lazy(() => import('./pages/MergePage'));
const Split = lazy(() => import('./pages/SplitPage'));
const RemovePages = lazy(() => import('./pages/RemovePagesPage'));
const Organize = lazy(() => import('./pages/OrganizePdfPage'));
const Rotate = lazy(() => import('./pages/RotatePdfPage'));
const ExtractPages = lazy(() => import('./pages/ExtractPagesPage'));
const AlternateMix = lazy(() => import('./pages/AlternateMixPage'));
const Compress = lazy(() => import('./pages/CompressPage'));
const JpgToPdf = lazy(() => import('./pages/JpgToPdfPage'));
const PdfToJpg = lazy(() => import('./pages/PdfToJpgPage'));
const PdfToText = lazy(() => import('./pages/PdfToTextPage'));
const PageNumbers = lazy(() => import('./pages/AddPageNumbersPage'));
const Watermark = lazy(() => import('./pages/AddWatermarkPage'));
const Crop = lazy(() => import('./pages/CropPdfPage'));
const FillForm = lazy(() => import('./pages/FillPdfFormPage'));
const Sign = lazy(() => import('./pages/SignPdfPage'));
const Protect = lazy(() => import('./pages/ProtectPdfPage'));
const Unlock = lazy(() => import('./pages/UnlockPdfPage'));

/** Browsers keep the scroll position on client-side navigation; new pages should start at the top. */
function ScrollReset() {
  const { pathname } = useLocation();
  useEffect(() => window.scrollTo(0, 0), [pathname]);
  return null;
}

function PageFallback() {
  const { t } = useTranslation();
  return <div className="grid min-h-[60vh] place-items-center"><Spinner label={t('components.pageLoader.loading')} /></div>;
}

export default function App() {
  return (
    <ThemeProvider defaultTheme="system" storageKey="zeropdf-theme">
      <BrowserRouter>
        <ScrollReset />
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="tools" element={<Tools />} />
              <Route path="features" element={<Features />} />
              <Route path="security" element={<Security />} />
              <Route path="faq" element={<Faq />} />
              <Route path="about" element={<About />} />
              <Route path="contact" element={<Contact />} />
              <Route path="privacy" element={<Privacy />} />
              <Route path="terms" element={<Terms />} />
              <Route path="sitemap" element={<Sitemap />} />
              <Route path="compare/zeropdf-vs-ilovepdf" element={<Compare />} />
              <Route path="compare/zeropdf-vs-smallpdf" element={<Compare />} />

              <Route path="merge-pdf" element={<Merge />} />
              <Route path="split-pdf" element={<Split />} />
              <Route path="remove-pages" element={<RemovePages />} />
              <Route path="organize-pdf" element={<Organize />} />
              <Route path="rotate-pdf" element={<Rotate />} />
              <Route path="extract-pages" element={<ExtractPages />} />
              <Route path="alternate-mix" element={<AlternateMix />} />
              <Route path="compress-pdf" element={<Compress />} />
              <Route path="jpg-to-pdf" element={<JpgToPdf />} />
              <Route path="pdf-to-jpg" element={<PdfToJpg />} />
              <Route path="pdf-to-text" element={<PdfToText />} />
              <Route path="add-pdf-page-number" element={<PageNumbers />} />
              <Route path="pdf-add-watermark" element={<Watermark />} />
              <Route path="crop-pdf" element={<Crop />} />
              <Route path="fill-pdf-form" element={<FillForm />} />
              <Route path="sign-pdf" element={<Sign />} />
              <Route path="protect-pdf" element={<Protect />} />
              <Route path="unlock-pdf" element={<Unlock />} />

              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ThemeProvider>
  );
}
