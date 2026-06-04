import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from './store';
import { BootExperience } from './components/boot/BootExperience';
import { StatusBar } from './components/layout/StatusBar';
import { FloatingDock } from './components/layout/FloatingDock';
import { Dashboard } from './components/dashboard/Dashboard';
import { ContactScreen } from './components/dashboard/ContactScreen';
import { SearchExperience } from './components/search/SearchExperience';
import { AdminPanel } from './components/admin/AdminPanel';
import { AuthModal } from './components/admin/AuthModal';
import { Toaster } from './components/ui/Toaster';
import { OfflineBanner } from './components/dashboard/OfflineBanner';
import { initTelegram } from './lib/telegram';

const App = () => {
  const setOnline = useApp((s) => s.setOnline);
  const activeTab = useApp((s) => s.activeTab);
  const loadOrders = useApp((s) => s.loadOrders);
  const loadPromotions = useApp((s) => s.loadPromotions);
  const bootComplete = useApp((s) => s.bootComplete);

  useEffect(() => {
    initTelegram();
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    setOnline(navigator.onLine);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, [setOnline]);

  useEffect(() => {
    if (bootComplete) {
      loadOrders();
      loadPromotions();
    }
  }, [bootComplete, loadOrders, loadPromotions]);

  return (
    <>
      <BootExperience />
      <div className="relative h-full w-full overflow-hidden flex flex-col">
        <StatusBar />
        <main className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            {activeTab === 'home' ? (
              <motion.div
                key="home"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <Dashboard />
              </motion.div>
            ) : (
              <motion.div
                key="contact"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <ContactScreen />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
        <FloatingDock />
      </div>

      <SearchExperience />
      <AdminPanel />
      <AuthModal />
      <Toaster />
      <OfflineBanner />
    </>
  );
};

export default App;
