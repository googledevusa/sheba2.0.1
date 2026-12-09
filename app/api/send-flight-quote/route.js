import { NextResponse } from 'next/server';
import db from '@/lib/mysql';
import {
  generateReferenceCode,
  sendInquiryEmails,
} from '@/lib/inquiryMailer';

export async function POST(request) {
  try {
    const body = await request.json();
    const { contact = {}, flightData = {}, lang = 'en' } = body;

    if (!contact.name || !contact.phone || !contact.email) {
      return NextResponse.json(
        { success: false, error: 'Name, phone, and email are required.' },
        { status: 400 }
      );
    }

    const referenceCode = generateReferenceCode('FLT');

    await db.query(
      `INSERT INTO flight_inquiries (
        reference_code, customer_name, customer_phone, customer_email, notes,
        trip_type, from_route, to_route, depart_date, return_date, second_leg,
        travelers, cabin_class, airline, departure_time, arrival_time,
        price_per_person, total_flight_cost
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        referenceCode,
        contact.name.trim(),
        contact.phone.trim(),
        contact.email.trim(),
        contact.notes || '',
        flightData.tripType || 'One Way',
        flightData.from || '',
        flightData.to || '',
        flightData.departDate || '',
        flightData.returnDate || 'N/A',
        flightData.secondLeg || 'N/A',
        Number(flightData.travelers || 1),
        flightData.cabinClass || 'Economy',
        flightData.airline || '',
        flightData.departureTime || '',
        flightData.arrivalTime || '',
        Number(flightData.pricePerPerson || 0),
        Number(flightData.totalFlightCost || 0),
      ]
    );

    const emailSent = await sendInquiryEmails({
      referenceCode,
      inquiryType: 'Flight Search',
      contact,
      lang,
      summaryRows: [
        { label: 'Reference', value: referenceCode },
        { label: 'Route', value: `${flightData.from || ''} → ${flightData.to || ''}` },
        { label: 'Trip Type', value: flightData.tripType || 'One Way' },
        {
          label: 'Dates',
          value: `${flightData.departDate || ''}${
            flightData.returnDate && flightData.returnDate !== 'N/A'
              ? ` ↔ ${flightData.returnDate}`
              : ''
          }`,
        },
        { label: 'Airline', value: flightData.airline || 'N/A' },
        {
          label: 'Schedule',
          value: `Dep: ${flightData.departureTime || 'N/A'} | Arr: ${
            flightData.arrivalTime || 'N/A'
          }`,
        },
        {
          label: 'Travelers & Class',
          value: `${flightData.travelers || 1} (${flightData.cabinClass || 'Economy'})`,
        },
        {
          label: 'Estimated Cost',
          value: `৳${Number(flightData.totalFlightCost || 0).toLocaleString('en-US')} (৳${Number(
            flightData.pricePerPerson || 0
          ).toLocaleString('en-US')}/pax)`,
        },
      ],
    });

    await db.query(
      'UPDATE flight_inquiries SET email_sent = ? WHERE reference_code = ?',
      [emailSent ? 1 : 0, referenceCode]
    );

    return NextResponse.json({
      success: true,
      referenceCode,
      emailSent,
    });
  } catch (error) {
    console.error('POST /api/send-flight-quote error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to save flight inquiry or send email.' },
      { status: 500 }
    );
  }
}