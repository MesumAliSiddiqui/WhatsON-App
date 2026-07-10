import 'bootstrap/dist/css/bootstrap.min.css';
import React, { useState, useEffect } from 'react';
import { Calendar, Users, LayoutDashboard, Settings, Menu, X, Image as ImageIcon, Lock, User, Eye, EyeOff, LogOut } from 'lucide-react';
import axios from 'axios';

// Component Imports
import EventManager from './components/EventManager';
import UserManager from './components/UserManager';
import Dashboard from './components/DashboardStats'; 
import SettingsManager from './components/SettingsManager'; 
import MediaManager from './components/MediaManager';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://192.168.100.228:3000/api';
const LOGO_URL = '/image23.png'; 

/**
 * LOGIN COMPONENT
 */
const Login = ({ onLogin }) => {
  const [adminId, setAdminId] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    const VALID_ID = "ADMIN_WHATS_ON_2026"; 
    const VALID_PASS = "admin123";

    if (adminId === VALID_ID && password === VALID_PASS) {
      localStorage.setItem('admin_token', 'authenticated_access_granted');
      onLogin();
    } else {
      setError('Invalid Admin ID or Password');
    }
  };

  return (
    <div style={authStyles.container} className="d-flex align-items-center justify-content-center">
      <div style={authStyles.loginCard}>
        <div style={authStyles.header}>
          <div style={authStyles.logoContainer}>
            <img src={LOGO_URL} alt="Logo" style={authStyles.logoImg} />
          </div>
          <h2 style={authStyles.title}>Admin Access</h2>
        </div>
        <form onSubmit={handleLogin} style={authStyles.form}>
          <div style={authStyles.inputGroup}>
            <User size={18} style={authStyles.icon} />
            <input type="text" placeholder="Admin ID" style={authStyles.input} value={adminId} onChange={(e) => setAdminId(e.target.value)} required />
          </div>
          <div style={authStyles.inputGroup}>
            <Lock size={18} style={authStyles.icon} />
            <input type={showPass ? "text" : "password"} placeholder="Password" style={authStyles.input} value={password} onChange={(e) => setPassword(e.target.value)} required />
            <button type="button" onClick={() => setShowPass(!showPass)} style={authStyles.eyeBtn}>
              {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {error && <p style={authStyles.errorText}>{error}</p>}
          <button type="submit" style={authStyles.loginBtn}>Enter Dashboard</button>
        </form>
      </div>
    </div>
  );
};

/**
 * MAIN APP COMPONENT
 */
function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(localStorage.getItem('admin_token') === 'authenticated_access_granted');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true); 
  const [stats, setStats] = useState({ events: 0, categories: 0, users: 0, media: 0 });

  useEffect(() => {
    if (isAuthenticated) fetchGlobalData();
  }, [isAuthenticated]);

  const fetchGlobalData = async () => {
    try {
      const [evRes, catRes, userRes] = await Promise.all([
        axios.get(`${BASE_URL}/events`),
        axios.get(`${BASE_URL}/admin/categories`),
        axios.get(`${BASE_URL}/admin/users`),
      ]);
      setStats({ events: evRes.data.data?.length || 0, categories: catRes.data.data?.length || 0, users: userRes.data.data?.length || 0, media: 0 });
    } catch (e) { console.log(e); }
  };

  const handleLogout = () => { localStorage.removeItem('admin_token'); setIsAuthenticated(false); };

  if (!isAuthenticated) return <Login onLogin={() => setIsAuthenticated(true)} />;

  return (
    <div style={styles.container} className="d-flex vh-100">
      {/* Sidebar */}
      <div style={{...styles.sidebar, width: isSidebarOpen ? '260px' : '80px' }}>
        
        <div style={styles.topSection}>
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} style={styles.toggleBtn}>
                {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            
            {isSidebarOpen && (
                <div style={styles.logoArea}>
                    <img src={LOGO_URL} alt="Logo" style={styles.sidebarLogo} />
                    <h1 style={styles.logoText}>WhatsOn</h1>
                </div>
            )}
        </div>
        
        <nav style={styles.nav}>
          <button onClick={() => setActiveTab('dashboard')} style={{...styles.navBtn, ...(activeTab === 'dashboard' ? styles.navBtnActive : {})}}>
            <LayoutDashboard size={20} /> {isSidebarOpen && "Dashboard"}
          </button>
          
          <button onClick={() => setActiveTab('events')} style={{...styles.navBtn, ...(activeTab === 'events' ? styles.navBtnActive : {})}}>
            <Calendar size={20} /> {isSidebarOpen && "Manage Events"}
          </button>

          <button onClick={() => setActiveTab('users')} style={{...styles.navBtn, ...(activeTab === 'users' ? styles.navBtnActive : {})}}>
            <Users size={20} /> {isSidebarOpen && "User Accounts"}
          </button>

          <button onClick={() => setActiveTab('media')} style={{...styles.navBtn, ...(activeTab === 'media' ? styles.navBtnActiveMedia : {})}}>
            <ImageIcon size={20} /> {isSidebarOpen && "Media Library"}
          </button>

          <button onClick={() => setActiveTab('settings')} style={{...styles.navBtn, ...(activeTab === 'settings' ? styles.navBtnActive : {})}}>
            <Settings size={20} /> {isSidebarOpen && "Categories/Cities"}
          </button>

          <button onClick={handleLogout} style={{...styles.navBtn, marginTop: 'auto', color: '#ff6b6b'}}>
            <LogOut size={20} /> {isSidebarOpen && "Sign Out"}
          </button>
        </nav>
      </div>

      {/* Main Content Area - Added flex-grow-1 and overflow-hidden to fix layout */}
      <div style={styles.main} className="flex-grow-1 overflow-hidden d-flex flex-column">
        <header style={styles.header}>
          <h2 style={styles.headerTitle}>{activeTab.toUpperCase()}</h2>
          <div style={styles.statsRow}>
            <div style={styles.statBox}><span style={styles.statLabel}>Events</span><span style={styles.statValue}>{stats.events}</span></div>
            <div style={styles.statBox}><span style={styles.statLabel}>Users</span><span style={styles.statValue}>{stats.users}</span></div>
          </div>
        </header>
        <div style={styles.content} className="flex-grow-1 overflow-auto">{activeTab === 'dashboard' ? <Dashboard /> : activeTab === 'events' ? <EventManager /> : activeTab === 'users' ? <UserManager /> : activeTab === 'media' ? <MediaManager /> : <SettingsManager />}</div>
      </div>
    </div>
  );
}

