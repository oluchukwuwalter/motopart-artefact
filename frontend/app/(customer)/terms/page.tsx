export default function TermsOfService() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-20 font-sans text-slate-800">
      <div className="mb-12">
        <h1 className="text-4xl font-extrabold text-slate-900 mb-4">Terms of Service</h1>
        <p className="text-slate-500">Last updated: June 14, 2026</p>
      </div>

      <div className="space-y-10">
        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-3">1. Acceptance of Terms</h2>
          <p className="leading-relaxed">
            By accessing or using our platform, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services. We reserve the right to modify these terms at any time.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-3">2. Platform Role</h2>
          <p className="leading-relaxed">
            Our platform acts solely as a venue to connect buyers and vendors of automotive spare parts. We are not a party to any transaction between buyers and vendors. We do not guarantee the quality, safety, or legality of the items listed, the truth or accuracy of listings, or the ability of vendors to sell items.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-3">3. User Obligations</h2>
          <ul className="list-disc pl-5 space-y-2 leading-relaxed">
            <li><strong>Accuracy:</strong> Users must provide accurate, current, and complete information during registration.</li>
            <li><strong>Conduct:</strong> You agree not to engage in fraudulent activity, misrepresentation, or any behavior that harms the integrity of the marketplace.</li>
            <li><strong>Account Security:</strong> You are responsible for maintaining the confidentiality of your account credentials.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-3">4. Vendor Responsibilities</h2>
          <p className="leading-relaxed">
            Vendors are solely responsible for their listings, including the accuracy of part descriptions, pricing, and availability. By listing an item, vendors represent that they have the legal right to sell the item and that the item is not counterfeit or stolen.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-3">5. Limitation of Liability</h2>
          <p className="leading-relaxed">
            In no event shall our platform be liable for any direct, indirect, incidental, or consequential damages arising out of or in connection with the use of our services or any transaction between users. We do not provide warranties for the parts sold on this platform.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-3">6. Dispute Resolution</h2>
          <p className="leading-relaxed">
            As a connection platform, we are not responsible for resolving disputes between buyers and vendors. We encourage users to resolve issues directly and in good faith. However, we reserve the right to suspend or ban users who engage in consistent patterns of poor conduct.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-3">7. Contact Information</h2>
          <p className="leading-relaxed">
            If you have any questions about these Terms of Service, please contact our support team through our official support email or the contact page on our platform.
          </p>
        </section>
      </div>

      <div className="mt-16 pt-8 border-t border-slate-200 text-center">
        <p className="text-sm text-slate-400">
          © 2026 AutoParts Marketplace. All rights reserved.
        </p>
      </div>
    </div>
  );
}