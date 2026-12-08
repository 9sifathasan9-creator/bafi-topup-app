import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import Card from '../../components/ui/Card';

const Privacy = () => {
  const { language } = useLanguage();
  const isBn = language === 'bn';

  const sections = [
    { 
      title: isBn ? '১. আমরা যে তথ্য সংগ্রহ করি' : '1. Information We Collect', 
      body: isBn ? 'আমরা আমাদের পরিষেবা প্রদানের জন্য আপনার ইমেল, ফোন নম্বর এবং লেনদেনের ডেটা সংগ্রহ করি।' : 'We collect your email, phone number, and transaction data to provide our services.' 
    },
    { 
      title: isBn ? '২. আমরা কীভাবে আপনার তথ্য ব্যবহার করি' : '2. How We Use Your Information', 
      body: isBn ? 'আপনার ডেটা অর্ডার প্রসেস করতে, সহায়তা প্রদান করতে এবং আমাদের পরিষেবাগুলি উন্নত করতে ব্যবহৃত হয়।' : 'Your data is used to process orders, provide support, and improve our services.' 
    },
    { 
      title: isBn ? '৩. তথ্য শেয়ারিং' : '3. Information Sharing', 
      body: isBn ? 'আইন দ্বারা প্রয়োজনীয় না হলে আমরা আপনার ব্যক্তিগত তথ্য তৃতীয় পক্ষের কাছে বিক্রি বা শেয়ার করি না।' : 'We do not sell or share your personal information with third parties except as required by law.' 
    },
    { 
      title: isBn ? '৪. ডেটা নিরাপত্তা' : '4. Data Security', 
      body: isBn ? 'আমরা আপনার ডেটা সুরক্ষিত রাখতে শিল্প-মানের নিরাপত্তা ব্যবস্থা ব্যবহার করি।' : 'We use industry-standard security measures to protect your data.' 
    },
    { 
      title: isBn ? '৫. কুকিজ' : '5. Cookies', 
      body: isBn ? 'আমরা আমাদের প্ল্যাটফর্মে আপনার অভিজ্ঞতা উন্নত করতে কুকিজ ব্যবহার করি।' : 'We use cookies to improve your experience on our platform.' 
    },
    { 
      title: isBn ? '৬. আপনার অধিকার' : '6. Your Rights', 
      body: isBn ? 'আপনার ব্যক্তিগত তথ্য অ্যাক্সেস, পরিবর্তন বা মুছে ফেলার অধিকার আপনার আছে।' : 'You have the right to access, modify, or delete your personal information.' 
    },
    { 
      title: isBn ? '৭. আমাদের সাথে যোগাযোগ করুন' : '7. Contact Us', 
      body: isBn ? 'গোপনীয়তা সংক্রান্ত উদ্বেগের জন্য, admin@bafi.gd-এ আমাদের সাথে যোগাযোগ করুন।' : 'For privacy concerns, contact us at admin@bafi.gd' 
    },
  ];

  return (
    <div className="min-h-screen px-4 py-12">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold text-white mb-2">{isBn ? 'প্রাইভেসি পলিসি' : 'Privacy Policy'}</h1>
        <p className="text-white/70 text-sm mb-8">{isBn ? 'সর্বশেষ আপডেট' : 'Last updated'}: January 2025</p>

        <Card variant="gaming" padding="lg" className="space-y-5">
          {sections.map((s, i) => (
            <div key={i}>
              <h2 className="text-base font-bold text-gray-800 dark:text-white mb-2">{s.title}</h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{s.body}</p>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
};

export default Privacy;
