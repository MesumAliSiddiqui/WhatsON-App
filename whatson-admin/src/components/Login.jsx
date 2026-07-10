import React, { useState } from 'react';
import { Lock, User, Eye, EyeOff } from 'lucide-react';

const Login = ({ onLogin }) => {
  const [adminId, setAdminId] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    const VALID_ID = process.env.REACT_APP_ADMIN_ID;
    const VALID_PASS = process.env.REACT_APP_ADMIN_PASS;

    if (adminId === VALID_ID && password === VALID_PASS) {
      localStorage.setItem('admin_token', 'authenticated_access_granted');
      onLogin();
    } else {
      setError('Invalid Admin ID or Password');
    }
  };

  return (
    <div className="container-fluid vh-100 d-flex align-items-center justify-content-center" style={styles.container}>
      <div className="col-11 col-sm-8 col-md-4 p-4 bg-white shadow-sm" style={styles.loginCard}>
        <div style={styles.header}>
          <div style={styles.logoCircle}>
            <Lock size={28} color="#6366f1" />
          </div>
          <h2 style={styles.title}>Admin Access</h2>
          <p style={styles.subtitle}>Enter your specific ID to manage WhatsOn</p>
        </div>

        <form onSubmit={handleLogin} className="d-flex flex-column gap-3" style={styles.form}>
          <div style={styles.inputGroup}>
            <User size={18} style={styles.icon} />
            <input 
              type="text" 
              placeholder="Admin ID" 
              className="form-control"
              style={styles.input}
              value={adminId}
              onChange={(e) => setAdminId(e.target.value)}
              required
            />
          </div>

          <div style={styles.inputGroup}>
            <Lock size={18} style={styles.icon} />
            <input 
              type={showPass ? "text" : "password"} 
              placeholder="Password" 
              className="form-control"
              style={styles.input}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button 
              type="button" 
              onClick={() => setShowPass(!showPass)} 
              style={styles.eyeBtn}
            >
              {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {error && <p style={styles.errorText}>{error}</p>}

          <button type="submit" className="btn btn-primary mt-2" style={styles.loginBtn}>
            Enter Dashboard
          </button>
        </form>
      </div>
    </div>
  );
};

const styles = {
  container: { backgroundColor: '#f1f5f9' },
  loginCard: { borderRadius: '24px', boxShadow: '0 10px 40px rgba(0,0,0,0.08)', textAlign: 'center' },
  logoCircle: { width: '60px', height: '60px', backgroundColor: '#eef2ff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' },
  title: { fontSize: '24px', fontWeight: '800', color: '#0f172a', margin: '0 0 8px' },
  subtitle: { fontSize: '14px', color: '#64748b', marginBottom: '30px' },
  form: { },
  inputGroup: { position: 'relative', display: 'flex', alignItems: 'center' },
  icon: { position: 'absolute', left: '15px', color: '#94a3b8', zIndex: 1 },
  input: { padding: '12px 15px 12px 45px', borderRadius: '12px', border: '1px solid #e2e8f0', backgroundColor: '#f8fafc', fontSize: '15px' },
  eyeBtn: { position: 'absolute', right: '15px', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', zIndex: 1 },
  loginBtn: { padding: '14px', backgroundColor: '#6366f1', border: 'none', borderRadius: '12px', fontWeight: '700', fontSize: '16px', transition: 'background 0.2s' },
  errorText: { color: '#ef4444', fontSize: '13px', fontWeight: '500', margin: 0 }
};

export default Login;