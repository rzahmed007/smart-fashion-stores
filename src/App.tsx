import { useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { AppRouter } from '@/routes/AppRouter';
import { useCatalogStore } from '@/store/useCatalogStore';
import { useCartStore } from '@/store/useCartStore';

export default function App() {
  const fetchCatalog = useCatalogStore((s) => s.fetchCatalog);
  const syncCart = useCartStore((s) => s.syncCart);

  useEffect(() => {
    void fetchCatalog();
    void syncCart();
  }, [fetchCatalog, syncCart]);

  return (
    <MotionConfig reducedMotion="user">
      <AppRouter />
    </MotionConfig>
  );
}
