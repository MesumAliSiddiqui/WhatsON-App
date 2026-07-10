import React, { useState } from 'react';
import axios from 'axios';
import { AreaChart, Area, XAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Send, Activity } from 'lucide-react';

const DashboardStats = () => {
  const [msg, setMsg] = useState({ title: '', details: '' });
  const data = [
    { name: 'Mon', users: 120 }, { name: 'Tue', users: 210 },
    { name: 'Wed', users: 180 }, { name: 'Thu', users: 350 },
    { name: 'Fri', users: 280 }, { name: 'Sat', users: 410 },
    { name: 'Sun', users: 390 },
  ];

  const handleBroadcast = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://192.168.100.228:3000/api/notifications/create', {
        ...msg,
        recipient: 'all',
        type: 'update'
      });
      if (res.data.status === 'Success') {
        alert("Success! Message broadcasted to all mobile users.");
        setMsg({ title: '', details: '' });
      }
    } catch (err) {
      alert("Error sending broadcast. Check console.");
    }
  };

  return (
    <div className="admin-panel-content container-fluid p-0">
      <div className="panel-header mb-4">
        <h1 className="main-title">Admin Dashboard</h1>
      </div>

      <div className="row g-4">
        {/* Chart Column */}
        <div className="col-12 col-md-6">
          <div className="content-card h-100">
            <div className="moderation-header">
              <Activity size={20} color="#008e6d" />
              <h3>Platform Growth</h3>
            </div>
            <div style={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Area type="monotone" dataKey="users" stroke="#008e6d" fill="#008e6d" fillOpacity={0.1} strokeWidth={3} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Broadcast Form Column */}
        <div className="col-12 col-md-6">
          <div className="content-card h-100">
            <div className="moderation-header">
              <Send size={20} color="#008e6d" />
              <h3>Global Broadcast</h3>
            </div>
            <form onSubmit={handleBroadcast}>
              <input 
                className="admin-input mb-3" 
                placeholder="Title (e.g. New Feature!)" 
                value={msg.title}
                onChange={(e) => setMsg({...msg, title: e.target.value})}
                required 
              />
              <textarea 
                className="admin-input mb-3" 
                placeholder="Message details..." 
                style={{ height: 120, resize: 'none' }}
                value={msg.details}
                onChange={(e) => setMsg({...msg, details: e.target.value})}
                required
              />
              <button type="submit" className="broadcast-btn">Broadcast to Mobile</button>
            </form>
          </div>
        </div>
      </div>

      {/* Scoped JSX Styling Block (Preserved exactly as you requested) */}
      <style>{`
        .admin-panel-content {
          width: 100%;
        }

        .panel-header {
          margin-bottom: 25px;
        }

        .main-title {
          font-size: 24px;
          font-weight: 700;
          color: #0f172a;
          margin: 0;
        }

        /* CARD */
        .content-card {
          background: #ffffff;
          border-radius: 22px;
          padding: 30px;
          border: 1px solid #eef2f7;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.03);
        }

        /* HEADER */
        .moderation-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 24px;
        }

        .moderation-header h3 {
          margin: 0;
          font-size: 18px;
          font-weight: 700;
          color: #0f172a;
        }

        /* BROADCAST INPUTS & BUTTONS */
        .admin-input {
          width: 100%;
          box-sizing: border-box;
          padding: 14px;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          background: #f8fafc;
          font-size: 14px;
          outline: none;
          transition: all 0.2s ease;
        }

        .admin-input:focus {
          border-color: #008e6d;
          background: white;
          box-shadow: 0 0 0 3px rgba(0, 142, 109, 0.05);
        }

        .broadcast-btn {
          background: #008e6d;
          color: white;
          border: none;
          padding: 14px 24px;
          border-radius: 12px;
          font-weight: 700;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.2s ease;
          width: 100%;
        }

        .broadcast-btn:hover {
          background: #007056;
          transform: translateY(-1px);
        }

        .broadcast-btn:active {
          transform: translateY(0);
        }
      `}</style>
    </div>
  );
};

export default DashboardStats;