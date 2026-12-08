import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import Card from '../../components/ui/Card';

const Terms = () => {
  const { language } = useLanguage();
  const isBn = language === 'bn';

  const sections = [
    { 
      title: isBn ? '১. শর্তাবলীর স্বীকৃতি' : '1. Acceptance of Terms', 
      body: isBn ? 'BAFI Gaming অ্যাক্সেস এবং ব্যবহার করে, আপনি এই শর্তাবলী দ্বারা আবদ্ধ হতে সম্মত হচ্ছেন।' : 'By accessing and using BAFI Gaming, you accept and agree to be bound by these terms.' 
    },
    { 
      title: isBn ? '২. পরিষেবার বিবরণ' : '2. Service Description', 
      body: isBn ? 'BAFI Gaming গেমিং টপ-আপ পরিষেবা প্রদান করে। প্রক্রিয়াজাত হওয়ার পর সমস্ত লেনদেন চূড়ান্ত।' : 'BAFI Gaming provides gaming top-up services. All transactions are final once processed.' 
    },
    { 
      title: isBn ? '৩. ব্যবহারকারীর দায়িত্ব' : '3. User Responsibilities', 
      body: isBn ? 'আপনাকে অবশ্যই সঠিক Player ID এবং পেমেন্ট তথ্য প্রদান করতে হবে। ভুল তথ্য প্রদানের জন্য আমরা দায়ী নই।' : 'You must provide accurate Player ID and payment information. We are not responsible for wrong information provided.' 
    },
    { 
      title: isBn ? '৪. পেমেন্টের শর্তাবলী' : '4. Payment Terms', 
      body: isBn ? 'টপ-আপ প্রসেসিংয়ের আগে সমস্ত পেমেন্ট সম্পন্ন করতে হবে। রিফান্ড আমাদের রিফান্ড পলিসি সাপেক্ষে।' : 'All payments must be completed before top-up processing. Refunds are subject to our refund policy.' 
    },
    { 
      title: isBn ? '৫. অ্যাকাউন্টের নিরাপত্তা' : '5. Account Security', 
      body: isBn ? 'আপনার অ্যাকাউন্টের ক্রেডেনশিয়ালের নিরাপত্তা বজায় রাখার দায়িত্ব আপনার।' : 'You are responsible for maintaining the security of your account credentials.' 
    },
    { 
      title: isBn ? '৬. নিষিদ্ধ কার্যক্রম' : '6. Prohibited Activities', 
      body: isBn ? 'প্রতারণামূলক কার্যক্রম, চার্জব্যাক এবং প্ল্যাটফর্মের অপব্যবহার কঠোরভাবে নিষিদ্ধ।' : 'Fraudulent activities, chargebacks, and misuse of the platform are strictly prohibited.' 
    },
    { 
      title: isBn ? '৭. দায়বদ্ধতার সীমাবদ্ধতা' : '7. Limitation of Liability', 
      body: isBn ? 'BAFI Gaming কোনো পরোক্ষ বা আনুষঙ্গিক ক্ষতির জন্য দায়ী নয়।' : 'BAFI Gaming is not liable for any indirect or consequential damages.' 
    },
    { 
      title: isBn ? '৮. শর্তাবলীর পরিবর্তন' : '8. Changes to Terms', 
      body: isBn ? 'আমরা পূর্ব নোটিশ ছাড়াই যে কোনো সময় এই শর্তাবলী পরিবর্তন করার অধিকার সংরক্ষণ করি।' : 'We reserve the right to modify these terms at any time without prior notice.' 
    },
  ];

  return (
    <div className="min-h-screen px-4 py-12">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold text-white mb-2">{isBn ? 'সেবার শর্তাবলী' : 'Terms of Service'}</h1>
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

export default Terms;
