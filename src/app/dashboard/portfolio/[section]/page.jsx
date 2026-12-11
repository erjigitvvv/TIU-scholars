'use client';

import { useParams } from 'next/navigation';
import PortfolioSectionEditor from '@/components/dashboard/PortfolioSectionEditor';

const ALLOWED_SECTIONS = new Set(['bio', 'career', 'cv', 'research', 'teaching', 'activities']);

export default function PortfolioSectionPage() {
  const params = useParams();
  const raw = String(params?.section || 'bio');
  const section = ALLOWED_SECTIONS.has(raw) ? raw : 'bio';

  return <PortfolioSectionEditor section={section} />;
}
