import { NextResponse } from 'next/server';
import db from '@/lib/mysql';
import {
  generateReferenceCode,
  sendInquiryEmails,
} from '@/lib/inquiryMailer';

export async function POST(request) {
  try {
    const body = await request.json();
    const { contact = {}, umrahData = {}, lang = 'en' } = body;

    if (!contact.name || !contact.phone || !contact.email) {
      return NextResponse.json(
        { success: false, error: 'Name, phone, and email are required.' },
        { status: 400 }
      );
    }

    const referenceCode = generateReferenceCode('UMR');

    await db.query(
      `INSERT INTO umrah_inquiries (
        reference_code, customer_name, customer_phone, customer_email, notes,
        package_name, duration_days, travelers, makkah_hotel, madinah_hotel,
        transport_type, visa_included, price_per_person, total_package_cost
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        referenceCode,
        contact.name.trim(),
        contact.phone.trim(),
        contact.email.trim(),
        contact.notes || '',
        umrahData.packageName || 'Custom Umrah Package',
        Number(umrahData.durationDays || 7),
        Number(umrahData.travelers || 1),
        umrahData.makkahHotel || '',
        umrahData.madinahHotel || '',
        umrahData.transportType || 'Private AC Transfer',
        umrahData.visaIncluded ? 1 : 0,
        Number(umrahData.pricePerPerson || 0),
        Number(umrahData.totalPackageCost || 0),
      ]
    );

    const emailSent = await sendInquiryEmails({
      referenceCode,
      inquiryType: 'Umrah Package Builder',
      contact,
      lang,
      summaryRows: [
        { label: 'Reference', value: referenceCode },
        { label: 'Package', value: umrahData.packageName || 'Custom Umrah Package' },
        { label: 'Duration', value: `${umrahData.durationDays || 7} Days` },
        { label: 'Travelers', value: `${umrahData.travelers || 1}` },
        { label: 'Makkah Hotel', value: umrahData.makkahHotel || 'N/A' },
        { label: 'Madinah Hotel', value: umrahData.madinahHotel || 'N/A' },
        { label: 'Transport', value: umrahData.transportType || 'N/A' },
        { label: 'Umrah Visa', value: umrahData.visaIncluded ? 'Included' : 'Not Included' },
        {
          label: 'Total Package Cost',
          value: `৳${Number(umrahData.totalPackageCost || 0).toLocaleString('en-US')} (৳${Number(
            umrahData.pricePerPerson || 0
          ).toLocaleString('en-US')}/pax)`,
        },
      ],
    });

    await db.query(
      'UPDATE umrah_inquiries SET email_sent = ? WHERE reference_code = ?',
      [emailSent ? 1 : 0, referenceCode]
    );

    return NextResponse.json({
      success: true,
      referenceCode,
      emailSent,
    });
  } catch (error) {
    console.error('POST /api/send-umrah-quote error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to save Umrah inquiry or send email.' },
      { status: 500 }
    );
  }
}