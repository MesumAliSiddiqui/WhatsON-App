import React, { useState, useEffect, useMemo } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community';
import axios from 'axios';

import {
  UserX,
  UserCheck,
  Mail,
  ShieldAlert,
  X,
  User,
  Calendar,
  Layers
} from 'lucide-react';

ModuleRegistry.registerModules([AllCommunityModule]);

const BASE_URL = 'http://192.168.100.228:3000/api';

const UserManager = () => {
  const [rowData, setRowData] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/admin/users`);
      if (res.data.status === 'Success') {
        setRowData(res.data.data);
      }
    } catch (e) {
      console.error('User Fetch Error:', e);
    }
  };

  const toggleUserStatus = async (id, currentStatus) => {
    const action = currentStatus === 'active' ? 'block' : 'activate';

    if (window.confirm(`Are you sure you want to ${action} this user?`)) {
      try {
        const newStatus = currentStatus === 'active' ? 'blocked' : 'active';

        await axios.put(`${BASE_URL}/admin/users/${id}`, {
          status: newStatus,
        });

        if (selectedUser && selectedUser.id === id) {
          setSelectedUser(prev => ({ ...prev, status: newStatus }));
        }

        fetchUsers();
      } catch (e) {
        alert('Failed to update user status.');
      }
    }
  };

  const columnDefs = useMemo(
    () => [
      {
        headerName: 'User ID',
        field: 'id',
        width: 140,
        pinned: 'left',
        cellClass: 'd-flex-center',
        cellRenderer: (p) => {
          const userId = p.data?.id || 'N/A';
          return (
            <span 
              className="user-id-link" 
              onClick={() => setSelectedUser(p.data)}
              title="Click to view full user profile details"
            >
              {userId}
            </span>
          );
        }
      },
      {
        headerName: 'User',
        field: 'fullName',
        flex: 1.6,
        filter: true,
        cellClass: 'd-flex-center-start',
        cellRenderer: (p) => {
          const name = p.data.fullName || 'No Name';

          const initials = name
            .split(' ')
            .filter(Boolean)
            .map((n) => n[0])
            .join('')
            .slice(0, 2)
            .toUpperCase();

          const resolvedSrc = p.data.profilePic;

          return (
            <div className="user-cell" onClick={() => setSelectedUser(p.data)} style={{ cursor: 'pointer' }}>
              {resolvedSrc ? (
                <img 
                  src={resolvedSrc} 
                  className="user-img-avatar" 
                  alt={name}
                  onError={(e) => {
                    e.target.style.display = 'none';
                    const fallbackAvatar = e.target.parentElement.querySelector('.user-avatar');
                    if (fallbackAvatar) {
                      fallbackAvatar.style.display = 'flex';
                    }
                  }}
                />
              ) : null}
              
              <div 
                className="user-avatar" 
                style={{ display: resolvedSrc ? 'none' : 'flex' }}
              >
                {initials}
              </div>

              <div className="user-info">
                <span className="user-name">{name}</span>
                <span className="user-sub">Member</span>
              </div>
            </div>
          );
        },
      },
      {
        headerName: 'Username',
        field: 'userName',
        flex: 1,
        filter: true,
        cellClass: 'd-flex-center-start',
        cellRenderer: (p) => (
          <span className="username-text">
            @{p.data.userName || 'unknown'}
          </span>
        ),
      },
      {
        headerName: 'Email',
        field: 'email',
        flex: 1.7,
        cellClass: 'd-flex-center-start',
        cellRenderer: (p) => (
          <div className="email-cell">
            <Mail size={15} />
            <span>{p.data.email}</span>
          </div>
        ),
      },
      {
        headerName: 'Status',
        field: 'status',
        width: 150,
        cellClass: 'd-flex-center-start',
        cellRenderer: (p) => {
          const status = p.data.status || 'active';
          const isActive = status === 'active';

          return (
            <div className={isActive ? 'status-active' : 'status-blocked'}>
              {status.toUpperCase()}
            </div>
          );
        },
      },
      {
        headerName: 'Actions',
        width: 120,
        cellClass: 'd-flex-center',
        cellRenderer: (p) => {
          const isBlocked = p.data.status === 'blocked';

          return (
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleUserStatus(p.data.id, p.data.status);
              }}
              className={isBlocked ? 'action-btn-active' : 'action-btn-block'}
            >
              {isBlocked ? <UserCheck size={18} /> : <UserX size={18} />}
            </button>
          );
        },
      },
    ],
    []
  );

  return (
    <div className="user-manager-wrapper container-fluid p-3 p-md-4">
      <div className="row">
        <div className="col-12">
          <div className="content-card">
            {/* Header */}
            <div className="moderation-header mb-4">
              <div className="icon-badge">
                <ShieldAlert size={22} color="#008E6D" />
              </div>

              <div>
                <h3>Community Moderation</h3>
                <p className="mb-0">Monitor account activity and manage user access.</p>
              </div>
            </div>

            {/* AG GRID */}
            <div className="ag-theme-quartz custom-grid-container">
              <AgGridReact
                theme="legacy"
                rowData={rowData}
                columnDefs={columnDefs}
                pagination={true}
                paginationPageSize={10}
                paginationPageSizeSelector={[10, 20, 50]}
                rowHeight={72}
                animateRows={true}
                suppressCellFocus={true}
                defaultColDef={{
                  sortable: true,
                  resizable: true,
                  floatingFilter: true,
                  flex: 1,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* USER DETAILS MODAL POPUP */}
      {selectedUser && (
        <div className="modal-overlay" onClick={() => setSelectedUser(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close-btn" onClick={() => setSelectedUser(null)}>
              <X size={20} />
            </button>
            
            <div className="modal-profile-header">
              {selectedUser.profilePic ? (
                <img 
                  src={selectedUser.profilePic} 
                  className="modal-large-avatar" 
                  alt={selectedUser.fullName}
                  onError={(e) => { 
                    e.target.style.display = 'none';
                    const modalFallback = e.target.parentElement.querySelector('.modal-large-avatar-fallback');
                    if (modalFallback) {
                      modalFallback.style.display = 'flex';
                    }
                  }}
                />
              ) : null}
              
              <div 
                className="modal-large-avatar-fallback"
                style={{ display: selectedUser.profilePic ? 'none' : 'flex' }}
              >
                {(selectedUser.fullName || 'U').split(' ').filter(Boolean).map(n => n[0]).join('').slice(0,2).toUpperCase()}
              </div>
              
              <h2>{selectedUser.fullName || 'No Name Provided'}</h2>
              <span className="modal-username-tag">@{selectedUser.userName || 'unknown'}</span>
              
              <div className={selectedUser.status === 'active' ? 'status-active' : 'status-blocked'} style={{ marginTop: '12px' }}>
                {(selectedUser.status || 'active').toUpperCase()}
              </div>
            </div>

            <hr className="modal-divider" />

            <div className="modal-info-grid">
              <div className="modal-info-item">
                <div className="modal-info-icon"><User size={18} color="#64748b" /></div>
                <div>
                  <label>Database User ID</label>
                  <p className="selectable-id">{selectedUser.id ? String(selectedUser.id) : 'N/A'}</p>
                </div>
              </div>

              <div className="modal-info-item">
                <div className="modal-info-icon"><Mail size={18} color="#64748b" /></div>
                <div>
                  <label>Email Address</label>
                  <p>{selectedUser.email || 'N/A'}</p>
                </div>
              </div>

              <div className="modal-info-item">
                <div className="modal-info-icon"><Layers size={18} color="#64748b" /></div>
                <div>
                  <label>Account Assignment</label>
                  <p>Community Member</p>
                </div>
              </div>

              <div className="modal-info-item">
                <div className="modal-info-icon"><Calendar size={18} color="#64748b" /></div>
                <div>
                  <label>Account Control Actions</label>
                  <div style={{ marginTop: '4px' }}>
                    <button
                      onClick={() => toggleUserStatus(selectedUser.id, selectedUser.status)}
                      className={selectedUser.status === 'blocked' ? 'modal-action-btn active-mod' : 'modal-action-btn block-mod'}
                    >
                      {selectedUser.status === 'blocked' ? 'Activate Account' : 'Restrict Account'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Styles */}
      <style>{`
        .user-manager-wrapper {
          width: 100%;
        }
        .content-card {
          background: #ffffff;
          border-radius: 22px;
          padding: 30px;
          border: 1px solid #eef2f7;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.03);
        }
        .moderation-header {
          display: flex;
          align-items: center;
          gap: 16px;
          margin-bottom: 28px;
        }
        .icon-badge {
          width: 52px;
          height: 52px;
          border-radius: 14px;
          background: #f0fdfa;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .moderation-header h3 {
          margin: 0;
          font-size: 20px;
          font-weight: 700;
          color: #0f172a;
        }
        .moderation-header p {
          margin-top: 4px;
          color: #64748b;
          font-size: 14px;
        }
        .user-id-link {
          color: #008e6d;
          font-weight: 700;
          cursor: pointer;
          background: #f0fdfa;
          padding: 4px 10px;
          border-radius: 8px;
          border: 1px solid #ccfbf1;
          transition: all 0.2s;
          font-family: monospace;
          font-size: 12px;
          max-width: 110px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          display: block;
        }
        .user-id-link:hover {
          background: #008e6d;
          color: #ffffff;
          border-color: #008e6d;
        }
        .custom-grid-container {
          width: 100%;
          height: 650px;
          border-radius: 18px;
          overflow: hidden;
        }
        .ag-theme-quartz {
          --ag-font-size: 14px;
          --ag-font-family: 'Inter', sans-serif;
          --ag-background-color: #ffffff;
          --ag-header-background-color: #ffffff;
          --ag-header-foreground-color: #64748b;
          --ag-row-border-color: #f1f5f9;
          --ag-border-color: #eef2f7;
          --ag-row-hover-color: #f8fafc;
          --ag-selected-row-background-color: #ecfeff;
          --ag-header-height: 58px;
          --ag-row-height: 72px;
          border: 1px solid #eef2f7;
        }
        .d-flex-center {
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
        }
        .d-flex-center-start {
          display: flex !important;
          align-items: center !important;
          justify-content: flex-start !important;
        }
        .ag-header {
          border-bottom: 1px solid #e2e8f0 !important;
        }
        .ag-header-cell-label {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.8px;
          text-transform: uppercase;
          color: #94a3b8;
        }
        .ag-paging-panel {
          height: 55px !important;
          border-top: 1px solid #eef2f7 !important;
          color: #64748b;
          font-weight: 600;
        }
        .ag-root-wrapper {
          border: none !important;
        }
        .user-cell {
          display: flex;
          align-items: center;
          gap: 12px;
          height: 100%;
        }
        .user-img-avatar {
          width: 42px;
          height: 42px;
          border-radius: 50%;
          object-fit: cover;
          border: 1px solid #e2e8f0;
        }
        .user-avatar {
          width: 42px;
          height: 42px;
          border-radius: 50%;
          background: linear-gradient(135deg, #008e6d, #00b894);
          color: white;
          font-size: 14px;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .user-info {
          display: flex;
          flex-direction: column;
          justify-content: center;
        }
        .user-name {
          font-weight: 700;
          color: #0f172a;
          line-height: 1.3;
        }
        .user-sub {
          font-size: 12px;
          color: #94a3b8;
          line-height: 1.2;
        }
        .username-text {
          color: #008e6d;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          text-decoration: none;
        }
        .email-cell {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #334155;
        }
        .status-active, .status-blocked {
          padding: 4px 12px;
          border-radius: 12px;
          font-size: 11px;
          font-weight: 700;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          height: auto;
          line-height: 1;
          box-sizing: border-box;
        }
        .status-active {
          background: #dcfce7;
          color: #166534;
          border: 1px solid #bbf7d0;
        }
        .status-blocked {
          background: #fef2f2;
          color: #dc2626;
          border: 1px solid #fecaca;
        }
        .action-btn-block, .action-btn-active {
          width: 38px;
          height: 38px;
          border: none;
          border-radius: 12px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .action-btn-block {
          background: #fef2f2;
          color: #dc2626;
        }
        .action-btn-active {
          background: #ecfdf5;
          color: #059669;
        }
        .action-btn-block:hover, .action-btn-active:hover {
          transform: scale(1.08);
        }
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(15, 23, 42, 0.4);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 9999;
        }
        .modal-card {
          background: #ffffff;
          width: 480px;
          max-width: 90%;
          border-radius: 24px;
          padding: 35px;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.15);
          position: relative;
          border: 1px solid #f1f5f9;
        }
        .modal-close-btn {
          position: absolute;
          top: 20px;
          right: 20px;
          background: #f1f5f9;
          border: none;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: #64748b;
          transition: all 0.2s;
        }
        .modal-close-btn:hover {
          background: #e2e8f0;
          color: #0f172a;
        }
        .modal-profile-header {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }
        .modal-large-avatar {
          width: 110px;
          height: 110px;
          border-radius: 50%;
          object-fit: cover;
          border: 4px solid #ffffff;
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08);
          margin-bottom: 14px;
          background: #f8fafc;
        }
        .modal-large-avatar-fallback {
          width: 110px;
          height: 110px;
          border-radius: 50%;
          background: linear-gradient(135deg, #008e6d, #00b894);
          color: #ffffff;
          font-size: 32px;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08);
          margin-bottom: 14px;
        }
        .modal-profile-header h2 {
          margin: 0;
          font-size: 22px;
          font-weight: 700;
          color: #0f172a;
        }
        .modal-username-tag {
          color: #008e6d;
          font-weight: 600;
          font-size: 14px;
          margin-top: 2px;
        }
        .modal-divider {
          border: 0;
          height: 1px;
          background: #f1f5f9;
          margin: 25px 0;
        }
        .modal-info-grid {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .modal-info-item {
          display: flex;
          gap: 14px;
          align-items: flex-start;
        }
        .modal-info-icon {
          width: 36px;
          height: 36px;
          background: #f8fafc;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border: 1px solid #e2e8f0;
        }
        .modal-info-item label {
          display: block;
          font-size: 12px;
          color: #94a3b8;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 2px;
        }
        .modal-info-item p {
          margin: 0;
          font-size: 15px;
          font-weight: 600;
          color: #334155;
        }
        .modal-info-item .selectable-id {
          font-family: monospace;
          background: #f1f5f9;
          padding: 2px 6px;
          border-radius: 4px;
          font-size: 13px;
        }
        .modal-action-btn {
          border: none;
          padding: 8px 16px;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s;
        }
        .modal-action-btn.block-mod {
          background: #fef2f2;
          color: #dc2626;
          border: 1px solid #fecaca;
        }
        .modal-action-btn.block-mod:hover {
          background: #dc2626;
          color: white;
        }
        .modal-action-btn.active-mod {
          background: #ecfdf5;
          color: #059669;
          border: 1px solid #a7f3d0;
        }
        .modal-action-btn.active-mod:hover {
          background: #059669;
          color: white;
        }
      `}</style>
    </div>
  );
};

export default UserManager;