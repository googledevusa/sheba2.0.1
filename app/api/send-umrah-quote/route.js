import { NextResponse } from 'next/server';
import db from '@/lib/mysql';
import {
  generateReferenceCode,
  sendInquiryEmails,
} from '@/lib/inquiryMailer';

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      contact = {},
      umrahData = {},
      selections = {},
      lang = 'en',
    } = body;

    const customerName = String(contact.name || body.name || '').trim();
    const customerPhone = String(contact.phone || body.phone || '').trim();
    const customerEmail = String(contact.email || body.email || '').trim();
    const customerNotes = String(contact.notes || body.notes || '').trim();

    if (!customerName || !customerPhone) {
      return NextResponse.json(
        { success: false, error: 'Name and phone number are required.' },
        { status: 400 }
      );
    }

    const referenceCode = generateReferenceCode('UMR');

    const packageName =
      umrahData.packageName ||
      body.packageName ||
      'Custom Umrah Package';
    const durationDays = Number(
      umrahData.durationDays ?? umrahData.duration ?? body.duration ?? 7
    );
    const travelers = Math.max(
      1,
      Number(umrahData.travelers ?? body.travelers ?? 1)
    );
    const makkahHotel =
      umrahData.makkahHotel ||
      selections.makkahHotel ||
      body.makkahHotel ||
      'Custom Selection';
    const madinahHotel =
      umrahData.madinahHotel ||
      selections.madinahHotel ||
      body.madinahHotel ||
      'Custom Selection';
    const transportType =
      umrahData.transportType ||
      selections.transport ||
      body.transportType ||
      'Custom Selection';
    const visaIncluded =
      umrahData.visaIncluded !== undefined
        ? Boolean(umrahData.visaIncluded)
        : selections.visa !== undefined
        ? Boolean(selections.visa)
        : true;

    const totalPackageCost = Number(
      umrahData.totalPackageCost ??
        umrahData.totalPrice ??
        body.totalPrice ??
        0
    );
    const pricePerPerson = Number(
      umrahData.pricePerPerson ??
        (travelers > 0 ? Math.round(totalPackageCost / travelers) : totalPackageCost)
    );

    await db.query(
      `INSERT INTO umrah_inquiries (
        reference_code, customer_name, customer_phone, customer_email, notes,
        package_name, duration_days, travelers, makkah_hotel, madinah_hotel,
        transport_type, visa_included, price_per_person, total_package_cost
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        referenceCode,
        customerName,
        customerPhone,
        customerEmail,
        customerNotes,
        packageName,
        durationDays,
        travelers,
        makkahHotel,
        madinahHotel,
        transportType,
        visaIncluded ? 1 : 0,
        pricePerPerson,
        totalPackageCost,
      ]
    );

    let emailSent = false;
    let mailError = '';

    try {
      emailSent = await sendInquiryEmails({
        referenceCode,
        inquiryType: 'Umrah Package Builder',
        contact: {
          name: customerName,
          phone: customerPhone,
          email: customerEmail,
          notes: customerNotes,
        },
        lang,
        summaryRows: [
          { label: 'Reference', value: referenceCode },
          { label: 'Package', value: packageName },
          { label: 'Duration', value: `${durationDays} Days` },
          { label: 'Travelers', value: `${travelers}` },
          { label: 'Makkah Hotel', value: makkahHotel },
          { label: 'Madinah Hotel', value: madinahHotel },
          { label: 'Transport', value: transportType },
          { label: 'Umrah Visa', value: visaIncluded ? 'Included' : 'Not Included' },
          {
            label: 'Total Package Cost',
            value: `৳${totalPackageCost.toLocaleString('en-US')} (৳${pricePerPerson.toLocaleString('en-US')}/pax)`,
          },
        ],
      });

      await db.query(
        'UPDATE umrah_inquiries SET email_sent = ? WHERE reference_code = ?',
        [emailSent ? 1 : 0, referenceCode]
      );
    } catch (smtpErr) {
      console.error('SMTP error in /api/send-umrah-quote:', smtpErr);
      mailError = smtpErr?.message || 'Email delivery failed';
    }

    return NextResponse.json({
      success: true,
      saved: true,
      referenceCode,
      emailSent,
      mailWarning: mailError || undefined,
    });
  } catch (error) {
    console.error('POST /api/send-umrah-quote error:', error);
    return NextResponse.json(
      {
        success: false,
        error: `Failed to save Umrah inquiry: ${error.message}`,
      },
      { status: 500 }
    );
  }
}