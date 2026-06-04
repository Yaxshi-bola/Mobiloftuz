import { motion } from 'framer-motion';
import { Phone, MapPin, Clock, Mail, Navigation, Camera, Send } from 'lucide-react';
import { Glass } from '../ui/Glass';

const HOURS = [
  { day: 'Dushanba — Juma', time: '09:00 — 21:00' },
  { day: 'Shanba', time: '10:00 — 20:00' },
  { day: 'Yakshanba', time: 'Dam olish kuni' },
];

const CONTACT = {
  address: 'Toshkent sh., Amir Temur koʻchasi, 12-uy',
  phone: '+998 90 123 00 35',
  phone2: '+998 71 200 00 35',
  email: 'info@mobiloft.uz',
  map_embed:
    'https://yandex.uz/map-widget/v1/?ll=69.2401%2C41.3111&z=14&pt=69.2401,41.3111,pm2rdl',
};

export const ContactScreen = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="px-5 pt-2 pb-32"
    >
      <h1 className="text-titanium-50 text-2xl font-semibold">Aloqa</h1>
      <p className="text-titanium-300 text-sm mt-1">Biz bilan bogʻlaning</p>

      <div className="grid grid-cols-2 gap-3 mt-5">
        <ContactTile
          icon={<Phone size={20} />}
          label="Telefon"
          value={CONTACT.phone}
          href={`tel:${CONTACT.phone.replace(/\s/g, '')}`}
          tone="royal"
        />
        <ContactTile
          icon={<Phone size={20} />}
          label="Qoʻshimcha"
          value={CONTACT.phone2}
          href={`tel:${CONTACT.phone2.replace(/\s/g, '')}`}
          tone="mint"
        />
        <ContactTile
          icon={<Mail size={20} />}
          label="Email"
          value={CONTACT.email}
          href={`mailto:${CONTACT.email}`}
          tone="iridescent"
          wide
        />
      </div>

      {/* Map card */}
      <Glass strong iridescentBorder className="mt-5 overflow-hidden p-0">
        <div className="relative h-56">
          <iframe
            src="https://www.openstreetmap.org/export/embed.html?bbox=69.2201%2C41.3011%2C69.2601%2C41.3211&layer=mapnik&marker=41.3111%2C69.2401"
            className="absolute inset-0 w-full h-full"
            style={{ border: 0, filter: 'invert(0.92) hue-rotate(180deg) saturate(1.2)' }}
            title="Xarita"
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, transparent 40%, rgba(2,2,4,0.6) 100%)',
            }}
          />
          <div className="absolute top-3 left-3 right-3 flex items-center gap-2">
            <div className="glass rounded-full px-3 py-1.5 flex items-center gap-1.5 text-xs text-titanium-100">
              <MapPin size={12} className="text-royal-400" />
              {CONTACT.address}
            </div>
          </div>
          <a
            href={`https://yandex.uz/maps/?pt=69.2401,41.3111&z=14`}
            target="_blank"
            rel="noreferrer"
            className="absolute bottom-3 right-3 glass-strong rounded-full px-3 py-2 flex items-center gap-1.5 text-xs text-titanium-50"
            style={{ boxShadow: '0 0 20px rgba(59,109,255,0.4)' }}
          >
            <Navigation size={12} />
            Yoʻnalish
          </a>
        </div>
      </Glass>

      {/* Hours */}
      <div className="mt-5">
        <div className="flex items-center gap-2 mb-3">
          <Clock size={14} className="text-royal-400" />
          <h2 className="text-titanium-50 text-sm font-semibold">Ish vaqti</h2>
        </div>
        <Glass strong className="p-4">
          <div className="space-y-3">
            {HOURS.map((h, i) => (
              <motion.div
                key={h.day}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06, duration: 0.4 }}
                className="flex items-center justify-between"
              >
                <span className="text-titanium-200 text-sm">{h.day}</span>
                <span
                  className="text-sm font-medium"
                  style={{
                    color: h.time === 'Dam olish kuni' ? '#73768b' : '#a7ffd6',
                  }}
                >
                  {h.time}
                </span>
              </motion.div>
            ))}
          </div>
        </Glass>
      </div>

      {/* Social */}
      <div className="mt-5">
        <h2 className="text-titanium-50 text-sm font-semibold mb-3">Ijtimoiy tarmoqlar</h2>
        <div className="grid grid-cols-3 gap-3">
          {[
            { icon: <Send size={18} />, label: 'Telegram', color: '#7ee6ff' },
            { icon: <Camera size={18} />, label: 'Instagram', color: '#ff8ad1' },
            { icon: <Phone size={18} />, label: 'WhatsApp', color: '#a7ffd6' },
          ].map((s) => (
            <button
              key={s.label}
              className="glass-strong rounded-2xl p-3 flex flex-col items-center gap-1.5"
              style={{ boxShadow: `0 0 16px ${s.color}30` }}
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{
                  background: `linear-gradient(135deg, ${s.color}30, ${s.color}10)`,
                  boxShadow: `0 0 12px ${s.color}40`,
                }}
              >
                <span style={{ color: s.color }}>{s.icon}</span>
              </div>
              <span className="text-titanium-200 text-[11px]">{s.label}</span>
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

const ContactTile = ({
  icon,
  label,
  value,
  href,
  tone,
  wide,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  href: string;
  tone: 'royal' | 'iridescent' | 'mint' | 'amber' | 'titanium';
  wide?: boolean;
}) => {
  const colors: Record<typeof tone, string> = {
    royal: '#7aa2ff',
    iridescent: '#b48bff',
    mint: '#a7ffd6',
    amber: '#ffd98a',
    titanium: '#c7c9d6',
  };
  const c = colors[tone];
  return (
    <a
      href={href}
      target={href.startsWith('http') ? '_blank' : undefined}
      rel="noreferrer"
      className={`glass-strong rounded-2xl p-4 flex flex-col gap-2 ${wide ? 'col-span-2' : 'col-span-1'}`}
      style={{ boxShadow: `0 0 20px ${c}25` }}
    >
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center"
        style={{
          background: `linear-gradient(135deg, ${c}30, ${c}10)`,
          boxShadow: `0 0 16px ${c}40`,
        }}
      >
        <span style={{ color: c }}>{icon}</span>
      </div>
      <div>
        <div className="text-titanium-400 text-[10px] uppercase tracking-widest2">{label}</div>
        <div className="text-titanium-50 text-sm font-medium mt-0.5 break-all">{value}</div>
      </div>
    </a>
  );
};
