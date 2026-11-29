"use client";

import { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { faqData } from '@/lib/constants/globalconstants';
export default function FAQPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="max-w-3xl mx-auto px-6 py-20">
      <div className="text-center mb-12">
        <div className="w-12 h-12 bg-orange-100 text-brand rounded-full flex items-center justify-center mx-auto mb-4">
          <HelpCircle className="w-6 h-6" />
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Frequently Asked Questions</h1>
        <p className="text-slate-500">Everything you need to know about buying and selling on our platform.</p>
      </div>

      <div className="space-y-4">
        {faqData.map((faq, index) => (
          <div
            key={index}
            className={`border rounded-2xl overflow-hidden transition-all duration-300 ${openIndex === index ? 'border-brand bg-white shadow-md' : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
          >
            <button
              onClick={() => setOpenIndex(openIndex === index ? null : index)}
              className="w-full text-left px-6 py-5 flex items-center justify-between"
            >
              <span className={`font-bold ${openIndex === index ? 'text-brand' : 'text-slate-800'}`}>
                {faq.question}
              </span>
              <ChevronDown className={`w-5 h-5 transition-transform duration-300 ${openIndex === index ? 'rotate-180 text-brand' : 'text-slate-400'}`} />
            </button>

            <div className={`grid transition-all duration-300 ${openIndex === index ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
              <div className="overflow-hidden">
                <p className="px-6 pb-5 text-slate-600 leading-relaxed text-sm">
                  {faq.answer}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}