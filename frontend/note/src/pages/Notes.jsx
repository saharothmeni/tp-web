import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import NoteForm from '../components/NoteForm';
import NoteList from '../components/NoteList';

const FILTERS = [
  { value: 'toutes', label: '📋 Toutes' },
  { value: 'haute',  label: '🔴 Haute' },
  { value: 'moyenne',label: '🟠 Moyenne' },
  { value: 'basse',  label: '🟢 Basse' },
];

export default function Notes() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [noteToEdit, setNoteToEdit] = useState(null);
  const [filter, setFilter] = useState('toutes');
  const [showForm, setShowForm] = useState(true);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchNotes = async () => {
    try {
      const res = await api.get('/notes');
      // ✅ S'assurer que notes est toujours un tableau
      const data = Array.isArray(res.data) ? res.data : res.data.data || [];
      setNotes(data);
    } catch (err) {
      showToast('Erreur lors du chargement des notes', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleSaved = (msg) => {
    showToast(msg, 'success');
    setNoteToEdit(null);
    fetchNotes();
  };

  const handleEdit = (note) => {
    setNoteToEdit(note);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleted = (msg) => {
    showToast(msg, 'success');
    fetchNotes();
  };

  const handleCancelEdit = () => {
    setNoteToEdit(null);
  };

  const stats = {
    total: notes.length,
    haute: notes.filter(n => n.priority === 'haute').length,
    moyenne: notes.filter(n => n.priority === 'moyenne').length,
    basse: notes.filter(n => n.priority === 'basse').length,
  };

  return (
    <div style={styles.page}>
      <div style={styles.bgCircle1} />
      <div style={styles.bgCircle2} />

      {toast && (
        <div style={{ ...styles.toast, background: toast.type === 'success' ? '#10b981' : '#ef4444' }}>
          {toast.type === 'success' ? '✓ ' : '✕ '}{toast.message}
        </div>
      )}

      <div style={styles.container}>
        <header style={styles.navbar}>
          <div style={styles.navLeft}>
            <span style={styles.navLogo}>📝</span>
            <div>
              <h1 style={styles.navTitle}>Mes Notes</h1>
              <p style={styles.navSub}>Bonjour, {user?.name || 'Utilisateur'} 👋</p>
            </div>
          </div>
          <button onClick={handleLogout} style={styles.btnLogout}>
            🚪 Déconnexion
          </button>
        </header>

        <div style={styles.statsRow}>
          {[
            { label: 'Total', value: stats.total, color: '#8b5cf6' },
            { label: '🔴 Haute', value: stats.haute, color: '#ef4444' },
            { label: '🟠 Moyenne', value: stats.moyenne, color: '#f59e0b' },
            { label: '🟢 Basse', value: stats.basse, color: '#10b981' },
          ].map(s => (
            <div key={s.label} style={styles.statCard}>
              <div style={{ ...styles.statValue, color: s.color }}>{s.value}</div>
              <div style={styles.statLabel}>{s.label}</div>
            </div>
          ))}
        </div>

        {!noteToEdit && (
          <button onClick={() => setShowForm(!showForm)} style={styles.btnToggleForm}>
            {showForm ? '▲ Masquer le formulaire' : '➕ Nouvelle note'}
          </button>
        )}

        {showForm && (
          <NoteForm
            noteToEdit={noteToEdit}
            onSaved={handleSaved}
            onCancel={handleCancelEdit}
          />
        )}

        <div style={styles.filterBar}>
          <span style={styles.filterLabel}>Filtrer :</span>
          <div style={styles.filterBtns}>
            {FILTERS.map(f => (
              <button
                key={f.value}
                onClick={() => setFilter(f.value)}
                style={{
                  ...styles.filterBtn,
                  ...(filter === f.value ? styles.filterBtnActive : {}),
                }}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>
            {filter === 'toutes'
              ? `Toutes les notes (${notes.length})`
              : `Priorité ${filter} (${notes.filter(n => n.priority === filter).length})`}
          </h2>
        </div>

        {loading ? (
          <div style={styles.loadingWrap}>
            <div style={styles.loadingSpinner}>⟳</div>
            <p style={styles.loadingText}>Chargement des notes...</p>
          </div>
        ) : (
          <NoteList
            notes={notes}
            filter={filter}
            onEdit={handleEdit}
            onDeleted={handleDeleted}
          />
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', background: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)', fontFamily: "'Segoe UI', sans-serif", position: 'relative', overflow: 'hidden' },
  bgCircle1: { position: 'fixed', top: '-100px', right: '-100px', width: '400px', height: '400px', borderRadius: '50%', background: 'rgba(139,92,246,0.08)', pointerEvents: 'none' },
  bgCircle2: { position: 'fixed', bottom: '-150px', left: '-100px', width: '500px', height: '500px', borderRadius: '50%', background: 'rgba(59,130,246,0.06)', pointerEvents: 'none' },
  toast: { position: 'fixed', top: '20px', right: '20px', zIndex: 9999, color: '#fff', padding: '12px 20px', borderRadius: '10px', fontWeight: '600', fontSize: '14px', boxShadow: '0 4px 20px rgba(0,0,0,0.3)' },
  container: { maxWidth: '900px', margin: '0 auto', padding: '24px 20px 60px', position: 'relative', zIndex: 1 },
  navbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px', flexWrap: 'wrap', gap: '12px' },
  navLeft: { display: 'flex', alignItems: 'center', gap: '14px' },
  navLogo: { fontSize: '40px' },
  navTitle: { color: '#fff', fontSize: '22px', fontWeight: '800', margin: 0 },
  navSub: { color: 'rgba(255,255,255,0.45)', fontSize: '13px', margin: 0 },
  btnLogout: { background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', borderRadius: '10px', padding: '10px 18px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '24px' },
  statCard: { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', padding: '16px', textAlign: 'center' },
  statValue: { fontSize: '28px', fontWeight: '800', lineHeight: '1' },
  statLabel: { color: 'rgba(255,255,255,0.4)', fontSize: '12px', marginTop: '4px' },
  btnToggleForm: { background: 'linear-gradient(135deg, #8b5cf6, #6366f1)', color: '#fff', border: 'none', borderRadius: '10px', padding: '10px 20px', fontSize: '13px', fontWeight: '700', cursor: 'pointer', marginBottom: '20px', boxShadow: '0 4px 15px rgba(139,92,246,0.3)' },
  filterBar: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' },
  filterLabel: { color: 'rgba(255,255,255,0.5)', fontSize: '13px', fontWeight: '600' },
  filterBtns: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
  filterBtn: { background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.6)', borderRadius: '8px', padding: '6px 14px', fontSize: '12px', cursor: 'pointer', transition: 'all 0.2s' },
  filterBtnActive: { background: 'rgba(139,92,246,0.25)', border: '1px solid rgba(139,92,246,0.5)', color: '#c4b5fd', fontWeight: '700' },
  sectionHeader: { marginBottom: '16px' },
  sectionTitle: { color: 'rgba(255,255,255,0.7)', fontSize: '14px', fontWeight: '600', margin: 0 },
  loadingWrap: { textAlign: 'center', padding: '60px 20px' },
  loadingSpinner: { fontSize: '32px', color: '#8b5cf6', display: 'inline-block' },
  loadingText: { color: 'rgba(255,255,255,0.4)', marginTop: '12px' },
};