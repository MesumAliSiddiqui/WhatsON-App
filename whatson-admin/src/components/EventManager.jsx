import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { Trash2, Calendar, CheckCircle, Search, X, User, Tag, Ticket, Info } from 'lucide-react';
import { AgGridReact } from 'ag-grid-react';
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community';

// Registering modules is required for v33+
ModuleRegistry.registerModules([AllCommunityModule]);

const BASE_URL = 'http://192.168.100.228:3000/api';

const EventManager = () => {
  const [rowData, setRowData] = useState([]);
  const [gridApi, setGridApi] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/events`);
      if (res.data.status === 'Success') {
        setRowData(res.data.data);
      }
    } catch (e) {
      console.error("Fetch Error:", e);
    }
  };

  const deleteEvent = async (id) => {
    if (window.confirm("Are you sure you want to delete this event?")) {
      try {
        await axios.delete(`${BASE_URL}/events/delete/${id}`);
        if (selectedEvent && selectedEvent._id === id) {
          setSelectedEvent(null);
        }
        fetchEvents();
      } catch (e) {
        alert("Failed to delete event.");
      }
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await axios.put(`${BASE_URL}/admin/events/status`, { id, status });
      if (selectedEvent && selectedEvent._id === id) {
        setSelectedEvent(prev => ({ ...prev, status }));
      }
      fetchEvents();
    } catch (e) {
      alert("Failed to update status.");
    }
  };

  const onGridReady = (params) => {
    setGridApi(params.api);
  };

  const onSearchChange = (e) => {
    setSearchText(e.target.value);
    if (gridApi) {
      gridApi.setGridOption('quickFilterText', e.target.value);
    }
  };

  const columnDefs = useMemo(() => [
    {
      headerName: "#",
      valueGetter: "node.rowIndex + 1",
      width: 80,
      pinned: 'left',
      cellClass: 'd-flex-center',
      cellRenderer: (p) => (
        <span 
          className="event-id-link" 
          onClick={() => setSelectedEvent(p.data)}
          title="View Event Details"
        >
          {p.value}
        </span>
      )
    },
    {
      headerName: "Image",
      field: "image",
      width: 110,
      cellClass: 'd-flex-center',
      cellRenderer: (p) =>
        p.value ? (
          <img
            src={p.value}
            alt="event"
            className="event-img-avatar"
            onClick={() => setSelectedEvent(p.data)}
            style={{ cursor: 'pointer' }}
          />
        ) : null,
    },
    {
      headerName: "Title",
      field: "title",
      flex: 2,
      cellClass: 'd-flex-center-start',
      cellRenderer: (p) => (
        <span 
          className="event-title-clickable" 
          onClick={() => setSelectedEvent(p.data)}
        >
          {p.value}
        </span>
      )
    },
    {
      headerName: "Creator",
      field: "creator",
      flex: 1,
      cellClass: 'd-flex-center-start',
    },
    {
      headerName: "Category",
      field: "category",
      width: 150,
      cellClass: 'd-flex-center-start',
    },
    {
      headerName: "Price",
      field: "price",
      width: 120,
      cellClass: 'd-flex-center-start',
      valueFormatter: (p) =>
        !p.value || p.value === '0'
          ? 'Free'
          : `£${p.value}`,
    },
    {
      headerName: "Status",
      field: "status",
      width: 140,
      cellClass: 'd-flex-center-start',
      cellRenderer: (p) => {
        const isApproved = p.data.status === 'approved';
        return (
          <div className={isApproved ? 'status-active-badge' : 'status-pending-badge'}>
            {(p.data.status || 'PENDING').toUpperCase()}
          </div>
        );
      },
    },
    {
      headerName: "Actions",
      width: 180,
      cellClass: 'd-flex-center',
      cellRenderer: (p) => (
        <div className="action-container-cell">
          {p.data.status !== 'approved' && (
            <button
              onClick={() => updateStatus(p.data._id, 'approved')}
              className="action-btn-approve"
            >
              <CheckCircle size={18} />
            </button>
          )}
          <button
            onClick={() => deleteEvent(p.data._id)}
            className="action-btn-delete"
          >
            <Trash2 size={18} />
          </button>
        </div>
      ),
    },
  ], [gridApi]);

  return (
    <div className="admin-panel-content container-fluid p-4">
      <div className="content-card shadow-sm border-0">
        <div className="moderation-header-wrapper d-flex align-items-center justify-content-between mb-4">
          <div className="header-left-side d-flex align-items-center gap-3">
            <div className="icon-badge">
              <Calendar size={22} color="#008e6d" />
            </div>
            <div>
              <h3 className="m-0">Event Management</h3>
              <p className="m-0">Monitor community listings and verify content accuracy.</p>
            </div>
          </div>

          <div className="search-bar-container">
            <Search size={18} className="search-icon-inside" />
            <input
              type="text"
              placeholder="Search events..."
              value={searchText}
              onChange={onSearchChange}
              className="search-input-field form-control"
            />
          </div>
        </div>

        <div className="ag-theme-quartz custom-grid-container shadow-sm">
          <AgGridReact
            theme="legacy"
            onGridReady={onGridReady}
            rowData={rowData}
            columnDefs={columnDefs}
            pagination={true}
            paginationPageSize={10}
            paginationPageSizeSelector={[10, 20, 50]}
            rowHeight={72}
            animateRows={true}
            suppressCellFocus={true}
            quickFilterText={searchText}
            defaultColDef={{
              sortable: true,
              resizable: true,
              flex: 1,
            }}
          />
        </div>
      </div>

      {/* EVENT DETAILED MODAL OVERLAY */}
      {selectedEvent && (
        <div className="modal-overlay" onClick={() => setSelectedEvent(null)}>
          <div className="modal-card shadow-lg" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close-btn" onClick={() => setSelectedEvent(null)}>
              <X size={20} />
            </button>

            <div className="modal-image-container">
              {selectedEvent.image ? (
                <img 
                  src={selectedEvent.image} 
                  className="modal-banner-img" 
                  alt={selectedEvent.title}
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              ) : (
                <div className="modal-banner-placeholder">
                  <Calendar size={40} color="#94a3b8" />
                  <span>No Event Image Provided</span>
                </div>
              )}
            </div>

            <div className="modal-body-content p-4">
              <div className="modal-title-row d-flex justify-content-between align-items-start mb-3">
                <h2 className="m-0">{selectedEvent.title || 'Untitled Event'}</h2>
                <div className={selectedEvent.status === 'approved' ? 'status-active-badge' : 'status-pending-badge'}>
                  {(selectedEvent.status || 'PENDING').toUpperCase()}
                </div>
              </div>

              <p className="modal-description-text text-muted mb-4">
                {selectedEvent.description || 'No additional details or descriptions were submitted for this event.'}
              </p>

              <hr className="modal-divider my-3" />

              <div className="modal-info-grid row g-3">
                <div className="modal-info-item col-12 col-md-6">
                  <div className="modal-info-icon"><User size={16} color="#64748b" /></div>
                  <div>
                    <label>Organized / Created By</label>
                    <p className="m-0 fw-bold">{selectedEvent.creator || 'Unknown Account'}</p>
                  </div>
                </div>

                <div className="modal-info-item col-12 col-md-6">
                  <div className="modal-info-icon"><Tag size={16} color="#64748b" /></div>
                  <div>
                    <label>Event Category</label>
                    <p className="m-0 fw-bold">{selectedEvent.category || 'Uncategorized'}</p>
                  </div>
                </div>

                <div className="modal-info-item col-12 col-md-6">
                  <div className="modal-info-icon"><Ticket size={16} color="#64748b" /></div>
                  <div>
                    <label>Admission Price</label>
                    <p className="m-0 fw-bold">{!selectedEvent.price || selectedEvent.price === '0' ? 'Free Admission' : `£${selectedEvent.price}`}</p>
                  </div>
                </div>

                <div className="modal-info-item col-12 col-md-6">
                  <div className="modal-info-icon"><Info size={16} color="#64748b" /></div>
                  <div>
                    <label>Database Reference ID</label>
                    <p className="selectable-id m-0">{selectedEvent._id}</p>
                  </div>
                </div>
              </div>

              <div className="modal-action-footer d-flex gap-2 justify-content-end pt-3 mt-3">
                {selectedEvent.status !== 'approved' && (
                  <button 
                    className="modal-btn-approve btn btn-success" 
                    onClick={() => updateStatus(selectedEvent._id, 'approved')}
                  >
                    <CheckCircle size={16} className="me-2" /> Approve Event
                  </button>
                )}
                <button 
                  className="modal-btn-delete btn btn-danger" 
                  onClick={() => deleteEvent(selectedEvent._id)}
                >
                  <Trash2 size={16} className="me-2" /> Delete Listing
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Embedded Style Block (Untouched) */}
      <style>{`
        /* --- LAYOUT WRAPPERS --- */
        .admin-panel-content {
          padding: 40px;
          background-color: #f8f9fa;
          min-height: 100vh;
          font-family: 'Inter', -apple-system, sans-serif;
        }

        /* --- CARD STYLING --- */
        .content-card {
          background: #ffffff;
          border-radius: 20px;
          padding: 32px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.03);
          border: 1px solid #f1f5f9;
        }

        .moderation-header-wrapper {
          display: flex; 
          justify-content: space-between; 
          align-items: center;
          margin-bottom: 30px;
          gap: 16px;
        }

        .header-left-side {
          display: flex; 
          align-items: center; 
          gap: 15px;
        }

        .icon-badge {
          background: #f0fdfa;
          padding: 12px;
          border-radius: 12px;
          display: flex;
          align-items: center;
        }

        .moderation-header-wrapper h3 {
          font-size: 19px;
          font-weight: 700;
          color: #1e293b;
          margin: 0;
        }

        .moderation-header-wrapper p {
          font-size: 14px;
          color: #64748b;
          margin: 4px 0 0 0;
        }

        /* --- CELL SPECIFIC HOVERS & CLICKS --- */
        .event-id-link {
          color: #008e6d;
          font-weight: 700;
          cursor: pointer;
          background: #f0fdfa;
          padding: 4px 10px;
          border-radius: 8px;
          border: 1px solid #ccfbf1;
          transition: all 0.2s;
        }

        .event-id-link:hover {
          background: #008e6d;
          color: #ffffff;
          border-color: #008e6d;
        }

        .event-title-clickable {
          font-weight: 700;
          color: #1e293b;
          cursor: pointer;
          transition: color 0.2s ease;
        }

        .event-title-clickable:hover {
          color: #008e6d;
          text-decoration: underline;
        }

        /* --- SEARCH BAR --- */
        .search-bar-container {
          position: relative; 
          width: 300px;
        }

        .search-icon-inside {
          position: absolute; 
          left: 12px; 
          top: 50%; 
          transform: translateY(-50%); 
          color: #64748b;
          pointer-events: none;
        }

        .search-input-field {
          width: 100%;
          box-sizing: border-box;
          padding: 10px 10px 10px 40px;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          background-color: #f8fafc;
          font-size: 14px;
          outline: none;
          transition: border-color 0.2s ease;
        }

        .search-input-field:focus {
          border-color: #008e6d;
        }

        /* --- AG-GRID LAYOUT WRAPPER --- */
        .custom-grid-container {
          width: 100%;
          height: 650px;
          border-radius: 18px;
          overflow: hidden;
        }

        /* Quartz Theme Customization */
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
          --ag-border-radius: 16px;
          border: 1px solid #eef2f7;
        }

        /* FORCE ROW CELL FLEX VERTICAL ALIGNMENT */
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

        /* Header UI adjustments */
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

        .ag-row {
          transition: all 0.2s ease;
        }

        /* Remove grid outline borders */
        .ag-root-wrapper {
          border: none !important;
        }

        /* Pagination Controls Row */
        .ag-paging-panel {
          border-top: 1px solid #f1f5f9 !important;
          color: #64748b;
          font-weight: 600;
          height: 55px !important;
        }

        /* Custom Scrollbar configuration */
        .ag-body-horizontal-scroll::-webkit-scrollbar,
        .ag-body-vertical-scroll::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }

        .ag-body-horizontal-scroll::-webkit-scrollbar-thumb,
        .ag-body-vertical-scroll::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 10px;
        }

        /* --- CELLS, BADGES & AVATARS --- */
        .event-img-avatar {
          width: 46px;
          height: 46px;
          border-radius: 12px;
          object-fit: cover;
          border: 1px solid #e2e8f0;
        }

        .status-active-badge, .status-pending-badge {
          padding: 6px 14px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 700;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          height: 32px;
          box-sizing: border-box;
          text-transform: uppercase;
        }

        .status-active-badge {
          background: #dcfce7;
          color: #166534;
          border: 1px solid #bbf7d0;
        }

        .status-pending-badge {
          background: #fef3c7;
          color: #92400e;
          border: 1px solid #fde68a;
        }

        .action-container-cell {
          display: flex; 
          gap: 10px; 
          align-items: center;
          justify-content: center;
          height: 100%;
        }

        .action-btn-approve {
          width: 36px;
          height: 36px;
          background: #008e6d; 
          color: white; 
          border: none; 
          border-radius: 8px; 
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
        }

        .action-btn-approve:hover {
          background-color: #006b52;
          transform: scale(1.08);
        }

        .action-btn-delete {
          width: 36px;
          height: 36px;
          background: none;
          border: none;
          color: #ef4444;
          cursor: pointer;
          border-radius: 8px;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .action-btn-delete:hover {
          background-color: #fef2f2;
          transform: scale(1.08);
        }

        /* --- DETAILED MODAL LAYER STYLING --- */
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
          animation: modalFadeIn 0.2s ease-out;
        }

        .modal-card {
          background: #ffffff;
          width: 520px;
          max-width: 92%;
          border-radius: 24px;
          overflow: hidden;
          box-shadow: 0 25px 60px rgba(0, 0, 0, 0.15);
          position: relative;
          border: 1px solid #f1f5f9;
          animation: modalSlideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .modal-close-btn {
          position: absolute;
          top: 16px;
          right: 16px;
          background: rgba(255, 255, 255, 0.85);
          backdrop-filter: blur(4px);
          border: none;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: #1e293b;
          z-index: 10;
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
          transition: all 0.2s;
        }

        .modal-close-btn:hover {
          background: #ffffff;
          transform: scale(1.05);
        }

        .modal-image-container {
          width: 100%;
          height: 220px;
          background: #f1f5f9;
          position: relative;
        }

        .modal-banner-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .modal-banner-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 10px;
          color: #94a3b8;
          font-weight: 500;
          font-size: 14px;
        }

        .modal-body-content {
          padding: 30px;
        }

        .modal-title-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 14px;
          margin-bottom: 12px;
        }

        .modal-body-content h2 {
          margin: 0;
          font-size: 22px;
          font-weight: 800;
          color: #0f172a;
          line-height: 1.3;
        }

        .modal-description-text {
          font-size: 14px;
          color: #64748b;
          line-height: 1.6;
          margin: 0 0 20px 0;
        }

        .modal-divider {
          border: 0;
          height: 1px;
          background: #f1f5f9;
          margin: 20px 0;
        }

        .modal-info-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 20px;
          margin-bottom: 25px;
        }

        .modal-info-item {
          display: flex;
          gap: 12px;
          align-items: flex-start;
        }

        .modal-info-icon {
          width: 34px;
          height: 34px;
          background: #f8fafc;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border: 1px solid #e2e8f0;
        }

        .modal-info-item label {
          display: block;
          font-size: 11px;
          color: #94a3b8;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 2px;
        }

        .modal-info-item p {
          margin: 0;
          font-size: 14px;
          font-weight: 600;
          color: #334155;
        }

        .modal-info-item .selectable-id {
          font-family: monospace;
          background: #f1f5f9;
          padding: 2px 6px;
          border-radius: 4px;
          font-size: 12px;
          word-break: break-all;
        }

        .modal-action-footer {
          display: flex;
          gap: 12px;
          justify-content: flex-end;
          border-top: 1px solid #f1f5f9;
          padding-top: 20px;
        }

        .modal-btn-approve, .modal-btn-delete {
          border: none;
          padding: 10px 18px;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          transition: all 0.2s;
        }

        .modal-btn-approve {
          background: #008e6d;
          color: white;
        }

        .modal-btn-approve:hover {
          background: #006b52;
          transform: translateY(-1px);
        }

        .modal-btn-delete {
          background: #fef2f2;
          color: #dc2626;
          border: 1px solid #fecaca;
        }

        .modal-btn-delete:hover {
          background: #dc2626;
          color: white;
          border-color: #dc2626;
        }

        @keyframes modalFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes modalSlideUp {
          from { transform: translateY(15px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default EventManager;