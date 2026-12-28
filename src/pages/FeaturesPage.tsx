import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronRight } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ToolDoc {
  nameKey: string;
  route: string;
  descKey: string;
  howToKey: string;
  tipKeys?: string[];
}

const organizeTools: ToolDoc[] = [
  {
    nameKey: 'features.merge.name',
    route: '/merge-pdf',
    descKey: 'features.merge.description',
    howToKey: 'features.merge.howTo',
    tipKeys: ['features.merge.tip1', 'features.merge.tip2'],
  },
  {
    nameKey: 'features.split.name',
    route: '/split-pdf',
    descKey: 'features.split.description',
    howToKey: 'features.split.howTo',
    tipKeys: ['features.split.tip1', 'features.split.tip2'],
  },
  {
    nameKey: 'features.removePages.name',
    route: '/remove-pages',
    descKey: 'features.removePages.description',
    howToKey: 'features.removePages.howTo',
    tipKeys: ['features.removePages.tip1', 'features.removePages.tip2'],
  },
  {
    nameKey: 'features.organize.name',
    route: '/organize-pdf',
    descKey: 'features.organize.description',
    howToKey: 'features.organize.howTo',
    tipKeys: ['features.organize.tip1', 'features.organize.tip2'],
  },
  {
    nameKey: 'features.rotate.name',
    route: '/rotate-pdf',
    descKey: 'features.rotate.description',
    howToKey: 'features.rotate.howTo',
    tipKeys: ['features.rotate.tip1', 'features.rotate.tip2'],
  },
];

const optimizeTools: ToolDoc[] = [
  {
    nameKey: 'features.compress.name',
    route: '/compress-pdf',
    descKey: 'features.compress.description',
    howToKey: 'features.compress.howTo',
    tipKeys: ['features.compress.tip1', 'features.compress.tip2', 'features.compress.tip3'],
  },
];

const convertTools: ToolDoc[] = [
  {
    nameKey: 'features.jpgToPdf.name',
    route: '/jpg-to-pdf',
    descKey: 'features.jpgToPdf.description',
    howToKey: 'features.jpgToPdf.howTo',
    tipKeys: ['features.jpgToPdf.tip1', 'features.jpgToPdf.tip2'],
  },
  {
    nameKey: 'features.pdfToJpg.name',
    route: '/pdf-to-jpg',
    descKey: 'features.pdfToJpg.description',
    howToKey: 'features.pdfToJpg.howTo',
    tipKeys: ['features.pdfToJpg.tip1', 'features.pdfToJpg.tip2'],
  },
];

const editTools: ToolDoc[] = [
  {
    nameKey: 'features.addPageNumbers.name',
    route: '/add-pdf-page-number',
    descKey: 'features.addPageNumbers.description',
    howToKey: 'features.addPageNumbers.howTo',
    tipKeys: ['features.addPageNumbers.tip1', 'features.addPageNumbers.tip2'],
  },
  {
    nameKey: 'features.addWatermark.name',
    route: '/pdf-add-watermark',
    descKey: 'features.addWatermark.description',
    howToKey: 'features.addWatermark.howTo',
    tipKeys: ['features.addWatermark.tip1', 'features.addWatermark.tip2'],
  },
];

const sections: { categoryKey: string; tools: ToolDoc[] }[] = [
  { categoryKey: 'features.categories.organize', tools: organizeTools },
  { categoryKey: 'features.categories.optimize', tools: optimizeTools },
  { categoryKey: 'features.categories.convert', tools: convertTools },
  { categoryKey: 'features.categories.editAnnotate', tools: editTools },
];

export default function FeaturesPage() {
  const { t } = useTranslation();

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-5xl font-black mb-4">{t('features.title')}</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">{t('features.subtitle')}</p>
      </div>

      {sections.map(({ categoryKey, tools }) => (
        <section key={categoryKey} className="mb-16">
          <h2 className="text-3xl font-black mb-8 tracking-tight">{t(categoryKey)}</h2>
          <div className="space-y-8">
            {tools.map((tool) => (
              <Card key={tool.route} className="border-2 border-border p-8 rounded-2xl">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <h3 className="text-2xl font-black">{t(tool.nameKey)}</h3>
                  <Link
                    to={tool.route}
                    className={cn(buttonVariants({ variant: 'default', size: 'sm' }), 'shrink-0 gap-1 font-bold')}
                  >
                    {t('features.openTool')} <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>

                <p className="text-muted-foreground mb-6 leading-relaxed">{t(tool.descKey)}</p>

                <div className="bg-muted/50 rounded-xl p-6 border-2 border-border">
                  <h4 className="font-black text-sm uppercase tracking-wide text-muted-foreground mb-2">{t('features.howItWorks')}</h4>
                  <p className="text-foreground leading-relaxed">{t(tool.howToKey)}</p>
                </div>

                {tool.tipKeys && tool.tipKeys.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {tool.tipKeys.map((tipKey, i) => (
                      <div key={i} className="flex gap-2 text-sm text-muted-foreground">
                        <span className="text-foreground font-bold shrink-0">{t('features.tipLabel', { number: i + 1 })}</span>
                        {t(tipKey)}
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            ))}
          </div>
        </section>
      ))}

      <Card className="border-2 border-border rounded-2xl p-8">
        <h2 className="text-2xl font-black mb-6">{t('features.general.heading')}</h2>
        <div className="space-y-6">
          <div>
            <h3 className="font-black text-lg mb-2">{t('features.general.uploading')}</h3>
            <p className="text-muted-foreground leading-relaxed">{t('features.general.uploadingDesc')}</p>
          </div>
          <div>
            <h3 className="font-black text-lg mb-2">{t('features.general.speed')}</h3>
            <p className="text-muted-foreground leading-relaxed">{t('features.general.speedDesc')}</p>
          </div>
          <div>
            <h3 className="font-black text-lg mb-2">{t('features.general.downloading')}</h3>
            <p className="text-muted-foreground leading-relaxed">{t('features.general.downloadingDesc')}</p>
          </div>
          <div>
            <h3 className="font-black text-lg mb-2">{t('features.general.fileSize')}</h3>
            <p className="text-muted-foreground leading-relaxed">{t('features.general.fileSizeDesc')}</p>
          </div>
          <div>
            <h3 className="font-black text-lg mb-2">{t('features.general.browsers')}</h3>
            <p className="text-muted-foreground leading-relaxed">{t('features.general.browsersDesc')}</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
