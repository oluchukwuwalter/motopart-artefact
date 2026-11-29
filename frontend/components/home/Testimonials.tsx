"use client";

import { useState, useEffect } from 'react';
import { Star, Quote, Send, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { usePublicTestimonials, useSubmitFeedback } from '@/hooks/fetch/use-public';
import { DUMMY_TESTIMONIALS } from '@/lib/constants/globalconstants';

export default function TestimonialSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);
  const { data: fetchedTestimonials = [] } = usePublicTestimonials();
  const submitFeedback = useSubmitFeedback();
  const activeTestimonials = fetchedTestimonials.length > 0 ? fetchedTestimonials : DUMMY_TESTIMONIALS;

  useEffect(() => {
    if (activeTestimonials.length <= 1) return;
    
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % activeTestimonials.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [activeTestimonials.length]);

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) {
      toast.error("Please fill in all fields.");
      return;
    }

    submitFeedback.mutate(
      { name, email, message },
      {
        onSuccess: () => {
          toast.success("Thank you! Your feedback has been sent.");
          setName("");
          setEmail("");
          setMessage("");
        },
        onError: () => {
          toast.error("Failed to send feedback. Please try again.");
        }
      }
    );
  };

  return (
    <section id='contact' className="py-24 bg-emerald-50 overflow-hidden font-semibold relative font-sans">
      <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] bg-size-[24px_24px] opacity-[0.3] pointer-events-none" />
      <div className="container max-w-6xl mx-auto px-4 md:px-8 relative z-10 flex flex-col lg:flex-row gap-12 items-center">
        <div className="flex-1 w-full overflow-hidden">
          <div className="mb-10 lg:pr-10 text-center lg:text-left">
            <h2 className="text-[13px] font-bold uppercase tracking-widest text-emerald-700 mb-2">
              Real experiences from verified buyers and marketplace users
            </h2>
            <h3 className="text-3xl md:text-4xl font-bold text-slate-900">
              What Our Customers Are Saying
            </h3>
          </div>
          <div className="relative w-full overflow-hidden pb-4">
            <div 
              className="flex transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(-${currentIndex * 100}%)` }}
            >
              {activeTestimonials.map((testimonial: any, index: number) => (
                <div 
                  key={testimonial.id || index} 
                  className="w-full shrink-0 px-1"
                >
                  <div className="bg-white border border-emerald-100 rounded-2xl p-8 shadow-sm relative flex flex-col min-h-60 md:min-h-55">
                    <Quote className="absolute top-6 right-6 w-8 h-8 text-slate-100 rotate-180" />
                    <div className="flex gap-1 mb-4">
                      {[...Array(5)].map((_: unknown, i: number) => (
                        <Star 
                          key={i} 
                          className={`w-4 h-4 ${i < (testimonial.rating || 5) ? 'text-yellow-400 fill-yellow-400' : 'text-slate-200'}`} 
                        />
                      ))}
                    </div>

                    <p className="text-slate-700 text-sm md:text-base leading-relaxed mb-6 relative z-10 font-normal italic">
                      "{testimonial.text || testimonial.message}"
                    </p>
                    <div className="flex items-center gap-4 mt-auto">
                      {testimonial.image ? (
                        <img 
                          src={testimonial.image} 
                          alt={testimonial.name}
                          className="w-11 h-11 rounded-full object-cover border border-slate-200 shrink-0 shadow-sm"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-full bg-emerald-50 flex items-center justify-center shrink-0 text-slate-500 font-bold">
                          {testimonial.name?.charAt(0) || "U"}
                        </div>
                      )}
                      
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">{testimonial.name}</h4>
                        <p className="text-[10px] uppercase tracking-wider font-semibold text-emerald-700">
                          {testimonial.role || "User"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {activeTestimonials.length > 1 && (
            <div className="flex justify-center lg:justify-start gap-2 mt-2 px-1">
              {activeTestimonials.map((_: unknown, index: number) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    currentIndex === index ? 'w-6 bg-black' : 'w-2 bg-slate-400/60'
                  }`}
                  aria-label={`Go to testimonial ${index + 1}`}
                />
              ))}
            </div>
          )}
        </div>
        <div className="w-full lg:max-w-md shrink-0 z-20">
          <div className="bg-white border border-emerald-100 rounded-3xl p-8 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-btnbg" />
            
            <h3 className="text-xl font-bold text-slate-900 mb-2 mt-2">Give us feedback</h3>
            <p className="text-sm text-slate-500 font-semibold mb-6">
              How can we make your experience better? Let us know below.
            </p>

            <form className="space-y-2 font-semibold" onSubmit={handleFeedbackSubmit}>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Name</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name" 
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-tcolor outline-none text-sm transition-colors bg-slate-50 focus:bg-white" 
                  disabled={submitFeedback.isPending}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Email Address</label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com" 
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-tcolor outline-none text-sm transition-colors bg-slate-50 focus:bg-white" 
                  disabled={submitFeedback.isPending}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Your Feedback</label>
                <textarea 
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us what you think..." 
                  rows={4}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-tcolor outline-none text-sm transition-colors resize-none bg-slate-50 focus:bg-white" 
                  disabled={submitFeedback.isPending}
                />
              </div>

              <button 
                type="submit" 
                disabled={submitFeedback.isPending}
                className="group relative w-full mt-2 bg-black text-white font-bold py-3.5 rounded-xl overflow-hidden transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                <span className="absolute inset-0 bg-btnbg cursor-pointer transform translate-y-full transition-transform duration-300 group-hover:translate-y-0" />
                <span className="relative cursor-pointer z-10 flex items-center gap-2">
                  {submitFeedback.isPending ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Sending...</>
                  ) : (
                    <>Send Feedback <Send className="w-4 h-4" /></>
                  )}
                </span>
              </button>
            </form>
          </div>
        </div>

      </div>
    </section>
  );
}