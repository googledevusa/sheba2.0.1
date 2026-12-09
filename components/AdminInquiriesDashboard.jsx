'use client';

import { useEffect, useState } from 'react';

export default function AdminInquiriesDashboard() {
  const [activeTab, setActiveTab] = useState('all');
  const [flights, setFlights] = useState([]);
  const [umrah, setUmrah] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadInquiries = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/inquiries?type=all', {
        cache: 'no-store',
      });
      const data = await res.json();
      setFlights(Array.isArray(data?.flights) ? data.flights : []);
      setUmrah(Array.isArray(data?.umrah) ? data.umrah : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInquiries();
  }, []);

  const handleStatusChange = async (source, id, status) => {
    await fetch('/api/admin/inquiries', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ source, id, status }),
    });
    loadInquiries();
  };

  const formatBDT = (amount) => `৳${Number(amount || 0).toLocaleString('en-US')}`;

  return (
    <div className="admin-inq-wrap">
      <div className="admin-inq-header">
        <h2>Saved Travel Search & Umrah Package Inquiries</h2>
        <div className="admin-inq-tabs">
          <button
            type="button"
            className={activeTab === 'all' ? 'active' : ''}
            onClick={() => setActiveTab('all')}
          >
            All ({flights.length + umrah.length})
          </button>
          <button
            type="button"
            className={activeTab === 'flights' ? 'active' : ''}
            onClick={() => setActiveTab('flights')}
          >
            Flight Searches ({flights.length})
          </button>
          <button
            type="button"
            className={activeTab === 'umrah' ? 'active' : ''}
            onClick={() => setActiveTab('umrah')}
          >
            Umrah Packages ({umrah.length})
          </button>
        </div>
      </div>

      {loading ? (
        <p>Loading saved inquiries...</p>
      ) : (
        <>
          {(activeTab === 'all' || activeTab === 'flights') && (
            <div className="inq-block">
              <h3>Flight Search Inquiries</h3>
              <div className="inq-table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Ref</th>
                      <th>Customer</th>
                      <th>Route & Dates</th>
                      <th>Flight & Class</th>
                      <th>Cost</th>
                      <th>Mail</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {flights.map((row) => (
                      <tr key={row.id}>
                        <td>{row.reference_code}</td>
                        <td>
                          <strong>{row.customer_name}</strong>
                          <div>{row.customer_phone}</div>
                          <div>{row.customer_email}</div>
                        </td>
                        <td>
                          {row.from_route} → {row.to_route}
                          <div>
                            {row.depart_date}
                            {row.return_date && row.return_date !== 'N/A'
                              ? ` ↔ ${row.return_date}`
                              : ''}
                          </div>
                        </td>
                        <td>
                          {row.airline}
                          <div>
                            {row.cabin_class} • {row.travelers} pax
                          </div>
                        </td>
                        <td>
                          <strong>{formatBDT(row.total_flight_cost)}</strong>
                        </td>
                        <td>{row.email_sent ? 'Sent ✓' : 'Pending'}</td>
                        <td>
                          <select
                            value={row.status || 'new'}
                            onChange={(e) =>
                              handleStatusChange('flight', row.id, e.target.value)
                            }
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {(activeTab === 'all' || activeTab === 'umrah') && (
            <div className="inq-block">
              <h3>Umrah Package Builder Inquiries</h3>
              <div className="inq-table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Ref</th>
                      <th>Customer</th>
                      <th>Package & Duration</th>
                      <th>Hotels & Transport</th>
                      <th>Total Cost</th>
                      <th>Mail</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {umrah.map((row) => (
                      <tr key={row.id}>
                        <td>{row.reference_code}</td>
                        <td>
                          <strong>{row.customer_name}</strong>
                          <div>{row.customer_phone}</div>
                          <div>{row.customer_email}</div>
                        </td>
                        <td>
                          <strong>{row.package_name}</strong>
                          <div>
                            {row.duration_days} Days • {row.travelers} pax
                          </div>
                        </td>
                        <td>
                          <div>Makkah: {row.makkah_hotel}</div>
                          <div>Madinah: {row.madinah_hotel}</div>
                          <div>{row.transport_type}</div>
                        </td>
                        <td>
                          <strong>{formatBDT(row.total_package_cost)}</strong>
                        </td>
                        <td>{row.email_sent ? 'Sent ✓' : 'Pending'}</td>
                        <td>
                          <select
                            value={row.status || 'new'}
                            onChange={(e) =>
                              handleStatusChange('umrah', row.id, e.target.value)
                            }
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      <style jsx>{`
        .admin-inq-wrap {
          padding: 20px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
        }
        .admin-inq-header {
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 18px;
        }
        .admin-inq-tabs {
          display: flex;
          gap: 8px;
        }
        .admin-inq-tabs button {
          padding: 7px 12px;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          background: #f8fafc;
          font-weight: 700;
          cursor: pointer;
        }
        .admin-inq-tabs button.active {
          background: #1d5ce6;
          color: #ffffff;
          border-color: #1d5ce6;
        }
        .inq-block {
          margin-bottom: 24px;
        }
        .inq-table-scroll {
          overflow-x: auto;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.84rem;
        }
        th,
        td {
          padding: 10px 12px;
          border: 1px solid #e2e8f0;
          text-align: left;
          vertical-align: top;
        }
        th {
          background: #f1f5f9;
          font-weight: 700;
        }
      `}</style>
    </div>
  );
}