import { useTranslation } from 'react-i18next';
import PageHeading from '../components/PageHeading';
import ToolDirectory from '../components/ToolDirectory';

export default function ToolsPage() {
  const { t } = useTranslation();
  return (
    <div className="py-12">
      <PageHeading title={t('tools.title')} subtitle={t('tools.subtitle')} />
      <ToolDirectory />
    </div>
  );
}
