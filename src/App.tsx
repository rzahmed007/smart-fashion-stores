import { useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { AppRouter } from '@/routes/AppRouter';
import { useCatalogStore } from '@/store/useCatalogStore';
import { useCartStore } from '@/store/useCartStore';
import { useCustomerStore } from '@/store/useCustomerStore';

export default function App() {
  const fetchCatalog = useCatalogStore((s) => s.fetchCatalog);
  const syncCart = useCartStore((s) => s.syncCart);
  const bootstrapSession = useCustomerStore((s) => s.bootstrapSession);

  useEffect(() => {
    void fetchCatalog();
    void syncCart();
    void bootstrapSession();
  }, [fetchCatalog, syncCart, bootstrapSession]);

  return (
    <MotionConfig reducedMotion="user">
      <AppRouter />
    </MotionConfig>
  );
}
