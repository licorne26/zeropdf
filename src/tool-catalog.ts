import {
  ArrowLeftRight, ClipboardList, Crop, Droplets, FileImage, FileOutput, FileText, GripVertical, Hash, Image,
  Lock, Merge, Minimize2, PenLine, RotateCw, Scissors, Trash2, Unlock, type LucideIcon,
} from 'lucide-react';

export interface ToolEntry {
  path: string;
  /** Translation key below `home.tools`; the description has the suffix `Desc`. */
  key: string;
  icon: LucideIcon;
}

/** Every tool once, by the category (below `home.categories`) it is listed in. */
export const TOOL_CATALOG: { category: string; tools: ToolEntry[] }[] = [
  {
    category: 'organize',
    tools: [
      { path: '/merge-pdf', key: 'merge', icon: Merge },
      { path: '/split-pdf', key: 'split', icon: Scissors },
      { path: '/remove-pages', key: 'removePages', icon: Trash2 },
      { path: '/organize-pdf', key: 'organize', icon: GripVertical },
      { path: '/rotate-pdf', key: 'rotate', icon: RotateCw },
      { path: '/extract-pages', key: 'extractPages', icon: FileOutput },
      { path: '/alternate-mix', key: 'alternateMix', icon: ArrowLeftRight },
    ],
  },
  {
    category: 'optimize',
    tools: [{ path: '/compress-pdf', key: 'compress', icon: Minimize2 }],
  },
  {
    category: 'convert',
    tools: [
      { path: '/jpg-to-pdf', key: 'jpgToPdf', icon: Image },
      { path: '/pdf-to-jpg', key: 'pdfToJpg', icon: FileImage },
      { path: '/pdf-to-text', key: 'pdfToText', icon: FileText },
    ],
  },
  {
    category: 'editSecurity',
    tools: [
      { path: '/add-pdf-page-number', key: 'addPageNumbers', icon: Hash },
      { path: '/pdf-add-watermark', key: 'addWatermark', icon: Droplets },
      { path: '/crop-pdf', key: 'cropPdf', icon: Crop },
    ],
  },
  {
    category: 'security',
    tools: [
      { path: '/fill-pdf-form', key: 'fillPdfForm', icon: ClipboardList },
      { path: '/sign-pdf', key: 'fillAndSign', icon: PenLine },
      { path: '/protect-pdf', key: 'protectPdf', icon: Lock },
      { path: '/unlock-pdf', key: 'unlockPdf', icon: Unlock },
    ],
  },
];

export const ALL_TOOLS = TOOL_CATALOG.flatMap(({ tools }) => tools);
