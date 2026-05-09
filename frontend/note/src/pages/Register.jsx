import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', password_confirmation: '' });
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
    if (!form.name.trim()) errs.name = 'Le nom est requis';
    if (!form.email) errs.email = "L'email est requis";
    if (!form.password) errs.password = 'Le mot de passe est requis';
    else if (form.password.length < 8) errs.password = 'Minimum 8 caractères';
    if (form.password !== form.password_confirmation) errs.password_confirmation = 'Les mots de passe ne correspondent pas';
    if (Object.keys(errs).length > 0) return setErrors(errs);
    setLoading(true);
    try {
      await register(form.name, form.email, form.password, form.password_confirmation);
      navigate('/notes');
    } catch (err) {
      if (err.response?.status === 422) {
        const apiErrors = err.response.data.errors || {};
        const mapped = {};
        Object.keys(apiErrors).forEach(k => mapped[k] = apiErrors[k][0]);
        setErrors(mapped);
      } else {
        showToast(err.response?.data?.message || "Erreur lors de l'inscription");
      }
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { name: 'name', label: "Nom d'utilisateur", type: 'text', placeholder: 'Jean Dupont' },
    { name: 'email', label: 'Adresse email', type: 'email', placeholder: 'vous@exemple.com' },
    { name: 'password', label: 'Mot de passe', type: 'password', placeholder: '••••••••' },
    { name: 'password_confirmation', label: 'Confirmer le mot de passe', type: 'password', placeholder: '••••••••' },
  ];

  return (
    <div style={styles.page}>
      <div style={styles.bgCircle1} />
      <div style={styles.bgCircle2} />
      {toast && (
        <div style={{ ...styles.toast, background: '#ef4444' }}>✕ {toast.message}</div>
      )}
      <div style={styles.card}>
        <div style={styles.cardHeader}>
          <div style={styles.logo}>✨</div>
          <h1 style={styles.title}>Créer un compte</h1>
          <p style={styles.subtitle}>Rejoignez votre espace de notes personnelles</p>
        </div>
        <form onSubmit={handleSubmit} style={styles.form}>
          {fields.map(f => (
            <div key={f.name} style={styles.field}>
              <label style={styles.label}>{f.label}</label>
              <input
                name={f.name} type={f.type} value={form[f.name]}
                onChange={handleChange} placeholder={f.placeholder}
                style={{ ...styles.input, ...(errors[f.name] ? styles.inputError : {}) }}
              />
              {errors[f.name] && <span style={styles.errorMsg}>{errors[f.name]}</span>}
            </div>
          ))}
          <button type="submit" disabled={loading} style={{ ...styles.btn, opacity: loading ? 0.7 : 1 }}>
            {loading ? '⟳ Création...' : 'Créer mon compte'}
          </button>
        </form>
        <p style={styles.switchText}>
          Déjà un compte ?{' '}<Link to="/login" style={styles.link}>Se connecter</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', background: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)', fontFamily: "'Segoe UI', sans-serif", position: 'relative', overflow: 'hidden' },
  bgCircle1: { position: 'absolute', top: '-80px', right: '-80px', width: '300px', height: '300px', borderRadius: '50%', background: 'rgba(99,102,241,0.15)', pointerEvents: 'none' },
  bgCircle2: { position: 'absolute', bottom: '-100px', left: '-80px', width: '350px', height: '350px', borderRadius: '50%', background: 'rgba(139,92,246,0.1)', pointerEvents: 'none' },
  toast: { position: 'fixed', top: '20px', right: '20px', zIndex: 9999, color: '#fff', padding: '12px 20px', borderRadius: '10px', fontWeight: '600', fontSize: '14px' },
  card: { background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '24px', padding: '40px', width: '100%', maxWidth: '440px', boxShadow: '0 25px 50px rgba(0,0,0,0.4)' },
  cardHeader: { textAlign: 'center', marginBottom: '32px' },
  logo: { fontSize: '48px', marginBottom: '12px' },
  title: { color: '#fff', fontSize: '26px', fontWeight: '700', margin: '0 0 8px' },
  subtitle: { color: 'rgba(255,255,255,0.5)', fontSize: '13px', margin: 0 },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { color: 'rgba(255,255,255,0.75)', fontSize: '13px', fontWeight: '600' },
  input: { background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '12px', padding: '12px 16px', color: '#fff', fontSize: '15px', outline: 'none' },
  inputError: { borderColor: '#ef4444' },
  errorMsg: { color: '#f87171', fontSize: '12px' },
  btn: { background: 'linear-gradient(135deg, #8b5cf6, #6366f1)', color: '#fff', border: 'none', borderRadius: '12px', padding: '14px', fontSize: '15px', fontWeight: '700', cursor: 'pointer', marginTop: '8px' },
  switchText: { textAlign: 'center', color: 'rgba(255,255,255,0.5)', fontSize: '14px', marginTop: '24px' },
  link: { color: '#a78bfa', fontWeight: '600', textDecoration: 'none' },
};
