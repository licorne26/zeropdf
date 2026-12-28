/**
 * Single source of truth for per-route SEO copy.
 *
 * Consumed by:
 * - `useSeoHead` (client-side title/meta/canonical/JSON-LD on navigation)
 * - `ToolGuide` and `ComparePage` (visible on-page copy)
 * - `scripts/prerender.ts` (static HTML per route, sitemap.xml)
 *
 * This file must stay importable from plain Node (type stripping only):
 * no path aliases, no JSX, no browser globals.
 */

export const SITE_URL = 'https://www.zeropdf.org';
export const SITE_NAME = 'ZeroPDF';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/android-chrome-512x512.png`;

export interface SeoFaq {
  question: string;
  answer: string;
}

export interface SeoRoute {
  /** Route path without trailing slash; "/" for the home page. */
  path: string;
  kind: 'home' | 'tool' | 'page' | 'compare';
  /** <title>; keep under ~60 characters. */
  title: string;
  /** Meta description; keep under ~160 characters. */
  description: string;
  /** Visible heading in the prerendered HTML. */
  h1: string;
  /** One-paragraph answer-first summary. */
  intro: string;
  /** Short name used in link lists and structured data. */
  name: string;
  steps?: string[];
  faqs?: SeoFaq[];
  /** Excluded from sitemap and marked noindex when false. */
  indexable?: boolean;
}

const LOCAL =
  'The file is processed inside your browser with WebAssembly. It is not uploaded to any server.';

function tool(
  path: string,
  name: string,
  title: string,
  description: string,
  h1: string,
  intro: string,
  steps: string[],
  faqs: SeoFaq[],
): SeoRoute {
  return { path, kind: 'tool', name, title, description, h1, intro, steps, faqs };
}

export const TOOL_ROUTES: SeoRoute[] = [
  tool(
    '/compress-pdf',
    'Compress PDF',
    'Compress PDF Without Uploading — Free, In-Browser | ZeroPDF',
    'Reduce PDF file size in your browser. No upload, no account, no watermark. Lossless, recommended and extreme modes. Files never leave your device.',
    'Compress PDF without uploading',
    'ZeroPDF compresses PDF files on your own device. Pick lossless, recommended or extreme compression and download the smaller file. Nothing is uploaded.',
    [
      'Drop a PDF onto the page (up to 100 MB).',
      'Choose a mode: Less (lossless), Recommended, or Extreme compression.',
      'Wait for the result and download the compressed PDF.',
    ],
    [
      {
        question: 'Is my PDF uploaded when I compress it?',
        answer: `No. ${LOCAL}`,
      },
      {
        question: 'Which compression mode should I use?',
        answer:
          'Recommended balances size and quality for most documents. Less compression is lossless: it runs four engines (MuPDF, pdf-lib, Ghostscript, QPDF) and keeps the smallest result. Extreme re-encodes pages as images for the smallest file, at lower quality.',
      },
      {
        question: 'Is there a file size limit?',
        answer: 'Each file can be up to 100 MB. There is no daily limit and no account is needed.',
      },
    ],
  ),
  tool(
    '/merge-pdf',
    'Merge PDF',
    'Merge PDF Files Without Uploading — Free & Private | ZeroPDF',
    'Combine multiple PDFs into one in your browser. Drag to reorder, no upload, no sign-up, no watermark. Your files stay on your device.',
    'Merge PDF files without uploading',
    'ZeroPDF combines several PDF files into one document on your own device. Add the files, drag them into order and download the merged PDF.',
    [
      'Drop two or more PDF files onto the page.',
      'Drag the files into the order you want.',
      'Click Merge and download the combined PDF.',
    ],
    [
      { question: 'Are my PDFs uploaded to merge them?', answer: `No. ${LOCAL}` },
      {
        question: 'How many files can I merge?',
        answer: 'There is no fixed limit on the number of files. Each file can be up to 100 MB, and very large jobs depend on the memory of your device.',
      },
      {
        question: 'Does the merged PDF get a watermark?',
        answer: 'No. ZeroPDF never adds a watermark to your documents.',
      },
    ],
  ),
  tool(
    '/split-pdf',
    'Split PDF',
    'Split PDF Without Uploading — Free, In-Browser | ZeroPDF',
    'Split a PDF by page range or into single pages, right in your browser. No upload, no account. Download separate files or one ZIP.',
    'Split a PDF without uploading',
    'ZeroPDF splits a PDF on your own device. Extract page ranges such as 1-3, 5, 7-10, or turn every page into its own PDF and download them as a ZIP.',
    [
      'Drop a PDF onto the page.',
      'Enter page ranges (for example 1-3, 5, 7-10) or choose to split every page.',
      'Download the new PDFs, or all of them as one ZIP file.',
    ],
    [
      { question: 'Is the PDF uploaded when I split it?', answer: `No. ${LOCAL}` },
      {
        question: 'Can I keep the selected pages in one file?',
        answer: 'Yes. Tick the option to merge the extracted pages and you get a single PDF instead of separate files.',
      },
      {
        question: 'Is there a page limit?',
        answer: 'No page limit. The file can be up to 100 MB.',
      },
    ],
  ),
  tool(
    '/remove-pages',
    'Remove Pages',
    'Delete Pages From a PDF Without Uploading | ZeroPDF',
    'Remove pages from a PDF in your browser. Click the pages to delete, download the new file. No upload, no sign-up, free.',
    'Delete pages from a PDF without uploading',
    'ZeroPDF removes pages from a PDF on your own device. Click the page thumbnails you want to delete and download the new PDF.',
    [
      'Drop a PDF onto the page.',
      'Click the thumbnails of the pages you want to remove.',
      'Click Remove and download the new PDF.',
    ],
    [
      { question: 'Is my PDF uploaded?', answer: `No. ${LOCAL}` },
      {
        question: 'Is the original file changed?',
        answer: 'No. ZeroPDF creates a new PDF without the selected pages. The original file on your device is untouched.',
      },
    ],
  ),
  tool(
    '/rotate-pdf',
    'Rotate PDF',
    'Rotate PDF Pages Without Uploading — Free | ZeroPDF',
    'Rotate single pages or a whole PDF in your browser and save it permanently. No upload, no account, free.',
    'Rotate PDF pages without uploading',
    'ZeroPDF rotates PDF pages on your own device. Click pages to turn them by 90° and download a PDF with the rotation saved.',
    [
      'Drop a PDF onto the page.',
      'Click a page to rotate it by 90°, or rotate all pages at once.',
      'Download the rotated PDF.',
    ],
    [
      { question: 'Is my PDF uploaded?', answer: `No. ${LOCAL}` },
      {
        question: 'Is the rotation permanent?',
        answer: 'Yes. The rotation is saved in the downloaded PDF, so it opens the same way in every viewer.',
      },
    ],
  ),
  tool(
    '/organize-pdf',
    'Organize PDF',
    'Reorder PDF Pages Without Uploading — Free | ZeroPDF',
    'Drag and drop to reorder, rotate or delete PDF pages in your browser. No upload, no sign-up. Files stay on your device.',
    'Reorder PDF pages without uploading',
    'ZeroPDF rearranges PDF pages on your own device. Drag page thumbnails into a new order, rotate or remove pages and download the result.',
    [
      'Drop a PDF onto the page.',
      'Drag pages into the order you want; click ✕ to remove a page.',
      'Download the reorganized PDF.',
    ],
    [
      { question: 'Is my PDF uploaded?', answer: `No. ${LOCAL}` },
      {
        question: 'Can I undo a deleted page?',
        answer: 'Yes. Deleted pages are listed below the grid until you export, and you can click one to restore it.',
      },
    ],
  ),
  tool(
    '/extract-pages',
    'Extract Pages',
    'Extract Pages From a PDF Without Uploading | ZeroPDF',
    'Pull specific pages or ranges out of a PDF into a new file, in your browser. No upload, no account, free.',
    'Extract pages from a PDF without uploading',
    'ZeroPDF copies the pages you choose into a new PDF on your own device. Type page numbers or ranges and download the extracted pages.',
    [
      'Drop a PDF onto the page.',
      'Type the pages or ranges to extract, for example 2, 4-6.',
      'Download the new PDF with only those pages.',
    ],
    [
      { question: 'Is my PDF uploaded?', answer: `No. ${LOCAL}` },
      {
        question: 'What is the difference between Extract and Split?',
        answer: 'Extract Pages builds one new PDF from the pages you list. Split PDF can also turn every page into its own file.',
      },
    ],
  ),
  tool(
    '/alternate-mix',
    'Alternate & Mix',
    'Interleave Two PDFs (Alternate Mix) Without Uploading | ZeroPDF',
    'Interleave pages from two PDFs, such as front and back scans, into one document. Runs in your browser, no upload.',
    'Interleave two PDFs without uploading',
    'ZeroPDF takes pages from two PDFs in turn and writes them into one document. It is useful for combining separate front-side and back-side scans. Everything runs on your device.',
    [
      'Drop the first PDF (for example, odd pages).',
      'Drop the second PDF (for example, even pages).',
      'Click Alternate & Mix and download the combined PDF.',
    ],
    [
      { question: 'Are my PDFs uploaded?', answer: `No. ${LOCAL}` },
      {
        question: 'When would I use this instead of Merge?',
        answer: 'Merge puts one file after another. Alternate & Mix takes page 1 of file A, page 1 of file B, page 2 of file A, and so on, which is what you need for single-sided scans of a double-sided document.',
      },
    ],
  ),
  tool(
    '/jpg-to-pdf',
    'JPG to PDF',
    'JPG to PDF Without Uploading — Free Image to PDF | ZeroPDF',
    'Convert JPG and PNG images into one PDF in your browser. No upload, no watermark, no sign-up. Photos stay on your device.',
    'Convert JPG to PDF without uploading',
    'ZeroPDF turns JPG, JPEG and PNG images into a single PDF on your own device. Add the images and download the PDF.',
    [
      'Drop JPG or PNG images onto the page.',
      'Check the list of images you added.',
      'Click Convert and download the PDF.',
    ],
    [
      { question: 'Are my photos uploaded?', answer: 'No. The images are converted inside your browser and are not uploaded to any server.' },
      {
        question: 'Which image formats are supported?',
        answer: 'JPG, JPEG and PNG.',
      },
    ],
  ),
  tool(
    '/pdf-to-jpg',
    'PDF to JPG',
    'PDF to JPG Without Uploading — Free, In-Browser | ZeroPDF',
    'Save each PDF page as a JPEG image in your browser. Download single images or a ZIP. No upload, no account.',
    'Convert PDF to JPG without uploading',
    'ZeroPDF renders each page of a PDF as a JPEG image on your own device. Download pages one by one or all together as a ZIP.',
    [
      'Drop a PDF onto the page.',
      'Wait while each page is rendered as a JPEG.',
      'Download individual images or all of them as a ZIP.',
    ],
    [
      { question: 'Is my PDF uploaded?', answer: `No. ${LOCAL}` },
      {
        question: 'Do I get one image per page?',
        answer: 'Yes. Every page becomes its own JPEG file.',
      },
    ],
  ),
  tool(
    '/pdf-to-text',
    'PDF to Text',
    'PDF to Text Without Uploading — Extract Text Free | ZeroPDF',
    'Extract the text of a PDF to a .txt file in your browser. No upload, no account. Works offline once loaded.',
    'Extract text from a PDF without uploading',
    'ZeroPDF reads the text layer of a PDF on your own device and saves it as a .txt file.',
    [
      'Drop a PDF onto the page.',
      'Click Extract Text.',
      'Download the .txt file.',
    ],
    [
      { question: 'Is my PDF uploaded?', answer: `No. ${LOCAL}` },
      {
        question: 'Does it work on scanned PDFs?',
        answer: 'Not yet. The tool reads text that is already stored in the PDF. Scanned pages are images and need OCR, which ZeroPDF does not offer today.',
      },
    ],
  ),
  tool(
    '/add-pdf-page-number',
    'Add Page Numbers',
    'Add Page Numbers to a PDF Without Uploading | ZeroPDF',
    'Number the pages of a PDF in your browser. Choose position and format, download the result. No upload, free.',
    'Add page numbers to a PDF without uploading',
    'ZeroPDF writes page numbers onto a PDF on your own device. Choose where the number goes and how it is formatted, then download the numbered PDF.',
    [
      'Drop a PDF onto the page.',
      'Choose the position and number format.',
      'Click Add and download the numbered PDF.',
    ],
    [{ question: 'Is my PDF uploaded?', answer: `No. ${LOCAL}` }],
  ),
  tool(
    '/pdf-add-watermark',
    'Add Watermark',
    'Add a Watermark to a PDF Without Uploading | ZeroPDF',
    'Stamp text such as DRAFT or CONFIDENTIAL over every page of a PDF in your browser. Set size, color, opacity and rotation. No upload.',
    'Add a watermark to a PDF without uploading',
    'ZeroPDF stamps a watermark over every page of a PDF on your own device. Type your text, set position, size, color, opacity and rotation, check the preview and download.',
    [
      'Drop a PDF onto the page.',
      'Type the watermark text, then adjust position, size, color, opacity and rotation.',
      'Apply the watermark and download the PDF.',
    ],
    [
      { question: 'Is my PDF uploaded?', answer: `No. ${LOCAL}` },
      {
        question: 'Does ZeroPDF add its own watermark?',
        answer: 'No. The only watermark in the file is the one you add.',
      },
    ],
  ),
  tool(
    '/crop-pdf',
    'Crop PDF',
    'Crop PDF Pages Without Uploading — Trim Margins | ZeroPDF',
    'Trim the margins of PDF pages in your browser. Draw the area to keep, for one page or for all of them. No upload.',
    'Crop a PDF without uploading',
    'ZeroPDF trims the margins of PDF pages on your own device. Draw a rectangle around the area to keep and download the cropped PDF.',
    [
      'Drop a PDF onto the page.',
      'Drag on the page to select the area to keep, for one page or for all pages.',
      'Click Crop PDF and download the result.',
    ],
    [
      { question: 'Is my PDF uploaded?', answer: `No. ${LOCAL}` },
      {
        question: 'Does cropping delete the hidden content?',
        answer: 'No. Cropping changes the visible area of each page (the crop box). Content outside it is hidden, not erased, so do not use cropping to remove confidential information.',
      },
    ],
  ),
  tool(
    '/fill-pdf-form',
    'Fill PDF Form',
    'Fill PDF Forms Without Uploading — Free, Private | ZeroPDF',
    'Fill interactive PDF form fields in your browser and optionally flatten them. No upload, no account. Your data stays on your device.',
    'Fill a PDF form without uploading',
    'ZeroPDF detects the interactive fields (AcroForm) in a PDF and lets you fill them on your own device. You can flatten the form so the answers become permanent.',
    [
      'Drop a PDF that contains form fields.',
      'Type your answers into the detected fields.',
      'Optionally flatten the form, then download the filled PDF.',
    ],
    [
      { question: 'Is the form data uploaded?', answer: 'No. The PDF and everything you type are processed inside your browser and are not sent to any server.' },
      {
        question: 'Why are no fields detected in my PDF?',
        answer: 'The tool works with interactive form fields. A scanned or flat form has no fields to fill.',
      },
    ],
  ),
  tool(
    '/sign-pdf',
    'Sign PDF',
    'Sign a PDF Without Uploading — Draw Your Signature | ZeroPDF',
    'Draw your signature and place it on a PDF in your browser. No upload, no account, free. The document stays on your device.',
    'Sign a PDF without uploading',
    'ZeroPDF lets you draw a signature and place it on a PDF page on your own device, then download the signed document.',
    [
      'Drop a PDF onto the page.',
      'Draw your signature, then click the page where it should go.',
      'Apply the signature and download the PDF.',
    ],
    [
      { question: 'Is my document uploaded?', answer: `No. ${LOCAL}` },
      {
        question: 'Is this a certificate-based digital signature?',
        answer: 'No. The tool places an image of your handwritten signature on the page. It does not add a cryptographic, certificate-based signature.',
      },
    ],
  ),
  tool(
    '/protect-pdf',
    'Protect PDF',
    'Password Protect a PDF Without Uploading — AES-256 | ZeroPDF',
    'Encrypt a PDF with a password using AES-256, in your browser. The file and the password never leave your device. Free, no account.',
    'Password protect a PDF without uploading',
    'ZeroPDF encrypts a PDF with AES-256 on your own device. Set an open password and an owner password and download the protected file. Neither the file nor the passwords are sent anywhere.',
    [
      'Drop a PDF onto the page.',
      'Enter an open password and an owner password.',
      'Click Protect and download the encrypted PDF.',
    ],
    [
      { question: 'Are my file and password uploaded?', answer: 'No. Encryption runs inside your browser. The PDF and the passwords are not sent to any server.' },
      {
        question: 'What encryption is used?',
        answer: 'AES-256.',
      },
      {
        question: 'Can ZeroPDF recover a forgotten password?',
        answer: 'No. ZeroPDF never sees or stores your password, so it cannot be recovered. Keep it somewhere safe.',
      },
    ],
  ),
  tool(
    '/unlock-pdf',
    'Unlock PDF',
    'Unlock a PDF Without Uploading — Remove Password | ZeroPDF',
    'Remove the password from a PDF you can open, in your browser. The file and password never leave your device. Free.',
    'Remove a PDF password without uploading',
    'ZeroPDF removes password protection from a PDF on your own device. Enter the password you already know and download an unprotected copy.',
    [
      'Drop the protected PDF onto the page.',
      'Enter the open password or the owner password.',
      'Click Unlock and download the PDF without a password.',
    ],
    [
      { question: 'Are my file and password uploaded?', answer: 'No. Decryption runs inside your browser. The PDF and the password are not sent to any server.' },
      {
        question: 'Can it unlock a PDF if I do not know the password?',
        answer: 'No. ZeroPDF does not crack passwords. You need the open password, or the owner password to remove editing restrictions.',
      },
    ],
  ),
];

function page(path: string, name: string, title: string, description: string, intro: string): SeoRoute {
  return { path, kind: 'page', name, title, description, h1: name, intro };
}

export const HOME_ROUTE: SeoRoute = {
  path: '/',
  kind: 'home',
  name: 'ZeroPDF',
  title: 'ZeroPDF — Free PDF Tools That Never Upload Your Files',
  description:
    'Compress, merge, split, convert, sign and protect PDFs entirely in your browser. No uploads, no account, no tracking. Your files never leave your device.',
  h1: 'Free PDF tools that never upload your files',
  intro:
    'ZeroPDF is a free set of PDF tools that run entirely in your browser using WebAssembly. Files are processed on your device and are never uploaded to a server. There is no account, no watermark and no tracking.',
  faqs: [
    {
      question: 'Does ZeroPDF upload my files?',
      answer: 'No. Every tool runs inside your browser. Your files are never sent to a server and are cleared from memory when you close the tab.',
    },
    {
      question: 'Is ZeroPDF free?',
      answer: 'Yes. All tools are free, with no account, no daily limit and no watermark.',
    },
    {
      question: 'Does ZeroPDF work offline?',
      answer: 'Yes. Once the page has loaded, the tools keep working without an internet connection.',
    },
  ],
};

export const PAGE_ROUTES: SeoRoute[] = [
  page('/tools', 'All PDF Tools', 'All PDF Tools — Free, In-Browser, No Upload | ZeroPDF', 'Every ZeroPDF tool in one place: compress, merge, split, convert, sign, protect and more. All run in your browser without uploading files.', 'The full list of ZeroPDF tools. Each one runs in your browser and never uploads your files.'),
  page('/features', 'Features', 'Features — What ZeroPDF Can Do | ZeroPDF', 'What each ZeroPDF tool does and how local, in-browser PDF processing works.', 'An overview of what each ZeroPDF tool does.'),
  page('/security', 'Security', 'Security — How ZeroPDF Keeps Files on Your Device | ZeroPDF', 'How ZeroPDF processes PDFs locally with WebAssembly: no uploads, no servers, no analytics. Compare with cloud-based PDF tools.', 'ZeroPDF has no backend. PDF processing happens in your browser with WebAssembly, so files cannot be accessed by ZeroPDF or anyone else.'),
  page('/faq', 'FAQ', 'FAQ — Privacy, Limits and Offline Use | ZeroPDF', 'Answers about ZeroPDF: whether files are uploaded, file size limits, offline use, supported browsers and file types.', 'Common questions about how ZeroPDF works.'),
  page('/about', 'About', 'About ZeroPDF', 'Why ZeroPDF exists: PDF tools that respect privacy by processing every file on your own device.', 'ZeroPDF is an independent project that offers PDF tools without uploads.'),
  page('/contact', 'Contact', 'Contact | ZeroPDF', 'How to reach the person behind ZeroPDF.', 'Get in touch with ZeroPDF.'),
  page('/privacy', 'Privacy Policy', 'Privacy Policy | ZeroPDF', 'ZeroPDF does not upload files, does not use analytics and does not track you. Read the full privacy policy.', 'ZeroPDF does not collect your files or track your activity.'),
  page('/terms', 'Terms of Service', 'Terms of Service | ZeroPDF', 'The terms that apply when you use ZeroPDF.', 'Terms of Service for ZeroPDF.'),
  page('/sitemap', 'Sitemap', 'Sitemap | ZeroPDF', 'Links to every page and tool on ZeroPDF.', 'All pages on ZeroPDF.'),
];

export interface CompareRow {
  label: string;
  zeropdf: string;
  competitor: string;
}

export interface CompareSource {
  label: string;
  url: string;
}

export interface CompareRoute extends SeoRoute {
  competitor: string;
  /** ISO date on which the competitor facts were checked. */
  checkedOn: string;
  rows: CompareRow[];
  chooseZeropdf: string[];
  chooseCompetitor: string[];
  sources: CompareSource[];
}

const ZEROPDF_TOOL_COUNT = `${TOOL_ROUTES.length} tools`;

export const COMPARE_ROUTES: CompareRoute[] = [
  {
    path: '/compare/zeropdf-vs-ilovepdf',
    kind: 'compare',
    name: 'ZeroPDF vs iLovePDF',
    competitor: 'iLovePDF',
    checkedOn: '2026-11-24',
    title: 'ZeroPDF vs iLovePDF — Privacy, Features and Price Compared',
    description:
      'An honest comparison of ZeroPDF and iLovePDF: where files are processed, which tools each offers, limits and price. Sources and check date included.',
    h1: 'ZeroPDF vs iLovePDF',
    intro:
      'The main difference is where your file goes. ZeroPDF processes every file in your browser and uploads nothing. iLovePDF’s web tools upload files to its servers and delete them within two hours. iLovePDF offers more tools, including Office conversion and OCR, which ZeroPDF does not have.',
    rows: [
      { label: 'Where files are processed (web)', zeropdf: 'In your browser, on your device', competitor: 'Uploaded to iLovePDF servers (EEA by default); deleted within 2 hours' },
      { label: 'Number of tools', zeropdf: ZEROPDF_TOOL_COUNT, competitor: 'About 32' },
      { label: 'Office ↔ PDF (Word, Excel, PowerPoint)', zeropdf: 'No', competitor: 'Yes' },
      { label: 'OCR for scanned PDFs', zeropdf: 'No', competitor: 'Yes (advanced OCR is a Premium feature)' },
      { label: 'E-signature requests to other people', zeropdf: 'No (draw and place your own signature only)', competitor: 'Yes (Premium)' },
      { label: 'AI summarize / translate', zeropdf: 'No', competitor: 'Yes' },
      { label: 'Free limits', zeropdf: '100 MB per file; no task or batch limits', competitor: 'Per-task limits, e.g. merge 100 MB, compress 200 MB and 2 files per task' },
      { label: 'Price', zeropdf: 'Free', competitor: 'Free tier; Premium US$7/month or US$48/year' },
      { label: 'Works offline', zeropdf: 'Yes, after the page has loaded', competitor: 'Web: no. Desktop app: yes (included with Premium)' },
      { label: 'Desktop and mobile apps', zeropdf: 'No (web only)', competitor: 'Yes (Windows, macOS, iOS, Android)' },
      { label: 'Security certification', zeropdf: 'None; there is no server that handles files', competitor: 'ISO/IEC 27001:2022; TLS 1.2+ in transit, AES-256 at rest' },
    ],
    chooseZeropdf: [
      'The document is confidential and you do not want it on any third-party server.',
      'You need a common task: compress, merge, split, reorder, convert images, sign, protect or unlock.',
      'You want no account, no limits per day and no subscription.',
    ],
    chooseCompetitor: [
      'You need to convert between PDF and Word, Excel or PowerPoint.',
      'You need OCR, AI summaries or translation.',
      'You need to collect signatures from other people, or want mobile and desktop apps.',
    ],
    sources: [
      { label: 'iLovePDF security page', url: 'https://www.ilovepdf.com/help/security' },
      { label: 'iLovePDF pricing', url: 'https://www.ilovepdf.com/pricing' },
      { label: 'iLovePDF home page (tool list)', url: 'https://www.ilovepdf.com/' },
      { label: 'iLovePDF desktop', url: 'https://www.ilovepdf.com/desktop' },
    ],
  },
  {
    path: '/compare/zeropdf-vs-smallpdf',
    kind: 'compare',
    name: 'ZeroPDF vs Smallpdf',
    competitor: 'Smallpdf',
    checkedOn: '2026-11-24',
    title: 'ZeroPDF vs Smallpdf — Privacy, Features and Price Compared',
    description:
      'An honest comparison of ZeroPDF and Smallpdf: local in-browser processing versus a cloud service with more tools. Sources and check date included.',
    h1: 'ZeroPDF vs Smallpdf',
    intro:
      'ZeroPDF processes every file in your browser and uploads nothing. Smallpdf is a cloud service with a much larger toolset, including Office conversion, OCR and AI features, and a paid Pro plan. ZeroPDF is free and covers the common page, image and security tasks.',
    rows: [
      { label: 'Where files are processed (web)', zeropdf: 'In your browser, on your device', competitor: 'Cloud service; see Smallpdf’s privacy notice for upload and retention details' },
      { label: 'Number of tools', zeropdf: ZEROPDF_TOOL_COUNT, competitor: 'About 48' },
      { label: 'Office ↔ PDF (Word, Excel, PowerPoint)', zeropdf: 'No', competitor: 'Yes' },
      { label: 'OCR for scanned PDFs', zeropdf: 'No', competitor: 'Yes' },
      { label: 'AI chat / summarize / translate', zeropdf: 'No', competitor: 'Yes' },
      { label: 'Signing', zeropdf: 'Draw and place your own signature', competitor: 'Electronic signature tool' },
      { label: 'Free limits', zeropdf: '100 MB per file; no task limits', competitor: 'Free plan has limited access to tools and downloads (exact numbers not published on the pages we could read)' },
      { label: 'Price', zeropdf: 'Free', competitor: 'Free plan; Pro about US$12–15/month according to Capterra and TrustRadius listings' },
      { label: 'Works offline', zeropdf: 'Yes, after the page has loaded', competitor: 'Web: no. A Windows app is offered' },
      { label: 'Mobile app', zeropdf: 'No (web only)', competitor: 'Yes' },
    ],
    chooseZeropdf: [
      'The document is confidential and you do not want it on any third-party server.',
      'You need a common task and do not want an account or a subscription.',
      'You want something that keeps working offline in the browser.',
    ],
    chooseCompetitor: [
      'You need to convert between PDF and Word, Excel or PowerPoint.',
      'You need OCR or AI features such as chat, summaries and translation.',
      'You want mobile and desktop apps and team features.',
    ],
    sources: [
      { label: 'Smallpdf tool list', url: 'https://smallpdf.com/pdf-tools' },
      { label: 'Smallpdf pricing', url: 'https://smallpdf.com/pricing' },
      { label: 'Smallpdf free vs Pro (blog)', url: 'https://smallpdf.com/blog/smallpdf-free-vs-pro-plan-comparison' },
      { label: 'Capterra: Smallpdf pricing', url: 'https://www.capterra.com/p/172606/Smallpdf/pricing/' },
      { label: 'TrustRadius: Smallpdf pricing', url: 'https://www.trustradius.com/products/smallpdf/pricing' },
    ],
  },
];

export const NOT_FOUND_ROUTE: SeoRoute = {
  path: '/404',
  kind: 'page',
  name: 'Page not found',
  title: 'Page Not Found | ZeroPDF',
  description: 'This page does not exist. Go to the ZeroPDF home page to find a PDF tool.',
  h1: 'Page not found',
  intro: 'This page does not exist.',
  indexable: false,
};

export const ALL_ROUTES: SeoRoute[] = [HOME_ROUTE, ...TOOL_ROUTES, ...PAGE_ROUTES, ...COMPARE_ROUTES];

export function normalizePath(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, '');
  return trimmed === '' ? '/' : trimmed;
}

export function findRoute(pathname: string): SeoRoute | undefined {
  const path = normalizePath(pathname);
  return ALL_ROUTES.find((route) => route.path === path);
}

export function canonicalUrl(path: string): string {
  return path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`;
}
