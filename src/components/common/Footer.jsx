import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { getSettings } from '../../supabaseClient';
import { ROUTES, DEFAULT_CONTACT } from '../../utils/constants';

const Footer = () => {
  const { t } = useLanguage();
  const [config, setConfig] = useState(null);
  const [logo, setLogo] = useState(null);

  useEffect(() => {
    const loadFooter = async () => {
      const data = await getSettings();
      if (data.footer_config && Object.keys(data.footer_config).length > 0) {
        setConfig(data.footer_config);
      }
      if (data.site_logo) setLogo(data.site_logo);
    };
    loadFooter();
  }, []);

  const currentYear = new Date().getFullYear();
  const footerLinkClass = 'text-slate-600 dark:text-white/70 hover:text-purple-600 dark:hover:text-white transition text-sm';

  // ডিফল্ট ফুটার যদি অ্যাডমিন কিছু সেট না করে
  const defaultSections = [
    { title: t('quickLinks'), links: [{ name: t('home'), url: ROUTES.HOME }, { name: t('games'), url: ROUTES.GAMES }] },
    { title: t('legal'), links: [{ name: t('termsOfService'), url: ROUTES.TERMS }, { name: t('privacyPolicy'), url: ROUTES.PRIVACY }] }
  ];

  const sections = config?.sections || defaultSections;
  const socials = config?.socials || [
    { name: 'FB', icon: 'f', link: DEFAULT_CONTACT.FACEBOOK },
    { name: 'Phone', icon: '📞', link: `tel:${DEFAULT_CONTACT.PHONE}` }
  ];

  return (
    <footer className="bg-white/60 dark:bg-white/5 backdrop-blur-lg border-t border-gray-200 dark:border-white/20 mt-12 pb-20 md:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1">
            <Link to={ROUTES.HOME} className="flex items-center space-x-2 mb-4">
              <img src={logo || "/icon-192.png"} alt="Logo" className="w-8 h-8 rounded-lg shadow-sm object-cover" />
              <span className="text-slate-800 dark:text-white font-bold text-xl">BAFI Topup</span>
            </Link>
            <p className="text-slate-600 dark:text-white/70 text-sm mb-4">{t('welcomeSubtitle')}</p>
            
            <div className="flex flex-wrap items-center gap-2">
              {socials.map((s, i) => (
                <a key={i} href={s.link} target="_blank" rel="noreferrer" className="w-9 h-9 bg-white dark:bg-white/10 hover:bg-purple-50 dark:hover:bg-purple-600 rounded-lg flex items-center justify-center transition shadow-sm border border-gray-100 dark:border-none text-slate-600 dark:text-white font-bold" title={s.name}>
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {sections.map((sec, idx) => (
            <div key={idx}>
              <h3 className="text-slate-800 dark:text-white font-semibold mb-4">{sec.title}</h3>
              <ul className="space-y-2">
                {sec.links.map((lnk, lIdx) => (
                  <li key={lIdx}>
                    <Link to={lnk.url.startsWith('/') ? lnk.url : `/${lnk.url}`} className={footerLinkClass}>
                      {lnk.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h3 className="text-slate-800 dark:text-white font-semibold mb-4">{t('contactUs')}</h3>
            <ul className="space-y-3">
              <li className="flex items-start space-x-2">
                <Mail className="w-4 h-4 text-slate-500 dark:text-white/70 mt-0.5 flex-shrink-0" />
                <a href={`mailto:${DEFAULT_CONTACT.EMAIL}`} className={footerLinkClass}>{DEFAULT_CONTACT.EMAIL}</a>
              </li>
              <li className="flex items-start space-x-2">
                <Phone className="w-4 h-4 text-slate-500 dark:text-white/70 mt-0.5 flex-shrink-0" />
                <a href={`tel:${DEFAULT_CONTACT.PHONE}`} className={footerLinkClass}>{DEFAULT_CONTACT.PHONE}</a>
              </li>
              <li className="flex items-start space-x-2">
                <MapPin className="w-4 h-4 text-slate-500 dark:text-white/70 mt-0.5 flex-shrink-0" />
                <span className="text-slate-600 dark:text-white/70 text-sm">{DEFAULT_CONTACT.ADDRESS}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-200 dark:border-white/10 mt-8 pt-6 flex flex-col md:flex-row items-center justify-between space-y-2 md:space-y-0">
          <p className="text-slate-500 dark:text-white/70 text-sm text-center md:text-left">© {currentYear} BAFI Topup. {t('allRightsReserved')}</p>
        </div>
      </div>
    </footer>
  );
};
export default Footer;
