import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Youtube, Send, Mail, Phone, MapPin } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { getSettings } from '../../supabaseClient';
import { ROUTES, DEFAULT_CONTACT, APP_VERSION } from '../../utils/constants';

const Footer = () => {
  const { t } = useLanguage();
  const currentYear = new Date().getFullYear();
  const [footerData, setFooterData] = useState(null);

  useEffect(() => {
    const load = async () => {
      const data = await getSettings();
      if (data?.footer_settings && Object.keys(data.footer_settings).length > 0) {
        setFooterData(data.footer_settings);
      }
    };
    load();
  }, []);

  const defaultQuickLinks = [
    { label: t('home') || 'Home', url: ROUTES.HOME },
    { label: t('games') || 'Games', url: ROUTES.GAMES },
    { label: t('aboutUs') || 'About Us', url: ROUTES.ABOUT },
    { label: t('contactUs') || 'Contact Us', url: ROUTES.CONTACT },
    { label: t('faq') || 'FAQ', url: ROUTES.FAQ },
  ];

  const defaultLegal = [
    { label: t('termsOfService') || 'Terms of Service', url: ROUTES.TERMS },
    { label: t('privacyPolicy') || 'Privacy Policy', url: ROUTES.PRIVACY },
    { label: t('refundPolicy') || 'Refund Policy', url: '/refund' },
    { label: t('support') || 'Support', url: ROUTES.SUPPORT },
  ];

  const quickLinks = footerData?.quick_links || defaultQuickLinks;
  const legalLinks = footerData?.legal_links || defaultLegal;
  const contactInfo = footerData?.contact_info || DEFAULT_CONTACT;
  const socialLinks = footerData?.social_links || [
    { id: 'fb', url: DEFAULT_CONTACT.FACEBOOK, icon: 'facebook' },
    { id: 'yt', url: DEFAULT_CONTACT.YOUTUBE, icon: 'youtube' },
    { id: 'tg', url: `https://t.me/${DEFAULT_CONTACT.TELEGRAM}`, icon: 'telegram' },
    { id: 'wa', url: `https://wa.me/${DEFAULT_CONTACT.WHATSAPP?.replace(/\D/g, '')}`, icon: 'whatsapp' }
  ];

  const footerLinkClass = 'text-slate-600 dark:text-white/70 hover:text-purple-600 dark:hover:text-white transition text-sm';

  const getIcon = (name) => {
    if (name === 'facebook') return <Facebook className="w-4 h-4 text-slate-600 dark:text-white" />;
    if (name === 'youtube') return <Youtube className="w-4 h-4 text-slate-600 dark:text-white" />;
    if (name === 'telegram') return <Send className="w-4 h-4 text-slate-600 dark:text-white" />;
    if (name === 'whatsapp') return <Phone className="w-4 h-4 text-slate-600 dark:text-white" />;
    return <Globe className="w-4 h-4 text-slate-600 dark:text-white" />; // Fallback
  };

  return (
    <footer className="bg-white/60 dark:bg-white/5 backdrop-blur-lg border-t border-gray-200 dark:border-white/20 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1">
            <Link to={ROUTES.HOME} className="flex items-center space-x-2 mb-4">
              <img src="/icon-192.png" alt="BAFI Topup" className="w-8 h-8 rounded-lg shadow-sm object-cover" />
              <span className="text-slate-800 dark:text-white font-bold text-xl">BAFI Topup</span>
            </Link>
            <p className="text-slate-600 dark:text-white/70 text-sm mb-4">{t('welcomeSubtitle')}</p>
            <div className="flex items-center space-x-3">
              {socialLinks.map((s, i) => (
                <a key={i} href={s.url} target="_blank" rel="noreferrer" className="w-9 h-9 bg-white dark:bg-white/10 hover:bg-blue-50 dark:hover:bg-blue-600 rounded-lg flex items-center justify-center transition shadow-sm border border-gray-100 dark:border-none">
                  {s.icon_url ? <img src={s.icon_url} className="w-4 h-4 object-contain" /> : getIcon(s.icon)}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-slate-800 dark:text-white font-semibold mb-4">{t('quickLinks') || 'Quick Links'}</h3>
            <ul className="space-y-2">
              {quickLinks.map((link, i) => (
                <li key={i}><Link to={link.url} className={footerLinkClass}>{link.label}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-slate-800 dark:text-white font-semibold mb-4">{t('legal') || 'Legal'}</h3>
            <ul className="space-y-2">
              {legalLinks.map((link, i) => (
                <li key={i}><Link to={link.url} className={footerLinkClass}>{link.label}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-slate-800 dark:text-white font-semibold mb-4">{t('contactUs') || 'Contact Us'}</h3>
            <ul className="space-y-3">
              <li className="flex items-start space-x-2">
                <Mail className="w-4 h-4 text-slate-500 dark:text-white/70 mt-0.5 flex-shrink-0" />
                <a href={`mailto:${contactInfo.EMAIL}`} className={footerLinkClass}>{contactInfo.EMAIL}</a>
              </li>
              <li className="flex items-start space-x-2">
                <Phone className="w-4 h-4 text-slate-500 dark:text-white/70 mt-0.5 flex-shrink-0" />
                <a href={`tel:${contactInfo.PHONE}`} className={footerLinkClass}>{contactInfo.PHONE}</a>
              </li>
              <li className="flex items-start space-x-2">
                <MapPin className="w-4 h-4 text-slate-500 dark:text-white/70 mt-0.5 flex-shrink-0" />
                <span className="text-slate-600 dark:text-white/70 text-sm">{contactInfo.ADDRESS}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-200 dark:border-white/10 mt-8 pt-6 flex flex-col md:flex-row items-center justify-between space-y-2 md:space-y-0">
          <p className="text-slate-500 dark:text-white/70 text-sm text-center md:text-left">© {currentYear} BAFI Topup. {t('allRightsReserved')}</p>
          <p className="text-slate-400 dark:text-white/50 text-xs">v{APP_VERSION} • {t('madeWith')} ❤️ {t('by')} BAFI Team</p>
        </div>
      </div>
    </footer>
  );
};
export default Footer;
