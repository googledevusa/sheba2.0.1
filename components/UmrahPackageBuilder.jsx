'use client';

import { useState } from 'react';
import { useLanguage } from '@/lib/LanguageContext';

const MAKKAH_HOTELS = [
  { name: 'Swissotel Makkah (5★)', perDay: 14500 },
  { name: 'Pullman ZamZam Makkah (5★)', perDay: 12000 },
  { name: 'Emaar Grand Hotel (3★)', perDay: 5500 },
];

const MADINAH_HOTELS = [
  { name: 'The Oberoi Madinah (5★)', perDay: 13000 },
  { name: 'Anwar Al Madinah Mövenpick (5★)', perDay: 9500 },
  { name: 'Saja Al Madinah (3★)', perDay: 4800 },
];

const TRANSPORT_OPTIONS = [
  { name: 'Private GMC / SUV Transfer', addPerPerson: 18000 },
  { name: 'Shared VIP Coaster / Bus', addPerPerson: 6500 },
  { name: 'Haramain High-Speed Train + Transfer', addPerPerson: 14500 },
];

export default function UmrahPackageBuilder() {
  const { lang } = useLanguage();

  const [packageName, setPackageName] = useState('Executive Umrah Package');
  const [durationDays, setDurationDays] = useState(10);
  const [travelers, setTravelers] = useState(2);
  const [makkahHotel, setMakkahHotel] = useState(MAKKAH_HOTELS[1].name);
  const [madinahHotel, setMadinahHotel] = useState(MADINAH_HOTELS[1].name);
  const [transportType, setTransportType] = useState(TRANSPORT_OPTIONS[1].name);
  const [visaIncluded, setVisaIncluded] = useState(true);

  const [contact, setContact] = useState({
    name: '',
    phone: '',
    email: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const makkahObj =
    MAKKAH_HOTELS.find((h) => h.name === makkahHotel) || MAKKAH_HOTELS[0];
  const madinahObj =
    MADINAH_HOTELS.find((h) => h.name === madinahHotel) || MADINAH_HOTELS[0];
  const transportObj =
    TRANSPORT_OPTIONS.find((t) => t.name === transportType) ||
    TRANSPORT_OPTIONS[0];

  const nightsMakkah = Math.max(2, Math.floor(durationDays * 0.6));
  const nightsMadinah = Math.max(2, durationDays - nightsMakkah);

  const baseFlightAndGround = 78000;
  const visaCost = visaIncluded ? 18500 : 0;
  const hotelSharePerPerson = Math.round(
    (nightsMakkah * makkahObj.perDay + nightsMadinah * madinahObj.perDay) / 2
  );
  const pricePerPerson =
    Math.round(
      (baseFlightAndGround +
        visaCost +
        hotelSharePerPerson +
        transportObj.addPerPerson) /
        100
    ) * 100;
  const totalPackageCost = pricePerPerson * Math.max(1, Number(travelers) || 1);

  const formatBDT = (val) => `৳${Number(val || 0).toLocaleString('en-US')}`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/send-umrah-quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contact,
          lang,
          umrahData: {
            packageName,
            durationDays,
            travelers,
            makkahHotel,
            madinahHotel,
            transportType,
            visaIncluded,
            pricePerPerson,
            totalPackageCost,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to save Umrah request');
      }

      setSubmittedRef(data.referenceCode);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="umrah-builder" className="umrah-builder-section">
      <div className="container">
        <div className="umrah-card">
          <h2>
            {lang === 'bn'
              ? 'কাস্টম উমরাহ প্যাকেজ বিল্ডার'
              : 'Custom Umrah Package Builder'}
          </h2>

          <form onSubmit={handleSubmit}>
            <div className="umrah-grid">
              <div>
                <label>{lang === 'bn' ? 'প্যাকেজের ধরন' : 'Package Type'}</label>
                <select
                  value={packageName}
                  onChange={(e) => setPackageName(e.target.value)}
                >
                  <option value="Economy Umrah Package">Economy Umrah Package</option>
                  <option value="Executive Umrah Package">Executive Umrah Package</option>
                  <option value="VIP Haram View Umrah Package">
                    VIP Haram View Umrah Package
                  </option>
                </select>
              </div>

              <div>
                <label>{lang === 'bn' ? 'মেয়াদ (দিন)' : 'Duration (Days)'}</label>
                <input
                  type="number"
                  min={5}
                  max={30}
                  value={durationDays}
                  onChange={(e) => setDurationDays(Number(e.target.value) || 7)}
                />
              </div>

              <div>
                <label>{lang === 'bn' ? 'যাত্রী সংখ্যা' : 'Travelers'}</label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={travelers}
                  onChange={(e) => setTravelers(Number(e.target.value) || 1)}
                />
              </div>

              <div>
                <label>{lang === 'bn' ? 'মক্কা হোটেল' : 'Makkah Hotel'}</label>
                <select
                  value={makkahHotel}
                  onChange={(e) => setMakkahHotel(e.target.value)}
                >
                  {MAKKAH_HOTELS.map((h) => (
                    <option key={h.name} value={h.name}>
                      {h.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label>{lang === 'bn' ? 'মদিনা হোটেল' : 'Madinah Hotel'}</label>
                <select
                  value={madinahHotel}
                  onChange={(e) => setMadinahHotel(e.target.value)}
                >
                  {MADINAH_HOTELS.map((h) => (
                    <option key={h.name} value={h.name}>
                      {h.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label>{lang === 'bn' ? 'ট্রান্সপোর্ট' : 'Transport'}</label>
                <select
                  value={transportType}
                  onChange={(e) => setTransportType(e.target.value)}
                >
                  {TRANSPORT_OPTIONS.map((t) => (
                    <option key={t.name} value={t.name}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <label className="visa-check">
              <input
                type="checkbox"
                checked={visaIncluded}
                onChange={(e) => setVisaIncluded(e.target.checked)}
              />
              <span>
                {lang === 'bn'
                  ? 'উমরাহ ভিসা অন্তর্ভুক্ত করুন'
                  : 'Include Umrah Visa'}
              </span>
            </label>

            <div className="umrah-price-box">
              <div>
                <span>
                  {lang === 'bn' ? 'জনপ্রতি আনুমানিক খরচ:' : 'Estimated Per Person:'}
                </span>
                <strong>{formatBDT(pricePerPerson)}</strong>
              </div>
              <div>
                <span>
                  {lang === 'bn'
                    ? `মোট খরচ (${travelers} জন):`
                    : `Total Package (${travelers} pax):`}
                </span>
                <strong>{formatBDT(totalPackageCost)}</strong>
              </div>
            </div>

            <div className="umrah-grid">
              <div>
                <label>{lang === 'bn' ? 'আপনার নাম *' : 'Full Name *'}</label>
                <input
                  type="text"
                  required
                  value={contact.name}
                  onChange={(e) => setContact({ ...contact, name: e.target.value })}
                />
              </div>
              <div>
                <label>{lang === 'bn' ? 'ফোন নম্বর *' : 'Phone / WhatsApp *'}</label>
                <input
                  type="tel"
                  required
                  value={contact.phone}
                  onChange={(e) => setContact({ ...contact, phone: e.target.value })}
                />
              </div>
              <div>
                <label>{lang === 'bn' ? 'ইমেইল *' : 'Email *'}</label>
                <input
                  type="email"
                  required
                  value={contact.email}
                  onChange={(e) => setContact({ ...contact, email: e.target.value })}
                />
              </div>
              <div>
                <label>{lang === 'bn' ? 'নোট' : 'Notes'}</label>
                <input
                  type="text"
                  value={contact.notes}
                  onChange={(e) => setContact({ ...contact, notes: e.target.value })}
                />
              </div>
            </div>

            {errorMsg && <p className="err-text">{errorMsg}</p>}
            {submittedRef && (
              <p className="ok-text">
                Saved! Reference: <strong>{submittedRef}</strong> (Admin & customer emails sent)
              </p>
            )}

            <button type="submit" disabled={submitting} className="umrah-submit-btn">
              {submitting
                ? lang === 'bn'
                  ? 'সংরক্ষণ ও মেইল পাঠানো হচ্ছে...'
                  : 'Saving & Sending Mail...'
                : lang === 'bn'
                ? 'প্যাকেজ সংরক্ষণ ও মেইল পাঠান ✓'
                : 'Save Package & Send Email ✓'}
            </button>
          </form>
        </div>
      </div>

      <style jsx>{`
        .umrah-builder-section {
          padding: 28px 0;
        }
        .umrah-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          padding: 20px;
        }
        .umrah-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
          margin: 12px 0;
        }
        .umrah-grid label {
          display: block;
          font-size: 0.82rem;
          font-weight: 700;
          margin-bottom: 4px;
        }
        .umrah-grid input,
        .umrah-grid select {
          width: 100%;
          padding: 8px 10px;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
        }
        .visa-check {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 0.85rem;
          font-weight: 600;
          margin: 6px 0 12px;
        }
        .umrah-price-box {
          display: flex;
          justify-content: space-between;
          background: #eff6ff;
          border: 1px solid #bfdbfe;
          border-radius: 10px;
          padding: 12px 16px;
          margin-bottom: 14px;
        }
        .umrah-price-box strong {
          display: block;
          font-size: 1.05rem;
          color: #1d4ed8;
        }
        .umrah-submit-btn {
          background: #1d5ce6;
          color: #ffffff;
          border: none;
          border-radius: 8px;
          padding: 10px 18px;
          font-weight: 700;
          cursor: pointer;
        }
        .err-text {
          color: #dc2626;
          font-size: 0.85rem;
        }
        .ok-text {
          color: #15803d;
          font-size: 0.85rem;
        }
        @media (max-width: 720px) {
          .umrah-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </section>
  );
}