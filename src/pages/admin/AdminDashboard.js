import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {Link} from 'react-router-dom';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    users: 0, owners: 0, lots: 0, slots: 0, activeBookings: 0, totalBookings: 0, gmv: 0, platformRevenue: 0
  });
  const [loading, setLoading] = useState(true);
  const [error,setError]=useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/analytics/admin-dashboard');
        setStats(res.data.data.dashboard);
      } catch (err) {
        setError(err.response?.data?.message||"Unable to retrieve platform metrics.");
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if(error)return <div className="alert alert-danger">{error}</div>;
  if (loading) return <div className="container mt-4">Loading platform data...</div>;

  return (
    <div className="container admin-overview mb-5">
      <div className="overview-heading d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <h2 className="fw-bold">Platform Overview</h2>
        <button className="btn btn-outline-dark btn-sm" onClick={()=>{const csv="Metric,Value\n"+Object.entries(stats).map(([k,v])=>k+","+v).join("\n");const url=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));const a=document.createElement("a");a.href=url;a.download="parking-platform-report.csv";a.click();URL.revokeObjectURL(url);}}>Export CSV</button>
      </div>

      <div className="row g-4 mb-4">
        {/* Core Metrics */}
        <div className="col-md-3">
          <div className="ps-card border-0 bg-primary text-white shadow-sm h-100">
            <div className="ps-card-body">
              <span className="text-uppercase small opacity-75">Gross Booking Value</span>
              <h2 className="fw-bold mb-0">₹{stats.gmv.toLocaleString()}</h2>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="ps-card border-0 bg-dark text-white shadow-sm h-100">
            <div className="ps-card-body">
              <span className="text-uppercase small opacity-75">Platform Revenue</span>
              <h2 className="fw-bold mb-0 text-success">₹{stats.platformRevenue.toLocaleString()}</h2>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="ps-card border-0 bg-light shadow-sm h-100">
            <div className="ps-card-body">
              <span className="text-uppercase small text-muted">Total Bookings</span>
              <h2 className="fw-bold mb-0 text-dark">{stats.totalBookings.toLocaleString()}</h2>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="ps-card border-0 bg-light shadow-sm h-100">
            <div className="ps-card-body">
              <span className="text-uppercase small text-muted">Active Bookings</span>
              <h2 className="fw-bold mb-0 text-primary">{stats.activeBookings.toLocaleString()}</h2>
              {stats.totalBookings>0&&<div className="ratio-track" title="Active share of bookings"><span style={{width:(100*stats.activeBookings/stats.totalBookings)+'%'}}/></div>}
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-md-6">
          <div className="ps-card">
            <div className="ps-card-header bg-white border-bottom">
              <h5 className="mb-0 fw-bold">Network Infrastructure</h5>
            </div>
            <div className="ps-card-body">
              <ul className="list-group list-group-flush">
                <li className="list-group-item d-flex justify-content-between px-0">
                  <span className="text-muted">Parking Lots</span>
                  <span className="fw-bold">{stats.lots}</span>
                </li>
                <li className="list-group-item d-flex justify-content-between px-0">
                  <span className="text-muted">Total Mapped Slots</span>
                  <span className="fw-bold">{stats.slots.toLocaleString()}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="ps-card">
            <div className="ps-card-header bg-white border-bottom">
              <h5 className="mb-0 fw-bold">User Base</h5>
            </div>
            <div className="ps-card-body">
              <ul className="list-group list-group-flush">
                <li className="list-group-item d-flex justify-content-between px-0">
                  <span className="text-muted">Registered Commuters</span>
                  <span className="fw-bold">{stats.users.toLocaleString()}</span>
                </li>
                <li className="list-group-item d-flex justify-content-between px-0">
                  <span className="text-muted">Verified Owners</span>
                  <span className="fw-bold">{stats.owners}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="ps-card p-4 mt-4"><h5>Commission settings</h5><p>Adjust individual facility rates between 10% and 15%.</p><Link className="btn btn-secondary align-self-start" to="/admin/settings">Manage commissions</Link></div>
    </div>
  );
}
