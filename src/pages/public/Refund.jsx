import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import Card from '../../components/ui/Card';

const Refund = () => {
  const { language } = useLanguage();
  const isBn = language === 'bn';
  
  return (
    <div className="min-h-screen px-4 py-12">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold text-white mb-2">{isBn ? 'রিফান্ড পলিসি' : 'Refund Policy'}</h1>
        <p className="text-white/70 text-sm mb-8">{isBn ? 'সর্বশেষ আপডেট' : 'Last updated'}: January 2025</p>

        <Card variant="gaming" padding="lg" className="space-y-6 text-gray-700 dark:text-gray-300">
          <div>
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-2">{isBn ? '১. সাধারণ নীতি' : '1. General Policy'}</h2>
            <p className="text-sm leading-relaxed">
              {isBn 
                ? 'BAFI Topup-এ, আমরা সেরা গেমিং টপ-আপ অভিজ্ঞতা প্রদানের চেষ্টা করি। যেহেতু আমাদের পণ্যগুলি ডিজিটাল এবং তাত্ক্ষণিকভাবে বিতরণ করা হয়, তাই সমস্ত বিক্রয় সাধারণত চূড়ান্ত হিসাবে বিবেচিত হয়।'
                : 'At BAFI Topup, we strive to provide the best gaming top-up experience. Since our products are digital and delivered instantly, all sales are generally considered final.'}
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-2">{isBn ? '২. যোগ্য রিফান্ড' : '2. Eligible Refunds'}</h2>
            <p className="text-sm leading-relaxed mb-2">
              {isBn ? 'শুধুমাত্র নিম্নলিখিত পরিস্থিতিতে আপনি রিফান্ডের জন্য যোগ্য হতে পারেন:' : 'You may be eligible for a refund ONLY under the following circumstances:'}
            </p>
            <ul className="list-disc pl-5 text-sm space-y-1">
              <li>{isBn ? 'পেমেন্ট সফল হয়েছে কিন্তু ২৪ ঘণ্টার মধ্যে টপ-আপ ডেলিভারি ব্যর্থ হয়েছে।' : 'The payment was successful but the top-up failed to deliver within 24 hours.'}</li>
              <li>{isBn ? 'আপনি ভুল করে একই অর্ডারের জন্য দুইবার পেমেন্ট করেছেন।' : 'You accidentally paid twice for the same order.'}</li>
              <li>{isBn ? 'লেনদেনের সময় আমাদের সিস্টেমে প্রযুক্তিগত ত্রুটি দেখা দিয়েছে।' : 'Our system encountered a technical error during the transaction.'}</li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-2">{isBn ? '৩. অ-ফেরতযোগ্য ক্ষেত্র' : '3. Non-Refundable Cases'}</h2>
            <p className="text-sm leading-relaxed mb-2">
              {isBn ? 'আমরা নিম্নলিখিত কারণে রিফান্ড জারি করতে পারি না:' : 'We cannot issue refunds for the following:'}
            </p>
            <ul className="list-disc pl-5 text-sm space-y-1">
              <li>{isBn ? 'ব্যবহারকারীর দ্বারা ভুল Player ID বা Server ID প্রদান করা হয়েছে।' : 'Incorrect Player ID or Server ID provided by the user.'}</li>
              <li>{isBn ? 'প্রদত্ত Player ID-তে টপ-আপ সফলভাবে বিতরণ করা হয়েছে।' : 'Top-up successfully delivered to the provided Player ID.'}</li>
              <li>{isBn ? 'অর্ডার প্রসেস হওয়ার পরে মন পরিবর্তন।' : 'Change of mind after the order is processed.'}</li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-2">{isBn ? '৪. রিফান্ডের অনুরোধ কীভাবে করবেন' : '4. How to Request a Refund'}</h2>
            <p className="text-sm leading-relaxed">
              {isBn ? 'রিফান্ডের অনুরোধ করতে, অনুগ্রহ করে লেনদেনের ৪৮ ঘণ্টার মধ্যে আমাদের সাপোর্ট টিমের সাথে যোগাযোগ করুন' : 'To request a refund, please contact our support team within 48 hours of the transaction at'}
              <a href="mailto:9sifathasan9@gmail.com" className="text-purple-600 dark:text-purple-400 font-semibold ml-1">9sifathasan9@gmail.com</a>{isBn ? '-এ। অনুগ্রহ করে আপনার অর্ডার আইডি এবং পেমেন্টের স্ক্রিনশট অন্তর্ভুক্ত করুন।' : '. Please include your Order ID and a screenshot of the payment.'}
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Refund;
