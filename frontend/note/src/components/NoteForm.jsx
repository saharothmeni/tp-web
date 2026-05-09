import { useState, useEffect } from 'react';
import api from '../api/axios';

export default function NoteForm({ noteToEdit, onSaved, onCancel }) {
  const isEdit = !!noteToEdit;

  const [form, setForm] = useState({
    title: '',
    content: '',
    priority: 'moyenne',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (noteToEdit) {
      setForm({
        title: noteToEdit.title || '',
        content: noteToEdit.content || '',
        priority: noteToEdit.priority || 'moyenne',
      });
    }
  }, [noteToEdit]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Le titre est obligatoire';
    else if (form.title.length > 100) errs.title = 'Maximum 100 caractères';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) return setErrors(errs);

    setLoading(true);
    try {
      if (isEdit) {
        await api.put(`/notes/${noteToEdit.id}`, form);
      } else {
        await api.post('/notes', form);
      }
      setForm({ title: '', content: '', priority: 'moyenne' });
      onSaved(isEdit ? 'Note modifiée avec succès !' : 'Note créée avec succès !');
    } catch (err) {
      if (err.response?.status === 422) {
        const apiErrors = err.response.data.errors || {};
        const mapped = {};
        Object.keys(apiErrors).forEach(k => mapped[k] = apiErrors[k][0]);
        setErrors(mapped);
      }
    } finally {
      setLoading(false);
    }
  };

  const priorityOptions = [
    { value: 'basse', label: '🟢 Basse', color: '#10b981' },
    { value: 'moyenne', label: '🟠 Moyenne', color: '#f59e0b' },
    { value: 'haute', label: '🔴 Haute', color: '#ef4444' },
  ];

  return (
    <div style={styles.wrapper}>
      <h3 style={styles.heading}>
        {isEdit ? '✏️ Modifier la note' : '➕ Nouvelle note'}
      </h3>

      <form onSubmit={handleSubmit} style={styles.form}>
        {/* Title */}
        <div style={styles.field}>
          <label style={styles.label}>
            Titre <span style={styles.required}>*</span>
          </label>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            maxLength={100}
            placeholder="Titre de votre note..."
            style={{ ...styles.input, ...(errors.title ? styles.inputError : {}) }}
          />
          <div style={styles.inputMeta}>
            {errors.title && <span style={styles.errorMsg}>{errors.title}</span>}
            <span style={styles.charCount}>{form.title.length}/100</span>
          </div>
        </div>

        {/* Content */}
        <div style={styles.field}>
          <label style={styles.label}>Contenu <span style={styles.optional}>(optionnel)</span></label>
          <textarea
            name="content"
            value={form.content}
            onChange={handleChange}
            placeholder="Écrivez votre note ici..."
            rows={5}
            style={styles.textarea}
          />
        </div>

        {/* Priority */}
        <div style={styles.field}>
          <label style={styles.label}>Priorité</label>
          <div style={styles.priorityGroup}>
            {priorityOptions.map(opt => (
              <label
                key={opt.value}
                style={{
                  ...styles.priorityOption,
                  ...(form.priority === opt.value ? { ...styles.prioritySelected, borderColor: opt.color, background: opt.color + '22' } : {}),
                }}
              >
                <input
                  type="radio"
                  name="priority"
                  value={opt.value}
                  checked={form.priority === opt.value}
                  onChange={handleChange}
                  style={{ display: 'none' }}
                />
                {opt.label}
              </label>
            ))}
          </div>
        </div>

        {/* Buttons */}
        <div style={styles.actions}>
          {isEdit && (
            <button type="button" onClick={onCancel} style={styles.btnCancel}>
              Annuler
            </button>
          )}
          <button type="submit" disabled={loading} style={{ ...styles.btnSubmit, opacity: loading ? 0.7 : 1 }}>
            {loading ? '⟳ Enregistrement...' : (isEdit ? 'Enregistrer' : 'Ajouter la note')}
          </button>
        </div>
      </form>
    </div>
  );
}

const styles = {
  wrapper: {
    background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px',
    padding: '28px', marginBottom: '28px',
  },
  heading: {
    color: '#fff', fontSize: '18px', fontWeight: '700', margin: '0 0 24px',
  },
  form: { display: 'flex', flexDirection: 'column', gap: '18px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { color: 'rgba(255,255,255,0.8)', fontSize: '13px', fontWeight: '600' },
  required: { color: '#f87171' },
  optional: { color: 'rgba(255,255,255,0.35)', fontWeight: '400', fontSize: '12px' },
  input: {
    background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: '10px', padding: '11px 14px', color: '#fff', fontSize: '14px', outline: 'none',
  },
  inputError: { borderColor: '#ef4444' },
  textarea: {
    background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: '10px', padding: '11px 14px', color: '#fff', fontSize: '14px',
    outline: 'none', resize: 'vertical', fontFamily: 'inherit',
  },
  inputMeta: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  errorMsg: { color: '#f87171', fontSize: '12px' },
  charCount: { color: 'rgba(255,255,255,0.3)', fontSize: '11px' },
  priorityGroup: { display: 'flex', gap: '10px', flexWrap: 'wrap' },
  priorityOption: {
    padding: '8px 16px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.15)',
    color: 'rgba(255,255,255,0.7)', fontSize: '13px', cursor: 'pointer',
    background: 'rgba(255,255,255,0.05)', transition: 'all 0.2s',
  },
  prioritySelected: {
    color: '#fff', fontWeight: '600',
  },
  actions: { display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '4px' },
  btnCancel: {
    background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)',
    color: 'rgba(255,255,255,0.7)', borderRadius: '10px',
    padding: '10px 20px', fontSize: '14px', cursor: 'pointer',
  },
  btnSubmit: {
    background: 'linear-gradient(135deg, #8b5cf6, #6366f1)', color: '#fff',
    border: 'none', borderRadius: '10px', padding: '10px 24px',
    fontSize: '14px', fontWeight: '700', cursor: 'pointer',
    boxShadow: '0 4px 15px rgba(139,92,246,0.35)',
  },
};
