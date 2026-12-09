'use client';

import { useLanguage } from '@/lib/LanguageContext';
import { useSiteConfig } from '@/lib/SiteConfigContext';

export default function UmrahPackages() {
  const { lang } = useLanguage();
  const { config, hydrated } = useSiteConfig();

  const packages = Array.isArray(config?.umrahPackages) ? config.umrahPackages : [];
  const formatBDT = (amount) => `৳${Number(amount || 0).toLocaleString('en-US')}`;

  if (hydrated && packages.length === 0) {
    return null;
  }

  return (
    <section
      id="packages"
      className="section-spacer"
      data-hydrated={hydrated ? 'true' : 'false'}
    >
      <div className="container">
        <div className="section-heading-center">
          <span className="planner-pill">
            {lang === 'bn' ? 'নির্ধারিত ওমরাহ প্যাকেজ' : 'CURATED UMRAH PACKAGES'}
          </span>
          <h2>
            {lang === 'bn'
              ? 'আমাদের জনপ্রিয় ওমরাহ প্যাকেজসমূহ'
              : 'Our Featured Umrah Packages'}
          </h2>
          <p>
            {lang === 'bn'
              ? 'আপনার বাজেট ও সময় অনুযায়ী প্যাকেজ নির্বাচন করুন অথবা কাস্টম বিল্ডারে নিজের মতো সাজান'
              : 'Pick a ready package that fits your schedule or customize your own in the builder'}
          </p>
        </div>

        <div className="packages-grid">
          {packages.map((pkg) => {
            const badge = lang === 'bn' ? pkg.badgeBn || pkg.badgeEn : pkg.badgeEn || pkg.badgeBn;
            const duration =
              lang === 'bn' ? pkg.durationBn || pkg.durationEn : pkg.durationEn || pkg.durationBn;
            const title = lang === 'bn' ? pkg.titleBn || pkg.titleEn : pkg.titleEn || pkg.titleBn;
            const makkahHotel =
              lang === 'bn'
                ? pkg.makkahHotelBn || pkg.makkahHotelEn
                : pkg.makkahHotelEn || pkg.makkahHotelBn;
            const madinahHotel =
              lang === 'bn'
                ? pkg.madinahHotelBn || pkg.madinahHotelEn
                : pkg.madinahHotelEn || pkg.madinahHotelBn;
            const highlights =
              lang === 'bn'
                ? pkg.highlightsBn || pkg.highlightsEn
                : pkg.highlightsEn || pkg.highlightsBn;

            return (
              <article key={pkg.id} className="umrah-pkg-card">
                <div className="umrah-pkg-top">
                  {badge && <span className="umrah-pkg-badge">{badge}</span>}
                  {duration && <span className="umrah-pkg-duration">{duration}</span>}
                </div>

                <h3>{title}</h3>

                <div className="umrah-pkg-price">{formatBDT(pkg.price)}</div>

                <ul className="umrah-pkg-details">
                  {makkahHotel && <li>{makkahHotel}</li>}
                  {madinahHotel && <li>{madinahHotel}</li>}
                  {highlights && <li>{highlights}</li>}
                </ul>

                <a href="#builder" className="summary-finish-btn umrah-pkg-cta">
                  {lang === 'bn' ? 'প্যাকেজ বুক করুন →' : 'Select Package →'}
                </a>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}