import { AnimatePresence, motion } from 'framer-motion';
import { ScanFace, X, Lock, Delete } from 'lucide-react';
import { useApp } from '../../store';
import { haptic } from '../../lib/telegram';
import { useEffect, useState } from 'react';

const PASSWORD = 'Sahobiddin12';

export const AuthModal = () => {
  const open = useApp((s) => s.authOpen);
  const openAuth = useApp((s) => s.openAuth);
  const setAuthPassed = useApp((s) => s.setAuthPassed);
  const openAdmin = useApp((s) => s.openAdmin);
  const setActiveTab = useApp((s) => s.setActiveTab);
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [scanning, setScanning] = useState(true);

  useEffect(() => {
    if (open) {
      setPin('');
      setError(false);
      setScanning(true);
      const t = setTimeout(() => setScanning(false), 1200);
      return () => clearTimeout(t);
    }
  }, [open]);

  useEffect(() => {
    if (pin.length === 0) return;
    if (pin === PASSWORD) {
      haptic('success');
      setAuthPassed(true);
      openAdmin(true);
      setActiveTab('admin');
      openAuth(false);
      return;
    }
    if (pin.length >= PASSWORD.length) {
      // wait until at least the password length is reached to check
      if (pin.length >= PASSWORD.length) {
        if (pin !== PASSWORD) {
          haptic('error');
          setError(true);
          setTimeout(() => {
            setPin('');
            setError(false);
          }, 600);
        }
      }
    }
  }, [pin, setAuthPassed, openAdmin, setActiveTab, openAuth]);

  // Keyboard shortcut: Esc to close, Enter to submit
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') openAuth(false);
      if (e.key === 'Backspace') {
        haptic('light');
        setPin((p) => p.slice(0, -1));
      }
      if (/^[a-zA-Z0-9]$/.test(e.key)) {
        haptic('selection');
        setPin((p) => (p + e.key).slice(0, 32));
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, openAuth]);

  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[180] flex items-center justify-center p-5"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="absolute inset-0"
          style={{
            background: 'rgba(2,2,4,0.7)',
            backdropFilter: 'blur(50px) saturate(150%)',
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        />
        <motion.div
          className="relative w-full max-w-sm glass-strong rounded-3xl p-6 overflow-hidden"
          style={{
            boxShadow:
              '0 0 0 1px rgba(255,255,255,0.08) inset, 0 30px 80px -20px rgba(0,0,0,0.9), 0 0 60px rgba(59,109,255,0.2)',
          }}
          initial={{ scale: 0.85, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.85, opacity: 0, y: 20 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* iridescent border */}
          <div
            className="absolute inset-0 rounded-3xl pointer-events-none"
            style={{
              background:
                'linear-gradient(135deg, #b48bff 0%, #7ee6ff 25%, #a7ffd6 50%, #ffd98a 75%, #ff8ad1 100%)',
              backgroundSize: '200% 200%',
              animation: 'beam-flow 5s linear infinite',
              mask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
              WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
              maskComposite: 'exclude',
              WebkitMaskComposite: 'xor',
              padding: 1,
              opacity: 0.5,
            }}
          />

          <button
            onClick={() => openAuth(false)}
            className="absolute top-3 right-3 w-9 h-9 rounded-full glass flex items-center justify-center z-10"
          >
            <X size={16} className="text-titanium-100" />
          </button>

          <div className="flex flex-col items-center pt-2">
            {/* Face ID icon with scan animation */}
            <div className="relative w-24 h-24 mb-5">
              <motion.div
                className="absolute inset-0 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle at 30% 30%, rgba(122,162,255,0.5) 0%, rgba(59,109,255,0.2) 50%, transparent 80%)',
                  filter: 'blur(8px)',
                }}
                animate={{ scale: [1, 1.1, 1], opacity: [0.5, 0.8, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <div
                className="absolute inset-0 rounded-full flex items-center justify-center"
                style={{
                  background:
                    'linear-gradient(135deg, rgba(59,109,255,0.2), rgba(180,139,255,0.1))',
                  border: '1px solid rgba(122,162,255,0.4)',
                  boxShadow: '0 0 30px rgba(59,109,255,0.4)',
                }}
              >
                <ScanFace size={42} className="text-royal-400" strokeWidth={1.5} />
              </div>
              {/* scanning line */}
              {scanning && (
                <motion.div
                  className="absolute left-2 right-2 h-0.5 rounded-full"
                  style={{
                    background:
                      'linear-gradient(90deg, transparent 0%, #7aa2ff 50%, transparent 100%)',
                    boxShadow: '0 0 12px #7aa2ff',
                  }}
                  initial={{ top: 8 }}
                  animate={{ top: [8, 88, 8] }}
                  transition={{ duration: 1.2, repeat: 1, ease: 'easeInOut' }}
                />
              )}
              {/* success ring */}
              {!scanning && !error && pin.length === 0 && (
                <motion.div
                  className="absolute inset-0 rounded-full"
                  style={{
                    border: '2px solid rgba(122,162,255,0.4)',
                  }}
                  animate={{ scale: [1, 1.15, 1], opacity: [0.6, 0, 0.6] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              )}
            </div>

            <h3 className="text-titanium-50 text-lg font-semibold">Face ID</h3>
            <p className="text-titanium-300 text-sm mt-1 text-center">
              {scanning ? 'Yuz aniqlanmoqda…' : 'Parolni kiriting'}
            </p>

            {/* PIN dots */}
            <div className="flex items-center gap-1.5 mt-5">
              {Array.from({ length: Math.max(PASSWORD.length, 6) }).map((_, i) => {
                const filled = i < pin.length;
                return (
                  <motion.div
                    key={i}
                    className="w-3 h-3 rounded-full"
                    animate={{
                      background: filled
                        ? error
                          ? '#ff5577'
                          : 'linear-gradient(135deg, #7aa2ff, #3b6dff)'
                        : 'rgba(255,255,255,0.12)',
                      boxShadow: filled
                        ? `0 0 10px ${error ? '#ff5577' : 'rgba(59,109,255,0.6)'}`
                        : 'none',
                      scale: error ? [1, 1.2, 1] : 1,
                    }}
                    transition={{ duration: 0.2 }}
                  />
                );
              })}
            </div>

            {/* Keypad */}
            <div className="grid grid-cols-3 gap-2 mt-6 w-full max-w-[280px]">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((k) => (
                <KeypadBtn
                  key={k}
                  onClick={() => {
                    haptic('selection');
                    setPin((p) => (p + k).slice(0, 32));
                  }}
                >
                  {k}
                </KeypadBtn>
              ))}
              <div />
              <KeypadBtn
                onClick={() => {
                  haptic('selection');
                  setPin((p) => (p + '0').slice(0, 32));
                }}
              >
                0
              </KeypadBtn>
              <KeypadBtn
                onClick={() => {
                  haptic('light');
                  setPin((p) => p.slice(0, -1));
                }}
              >
                <Delete size={18} />
              </KeypadBtn>
            </div>

            <div className="mt-5 flex items-center gap-1.5 text-titanium-400 text-[11px]">
              <Lock size={11} />
              <span>Esc — yopish · Klaviatura — terish</span>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

const KeypadBtn = ({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick: () => void;
}) => (
  <motion.button
    whileTap={{ scale: 0.92 }}
    onClick={onClick}
    className="aspect-square rounded-full glass flex items-center justify-center text-titanium-50 text-lg font-medium"
    style={{
      boxShadow: '0 0 0 1px rgba(255,255,255,0.06) inset',
    }}
  >
    {children}
  </motion.button>
);
