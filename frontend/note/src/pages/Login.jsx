import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.email) errs.email = "L'email est requis";
    if (!form.password) errs.password = 'Le mot de passe est requis';
    if (Object.keys(errs).length > 0) return setErrors(errs);
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/notes');
    } catch (err) {
      const msg = err?.response?.data?.message
        || err?.message
        || JSON.stringify(err);
      showToast('ERREUR: ' + msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.bgCircle1} />
      <div style={styles.bgCircle2} />
      {toast && (
        <div style={{ ...styles.toast, background: toast.type === 'success' ? '#10b981' : '#ef4444' }}>
          ✕ {toast.message}
        </div>
      )}
      <div style={styles.card}>
        <div style={styles.cardHeader}>
          <div style={styles.logo}>📝</div>
          <h1 style={styles.title}>Bon retour !</h1>
          <p style={styles.subtitle}>Connectez-vous à votre espace de notes</p>
        </div>
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>Adresse email</label>
            <input
              name="email" type="email" value={form.email}
              onChange={handleChange} placeholder="vous@exemple.com"
              style={{ ...styles.input, ...(errors.email ? styles.inputError : {}) }}
            />
            {errors.email && <span style={styles.errorMsg}>{errors.email}</span>}
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Mot de passe</label>
            <input
              name="password" type="password" value={form.password}
              onChange={handleChange} placeholder="••••••••"
              style={{ ...styles.input, ...(errors.password ? styles.inputError : {}) }}
            />
            {errors.password && <span style={styles.errorMsg}>{errors.password}</span>}
          </div>
          <button type="submit" disabled={loading} style={{ ...styles.btn, opacity: loading ? 0.7 : 1 }}>
            {loading ? '⟳ Connexion...' : 'Se connecter'}
          </button>
        </form>
        <p style={styles.switchText}>
          Pas encore de compte ?{' '}
          <Link to="/register" style={styles.link}>Créer un compte</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)', fontFamily: "'Segoe UI', sans-serif", position: 'relative', overflow: 'hidden', padding: '20px' },
  bgCircle1: { position: 'absolute', top: '-80px', left: '-80px', width: '300px', height: '300px', borderRadius: '50%', background: 'rgba(139,92,246,0.15)', pointerEvents: 'none' },
  bgCircle2: { position: 'absolute', bottom: '-100px', right: '-80px', width: '350px', height: '350px', borderRadius: '50%', background: 'rgba(59,130,246,0.1)', pointerEvents: 'none' },
  toast: { position: 'fixed', top: '20px', right: '20px', zIndex: 9999, color: '#fff', padding: '12px 20px', borderRadius: '10px', fontWeight: '600', fontSize: '14px' },
  card: { background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '24px', padding: '40px', width: '100%', maxWidth: '420px', boxShadow: '0 25px 50px rgba(0,0,0,0.4)' },
  cardHeader: { textAlign: 'center', marginBottom: '32px' },
  logo: { fontSize: '48px', marginBottom: '12px' },
  title: { color: '#fff', fontSize: '28px', fontWeight: '700', margin: '0 0 8px' },
  subtitle: { color: 'rgba(255,255,255,0.5)', fontSize: '14px', margin: 0 },
  form: { display: 'flex', flexDirection: 'column', gap: '20px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { color: 'rgba(255,255,255,0.75)', fontSize: '13px', fontWeight: '600' },
  input: { background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '12px', padding: '12px 16px', color: '#fff', fontSize: '15px', outline: 'none' },
  inputError: { borderColor: '#ef4444' },
  errorMsg: { color: '#f87171', fontSize: '12px' },
  btn: { background: 'linear-gradient(135deg, #8b5cf6, #6366f1)', color: '#fff', border: 'none', borderRadius: '12px', padding: '14px', fontSize: '15px', fontWeight: '700', cursor: 'pointer', marginTop: '8px' },
  switchText: { textAlign: 'center', color: 'rgba(255,255,255,0.5)', fontSize: '14px', marginTop: '24px' },
  link: { color: '#a78bfa', fontWeight: '600', textDecoration: 'none' },
};