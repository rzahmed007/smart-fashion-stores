import { useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { AppRouter } from '@/routes/AppRouter';
import { useCatalogStore } from '@/store/useCatalogStore';

export default function App() {
  const fetchCatalog = useCatalogStore((s) => s.fetchCatalog);

  useEffect(() => {
    void fetchCatalog();
  }, [fetchCatalog]);

  return (
    <MotionConfig reducedMotion="user">
      <AppRouter />
    </MotionConfig>
  );
}