const authStyles = {
  container: { height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#042929' },
  loginCard: { width: '400px', padding: '40px', backgroundColor: '#fff', borderRadius: '24px', boxShadow: '0 10px 40px rgba(0,0,0,0.08)', textAlign: 'center' },
  logoContainer: { width: '70px', height: '70px', backgroundColor: '#f8fafc', borderRadius: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', overflow: 'hidden' },
  logoImg: { width: '100%', height: '100%', objectFit: 'contain' },
  title: { fontSize: '24px', fontWeight: '800', color: '#0f172a', margin: '0 0 8px' },
  subtitle: { fontSize: '14px', color: '#64748b', marginBottom: '30px' },
  form: { display: 'flex', flexDirection: 'column', gap: '15px' },
  inputGroup: { position: 'relative', display: 'flex', alignItems: 'center' },
  icon: { position: 'absolute', left: '15px', color: '#94a3b8' },
  input: { width: '100%', padding: '12px 15px 12px 45px', borderRadius: '12px', border: '1px solid #e2e8f0', backgroundColor: '#f8fafc', fontSize: '15px', outline: 'none' },
  eyeBtn: { position: 'absolute', right: '15px', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' },
  loginBtn: { marginTop: '10px', padding: '14px', backgroundColor: '#6366f1', color: '#fff', border: 'none', borderRadius: '12px', fontWeight: '700', fontSize: '16px', cursor: 'pointer' },
  errorText: { color: '#ef4444', fontSize: '13px', fontWeight: '500', margin: 0 }
};

const styles = {
  container: { display: 'flex', height: '100vh', backgroundColor: '#f4f7f6' },
  sidebar: { backgroundColor: '#042929', color: '#fff', padding: '20px', display: 'flex', flexDirection: 'column', transition: 'width 0.3s ease' },
  topSection: { display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '30px' },
  toggleBtn: { background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', padding: '8px', borderRadius: '8px', cursor: 'pointer' },
  logoArea: { display: 'flex', alignItems: 'center', gap: '10px' },
  sidebarLogo: { width: '30px', height: '30px', borderRadius: '6px' },
  logoText: { fontSize: '18px', margin: 0 },
  nav: { display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 },
  navBtn: { display: 'flex', alignItems: 'center', gap: '15px', padding: '12px', border: 'none', backgroundColor: 'transparent', color: '#aaa', cursor: 'pointer', borderRadius: '8px', fontSize: '14px' },
  navBtnActive: { backgroundColor: '#008E6D', color: '#fff' },
  navBtnActiveMedia: { backgroundColor: '#6366f1', color: '#fff' },
  main: { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' },
  header: { backgroundColor: '#fff', padding: '20px 40px', display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #eee' },
  content: { padding: '30px', overflowY: 'auto' },
  statBox: { textAlign: 'center', marginLeft: '20px' },
  statLabel: { fontSize: '10px', color: '#999' },
  statValue: { display: 'block', fontSize: '16px', fontWeight: 'bold' }
};

export default App;