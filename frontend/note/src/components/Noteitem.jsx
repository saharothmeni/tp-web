import { useState } from 'react';
import api from '../api/axios';

const PRIORITY_CONFIG = {
  haute:   { label: 'Haute',   color: '#ef4444', bg: 'rgba(239,68,68,0.15)',   icon: '🔴' },
  moyenne: { label: 'Moyenne', color: '#f59e0b', bg: 'rgba(245,158,11,0.15)',  icon: '🟠' },
  basse:   { label: 'Basse',   color: '#10b981', bg: 'rgba(16,185,129,0.15)', icon: '🟢' },
};

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}

export default function NoteItem({ note, onEdit, onDeleted }) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const pCfg = PRIORITY_CONFIG[note.priority] || PRIORITY_CONFIG.moyenne;

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/notes/${note.id}`);
      onDeleted('Note supprimée avec succès !');
    } catch (err) {
      console.error(err);
    } finally {
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  return (
    <div style={styles.card}>
      {/* Priority bar */}
      <div style={{ ...styles.priorityBar, background: pCfg.color }} />

      <div style={styles.body}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.headerLeft}>
            <span style={{ ...styles.badge, color: pCfg.color, background: pCfg.bg }}>
              {pCfg.icon} {pCfg.label}
            </span>
            <span style={styles.date}>📅 {formatDate(note.created_at)}</span>
          </div>
          <div style={styles.headerRight}>
            <button onClick={() => onEdit(note)} style={styles.btnEdit} title="Modifier">
              ✏️
            </button>
            <button onClick={() => setConfirmDelete(true)} style={styles.btnDelete} title="Supprimer">
              🗑️
            </button>
          </div>
        </div>

        {/* Title */}
        <h3 style={styles.title}>{note.title}</h3>

        {/* Content */}
        {note.content && (
          <div>
            <p style={styles.content}>
              {expanded || note.content.length <= 120
                ? note.content
                : note.content.slice(0, 120) + '...'}
            </p>
            {note.content.length > 120 && (
              <button onClick={() => setExpanded(!expanded)} style={styles.btnExpand}>
                {expanded ? 'Voir moins ▲' : 'Voir plus ▼'}
              </button>
            )}
          </div>
        )}

        {!note.content && (
          <p style={styles.emptyContent}>Aucun contenu</p>
        )}
      </div>

      {/* Confirm Delete Modal */}
      {confirmDelete && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <div style={styles.modalIcon}>⚠️</div>
            <h4 style={styles.modalTitle}>Confirmer la suppression</h4>
            <p style={styles.modalText}>
              Voulez-vous vraiment supprimer <strong>"{note.title}"</strong> ?<br />
              Cette action est irréversible.
            </p>
            <div style={styles.modalActions}>
              <button onClick={() => setConfirmDelete(false)} style={styles.btnModalCancel}>
                Annuler
              </button>
              <button onClick={handleDelete} disabled={deleting} style={styles.btnModalConfirm}>
                {deleting ? '⟳ Suppression...' : 'Oui, supprimer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  card: {
    background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px',
    overflow: 'hidden', position: 'relative',
    transition: 'transform 0.2s, box-shadow 0.2s',
    boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
  },
  priorityBar: { height: '4px', width: '100%' },
  body: { padding: '20px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' },
  headerLeft: { display: 'flex', flexDirection: 'column', gap: '4px' },
  headerRight: { display: 'flex', gap: '6px' },
  badge: {
    display: 'inline-flex', alignItems: 'center', gap: '4px',
    padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '700',
  },
  date: { color: 'rgba(255,255,255,0.35)', fontSize: '11px' },
  btnEdit: {
    background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)',
    borderRadius: '8px', padding: '6px 10px', cursor: 'pointer', fontSize: '14px',
    transition: 'background 0.2s',
  },
  btnDelete: {
    background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)',
    borderRadius: '8px', padding: '6px 10px', cursor: 'pointer', fontSize: '14px',
  },
  title: { color: '#fff', fontSize: '16px', fontWeight: '700', margin: '0 0 8px' },
  content: { color: 'rgba(255,255,255,0.6)', fontSize: '14px', lineHeight: '1.6', margin: 0 },
  emptyContent: { color: 'rgba(255,255,255,0.2)', fontSize: '13px', fontStyle: 'italic', margin: 0 },
  btnExpand: {
    background: 'none', border: 'none', color: '#a78bfa',
    fontSize: '12px', cursor: 'pointer', padding: '4px 0', marginTop: '4px',
  },
  // Modal
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
    backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center',
    justifyContent: 'center', zIndex: 1000, padding: '20px',
  },
  modal: {
    background: '#1e1b4b', border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: '20px', padding: '32px', maxWidth: '360px', width: '100%',
    textAlign: 'center', boxShadow: '0 25px 50px rgba(0,0,0,0.5)',
  },
  modalIcon: { fontSize: '40px', marginBottom: '12px' },
  modalTitle: { color: '#fff', fontSize: '18px', fontWeight: '700', margin: '0 0 12px' },
  modalText: { color: 'rgba(255,255,255,0.6)', fontSize: '14px', lineHeight: '1.6', margin: '0 0 24px' },
  modalActions: { display: 'flex', gap: '12px', justifyContent: 'center' },
  btnModalCancel: {
    background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)',
    color: '#fff', borderRadius: '10px', padding: '10px 20px', cursor: 'pointer', fontSize: '14px',
  },
  btnModalConfirm: {
    background: 'linear-gradient(135deg, #ef4444, #dc2626)', color: '#fff',
    border: 'none', borderRadius: '10px', padding: '10px 20px',
    cursor: 'pointer', fontSize: '14px', fontWeight: '700',
  },
};
