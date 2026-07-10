import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Image as ImageIcon, Maximize2, RefreshCw, Search } from 'lucide-react';

const MediaManager = () => {
  const [media, setMedia] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(false);

  const SERVER_URL = process.env.REACT_APP_SERVER_URL;

  useEffect(() => {
    fetchMedia();
  }, []);

  const openBase64InNewTab = (base64String) => {
    try {
      const parts = base64String.split(';base64,');
      const contentType = parts[0].split(':')[1];
      const raw = window.atob(parts[1]);
      const rawLength = raw.length;
      const uInt8Array = new Uint8Array(rawLength);
      for (let i = 0; i < rawLength; ++i) { uInt8Array[i] = raw.charCodeAt(i); }
      const blob = new Blob([uInt8Array], { type: contentType });
      const blobUrl = URL.createObjectURL(blob);
      window.open(blobUrl, '_blank');
    } catch (error) {
      window.open(base64String, '_blank');
    }
  };

  const formatImageUrl = (path) => {
    if (!path || path === 'logo' || path === 'null') return null;
    if (path.startsWith('data:image') || path.startsWith('http')) return path;
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `${SERVER_URL}${cleanPath}`;
  };

  const fetchMedia = async () => {
    setLoading(true);
    try {
      const [eventsRes, venuesRes] = await Promise.all([
        axios.get(`${SERVER_URL}/api/events`),
        axios.get(`${SERVER_URL}/api/admin/venues`)
      ]);
      const extractedMedia = [];
      if (eventsRes.data.data) {
        eventsRes.data.data.forEach(event => {
          const validUrl = formatImageUrl(event.image);
          if (validUrl) extractedMedia.push({ url: validUrl, title: event.title || 'Untitled Event', origin: 'Event' });
        });
      }
      if (venuesRes.data.data) {
        venuesRes.data.data.forEach(venue => {
          const validUrl = formatImageUrl(venue.logo);
          if (validUrl) extractedMedia.push({ url: validUrl, title: venue.businessName || 'Untitled Venue', origin: 'Venue' });
        });
      }
      setMedia(extractedMedia);
    } catch (e) { console.error('Media Fetch Error:', e); }
    setLoading(false);
  };

  const filteredMedia = media.filter(
    item => item.origin?.toLowerCase().includes(filter.toLowerCase()) ||
    item.title?.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="admin-panel-content">
      <div className="card shadow-sm p-4" style={styles.card}>
        {/* Header with responsive flex properties */}
        <div className="d-flex flex-wrap gap-3 justify-content-between align-items-center mb-4" style={styles.header}>
          <div className="d-flex align-items-center gap-3">
            <div style={styles.iconWrapper}>
              <ImageIcon size={24} color="#6366f1" />
            </div>
            <div>
              <h2 style={styles.title}>Media Library</h2>
              <p style={styles.subtitle}>Review and manage your Base64 and hosted assets.</p>
            </div>
          </div>

          {/* Search container fixed to stay within bounds */}
          <div className="d-flex gap-2 flex-grow-1" style={{ maxWidth: '400px' }}>
            <div className="position-relative flex-grow-1">
              <Search size={18} style={styles.searchIcon} />
              <input 
                placeholder="Filter images..." 
                className="form-control" 
                style={styles.searchInput} 
                onChange={e => setFilter(e.target.value)} 
              />
            </div>
            <button onClick={fetchMedia} className="btn btn-outline-secondary" style={styles.refreshBtn}>
              <RefreshCw size={18} className={loading ? 'spin' : ''} />
            </button>
          </div>
        </div>

        {/* Bootstrap Responsive Grid */}
        <div className="row g-3">
          {filteredMedia.map((item, idx) => (
            <div key={idx} className="col-12 col-sm-6 col-md-4 col-lg-3">
              <div className="card h-100" style={styles.imageCard}>
                <div className="image-wrapper" style={styles.imageWrapper}>
                  <img src={item.url} alt={item.title} style={styles.img} onError={e => { e.target.src = 'https://via.placeholder.com/200?text=Invalid+Image'; }} />
                  <div className="media-overlay">
                    <button style={styles.iconBtn} onClick={() => openBase64InNewTab(item.url)}>
                      <Maximize2 size={18} strokeWidth={2.5} />
                    </button>
                  </div>
                </div>
                <div style={styles.imageMeta}>
                  <span style={{ ...styles.sourceTag, backgroundColor: item.origin === 'Venue' ? '#fef2f2' : '#eef2ff', color: item.origin === 'Venue' ? '#ef4444' : '#6366f1' }}>
                    {item.origin}
                  </span>
                  <p style={styles.imageName}>{item.title}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredMedia.length === 0 && !loading && (
          <div style={styles.emptyState}>
            <ImageIcon size={48} style={{ marginBottom: '10px', opacity: 0.5 }} />
            <p>No media files found.</p>
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .spin { animation: spin 1s linear infinite; }
        .image-wrapper:hover .media-overlay { opacity: 1; visibility: visible; }
        .media-overlay { position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.35); display: flex; align-items: center; justify-content: center; opacity: 0; visibility: hidden; transition: all 0.25s ease; backdrop-filter: blur(1px); }
      `}</style>
    </div>
  );
};

const styles = {
  card: { borderRadius: '16px', backgroundColor: '#fff', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' },
  header: { },
  iconWrapper: { padding: '10px', backgroundColor: '#eef2ff', borderRadius: '12px' },
  title: { fontSize: '20px', fontWeight: '700', color: '#0f172a', margin: 0 },
  subtitle: { fontSize: '13px', color: '#64748b', margin: 0 },
  searchIcon: { position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', zIndex: 1 },
  searchInput: { width: '100%', padding: '10px 10px 10px 40px', borderRadius: '10px', border: '1px solid #e2e8f0', backgroundColor: '#f8fafc', fontSize: '14px' },
  refreshBtn: { padding: '10px', borderRadius: '10px', border: '1px solid #e2e8f0', backgroundColor: '#fff', display: 'flex', alignItems: 'center' },
  imageCard: { borderRadius: '18px', border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 4px 14px rgba(0,0,0,0.06)', transition: 'all 0.25s ease' },
  imageWrapper: { position: 'relative', height: '170px', backgroundColor: '#f8fafc', overflow: 'hidden' },
  img: { width: '100%', height: '100%', objectFit: 'cover', display: 'block' },
  imageMeta: { padding: '14px' },
  sourceTag: { fontSize: '10px', textTransform: 'uppercase', fontWeight: '700', padding: '4px 8px', borderRadius: '6px', letterSpacing: '0.5px' },
  imageName: { fontSize: '13px', color: '#1e293b', fontWeight: '600', margin: '10px 0 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  iconBtn: { width: '42px', height: '42px', backgroundColor: '#ffffff', border: 'none', borderRadius: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#111827', boxShadow: '0 6px 16px rgba(0,0,0,0.18)' },
  emptyState: { textAlign: 'center', padding: '100px', color: '#94a3b8' }
};

export default MediaManager;