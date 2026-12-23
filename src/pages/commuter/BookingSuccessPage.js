import ReturnToCar from '../../components/ReturnToCar';
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import { QRCodeSVG } from 'qrcode.react';

export default function BookingSuccessPage() {
  const { id } = useParams();
  const [snapshot,setSnapshot] = useState(null);
  const [failed,setFailed] = useState(false);
  const latest = useRef(0);
  const fetchReservation = useCallback(async () => {
    const request = ++latest.current;
    try {
      const response = await api.get('/bookings/'+id);
      if (request !== latest.current) return;
      const current = response.data.data.reservation;
      if (!current || current._id !== id) throw new Error('Pass mismatch');
      setSnapshot(previous => {
        const prior = previous?.current;
        const sameVisit = prior?._id === id;
        const moved = sameVisit && prior.parkingSlot?._id !== current.parkingSlot?._id;
        return { current, checked: new Date(), from: moved ? prior.parkingSlot?.slotNumber : sameVisit ? previous.from : null };
      });
      setFailed(false);
    } catch {
      if (request === latest.current) setFailed(true);
    }
  }, [id]);

  useEffect(() => {
    const refresh = () => { if (!document.hidden) fetchReservation(); };
    const invalidate = () => { ++latest.current; };
    const offline = () => { invalidate(); setFailed(true); };
    const timer = setInterval(refresh,30000);
    fetchReservation();
    window.addEventListener('ps-inventory',refresh);
    window.addEventListener('online',refresh);
    window.addEventListener('offline',offline);
    document.addEventListener('visibilitychange',refresh);
    return () => {
      invalidate();
      clearInterval(timer);
      window.removeEventListener('ps-inventory',refresh);
      window.removeEventListener('online',refresh);
      window.removeEventListener('offline',offline);
      document.removeEventListener('visibilitychange',refresh);
    };
  },[fetchReservation]);

  const reservation = snapshot?.current;
  if (failed) return <div className="container py-5 text-center" role="alert">
    <h2>We couldn’t verify your pass</h2>
    <p>Check your connection or ask the attendant to confirm the current bay.</p>
    <button className="btn btn-primary" onClick={fetchReservation}>Check again</button>
    <Link className="btn btn-link" to="/commuter/bookings">My bookings</Link>
  </div>;
  if (reservation?._id !== id) return <div className="container py-5 text-center" role="status">Checking your pass…</div>;

  if(!['paid','due'].includes(reservation.paymentStatus)||!['confirmed','active'].includes(reservation.status)||!reservation.passCode)return <div className="p-4">No valid parking pass for this reservation. <Link to="/commuter/bookings">My bookings</Link></div>;
  return (
    <div className="container mt-5 mb-5 d-flex justify-content-center">
      <div className="digital-pass-wrapper" style={{maxWidth: '400px', width: '100%'}}>
        <div className="text-center mb-4">
          <h2 className="text-success"><i className="bi bi-check-circle-fill"></i></h2>
          <h3 className="fw-bold">Parking pass</h3>
          <p className="text-muted">{reservation.paymentStatus==='paid'?'Payment received.':'Pay ₹'+(reservation.totalAmount-(reservation.amountPaid||0)).toFixed(2)+' at the garage.'}</p>
        </div>

        {snapshot.from && <div role="status" className="alert alert-success">
          <strong>Bay changed from {snapshot.from} to {reservation.parkingSlot.slotNumber}</strong>
          <div>Use this pass instead of an earlier copy.</div>
        </div>}
        <div className="ps-card border-0 shadow-lg" style={{ borderRadius: '20px', overflow: 'hidden' }}>
          {/* Ticket Header */}
          <div className="bg-dark text-white p-4 text-center position-relative">
            <h5 className="mb-1">{reservation.parkingLot.name}</h5>
            <p className="mb-0 opacity-75 small">{reservation.parkingLot.address?.street}</p>
            
            {/* Cutouts for ticket effect */}
            <div style={{ position: 'absolute', bottom: '-15px', left: '-15px', width: '30px', height: '30px', backgroundColor: 'var(--ps-background)', borderRadius: '50%' }}></div>
            <div style={{ position: 'absolute', bottom: '-15px', right: '-15px', width: '30px', height: '30px', backgroundColor: 'var(--ps-background)', borderRadius: '50%' }}></div>
          </div>

          {reservation.parkingLot?.images && reservation.parkingLot.images.length > 0 && (
            <div style={{ height: '140px', overflow: 'hidden' }}>
              <img src={reservation.parkingLot.images[0]} alt="Lot" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          )}

          {/* Ticket Body */}
          <div className="bg-white p-4" style={{ borderTop: '2px dashed #e2e8f0' }}>
            <div className="row text-center mb-4">
              <div className="col-6 border-end">
                <span className="text-muted small text-uppercase d-block mb-1">Slot</span>
                <span className="fs-3 fw-bold text-primary">{reservation.parkingSlot.slotNumber}</span>
              </div>
              <div className="col-6">
                <span className="text-muted small text-uppercase d-block mb-1">Vehicle</span>
                <span className="fs-5 fw-bold mt-1 d-block">{reservation.vehicle?.licensePlate}</span>
              </div>
            </div>

            <div className="bg-light rounded p-3 mb-4">
              <div className="d-flex justify-content-between mb-2">
                <span className="text-muted small">Check-In</span>
                <span className="fw-bold small">{new Date(reservation.startTime).toLocaleString()}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span className="text-muted small">Check-Out</span>
                <span className="fw-bold small">{new Date(reservation.endTime).toLocaleString()}</span>
              </div>
              <div className="d-flex justify-content-between">
                <span className="text-muted small">Status</span>
                <span className="fw-bold text-success small text-uppercase">{reservation.status}</span>
              </div>
            </div>

            {/* QR Code */}
            <div className="text-center mb-2">
              <span className="text-muted small d-block mb-2">{reservation.status==='confirmed'?'Show at entry':'Already checked in'}</span>
              {reservation.status==='confirmed' && <> <div className="d-inline-block p-2 border rounded">
                {reservation.status==='confirmed'&&<QRCodeSVG value={reservation.passCode || reservation._id} size={150} />}
              </div>
              <span className="d-block mt-2 font-monospace small text-muted">{reservation.passCode}</span></>}
            </div>
          </div>
        </div>

        <div className="mt-3"><ReturnToCar booking={reservation}/></div>
        <div className="text-center mt-3 small">
          Checked at {snapshot.checked.toLocaleTimeString('en-IN')}
          <button className="btn btn-link btn-sm ms-1" onClick={fetchReservation}>Refresh pass</button>
        </div>
        <div className="text-center mt-4 d-flex flex-wrap gap-2">
          <Link to="/commuter/bookings" className="btn btn-outline-primary w-50">View Bookings</Link>
          {reservation.parkingLot.location?.coordinates&&<a className="btn btn-outline-primary" target="_blank" rel="noreferrer" href={'https://www.google.com/maps/dir/?api=1&destination='+reservation.parkingLot.location.coordinates.slice().reverse().join(',')}>Directions</a>}
          <button className="btn btn-primary w-50"  onClick={() => window.print()}>Save Pass</button>
        </div>
      </div>
    </div>
  );
}
