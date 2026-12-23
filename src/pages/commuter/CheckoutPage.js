import {onlinePayment} from '../../services/checkout';
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';

export default function CheckoutPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [reservation, setReservation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  const fetchReservation = useCallback(async () => {
    try {
      const res = await api.get('/bookings/'+id);
      const found = res.data.data.reservation;
      if (found) {
        setReservation(found);
      } else {
        alert('Booking not found');
        navigate('/commuter/find-parking');
      }
    } catch (error) {
      console.error('Failed to load reservation', error);
    } finally {
      setLoading(false);
    }
  }, [id,navigate]);
  useEffect(()=>{fetchReservation()},[fetchReservation]);

  const [now,setNow]=useState(Date.now);
  const [issue,setIssue]=useState('');
  useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),1000);return ()=>clearInterval(timer)},[]);
  const left=Math.max(0,Math.ceil((Date.parse(reservation?.holdExpiresAt)-now)/1000));
  const handlePayment = async online => {
    setIssue('');
    setProcessing(true);
    try {
      if(online)await onlinePayment(id);else await api.post(`/bookings/${id}/pay`, {});
      navigate(`/commuter/booking-success/${id}`);
    } catch (error) {
      setIssue(error.response?.data?.message||error.message);fetchReservation();
      setProcessing(false);
    }
  };

  if (loading) return <div className="container mt-5 text-center">Loading checkout...</div>;
  if (!reservation) return <div className="alert alert-warning m-3">Reservation unavailable. <button onClick={()=>navigate("/commuter/bookings")} className="btn btn-outline-secondary btn-sm">My bookings</button></div>;

  return (
    <div className="container mt-5 mb-5 animate-fade-in" style={{maxWidth: '800px'}}>
      <h2 className="fw-bold mb-4">Complete Your Booking</h2><div className="alert alert-info">{reservation.status==='pending'&&left>0?'Bay held for '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):'This checkout is closed.'}</div>
      {issue&&<p role="alert" className="alert alert-danger">{issue}</p>}
      <div className="row g-4">
        <div className="col-md-7">
          <div className="ps-card h-100">
            <div className="ps-card-header bg-light">
              <h5 className="mb-0">Booking Summary</h5>
            </div>
            {reservation.parkingLot?.images && reservation.parkingLot.images.length > 0 && (
              <div style={{ height: '180px', overflow: 'hidden' }}>
                <img src={reservation.parkingLot.images[0]} alt="Lot" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            )}
            <div className="ps-card-body">
              <div className="d-flex justify-content-between mb-3 border-bottom pb-2">
                <span className="text-muted">Parking Facility</span>
                <span className="fw-bold">{reservation.parkingLot.name}</span>
              </div>
              <div className="d-flex justify-content-between mb-3 border-bottom pb-2">
                <span className="text-muted">Guaranteed Slot</span>
                <span className="fw-bold text-primary">{reservation.parkingSlot.slotNumber} ({reservation.parkingSlot.type})</span>
              </div>
              <div className="d-flex justify-content-between mb-3 border-bottom pb-2">
                <span className="text-muted">Check-In</span>
                <span className="fw-bold">{new Date(reservation.startTime).toLocaleString()}</span>
              </div>
              <div className="d-flex justify-content-between mb-3 border-bottom pb-2">
                <span className="text-muted">Check-Out</span>
                <span className="fw-bold">{new Date(reservation.endTime).toLocaleString()}</span>
              </div>
              <div className="d-flex justify-content-between mb-3">
                <span className="text-muted">Vehicle</span>
                <span className="fw-bold">{reservation.vehicle?.licensePlate || 'Unknown'}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-5">
          <div className="ps-card h-100">
            <div className="ps-card-header bg-dark text-white">
              <h5 className="mb-0">Payment Details</h5>
            </div>
            <div className="ps-card-body">
              <div className="d-flex justify-content-between mb-2">
                <span className="text-muted">Owner share</span>
                <span>₹{reservation.ownerAmount?.toFixed(2)}</span>
              </div>
              <div className="d-flex justify-content-between mb-3 border-bottom pb-3">
                <span className="text-muted">Included platform commission</span>
                <span>₹{reservation.commission?.toFixed(2)}</span>
              </div>
              <div className="d-flex justify-content-between mb-4 fs-4 fw-bold">
                <span>Total</span>
                <span>₹{reservation.totalAmount?.toFixed(2)}</span>
              </div>

              <p>Cancel before arrival. Online refunds require staff processing. Extra time is payable at the garage.</p>
              {reservation.status==='pending'&&left>0&&<>
              {!reservation.orderId&&<button disabled={processing} className="btn btn-primary w-100" onClick={()=>handlePayment(false)}>Confirm · pay at garage</button>}
              {reservation.onlineAvailable&&reservation.totalAmount>=1&&<button disabled={processing} className="btn btn-outline-primary w-100 mt-2" onClick={()=>handlePayment(true)}>Pay ₹{reservation.totalAmount.toFixed(2)} online</button>}
              {reservation.orderId&&<small>Online checkout started. Check payment status before retrying.</small>}</>}
              <button className="btn btn-link w-100" onClick={()=>navigate('/commuter/bookings')}>My bookings</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
