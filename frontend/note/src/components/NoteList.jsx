import NoteItem from './Noteitem';

export default function NoteList({ notes, filter, onEdit, onDeleted }) {
  let filtered = [...notes];

  if (filter && filter !== 'toutes') {
    filtered = filtered.filter(n => n.priority === filter);
  }

  if (filtered.length === 0) {
    return (
      <div style={styles.empty}>
        <div style={styles.emptyIcon}>
          {filter && filter !== 'toutes' ? '🔍' : '📭'}
        </div>
        <p style={styles.emptyTitle}>
          {filter && filter !== 'toutes'
            ? `Aucune note avec priorité "${filter}"`
            : "Aucune note pour l'instant"}
        </p>
        <p style={styles.emptySubtitle}>
          {filter && filter !== 'toutes'
            ? 'Essayez un autre filtre'
            : 'Créez votre première note ci-dessus !'}
        </p>
      </div>
    );
  }

  return (
    <div style={styles.grid}>
      {filtered.map(note => (
        <NoteItem
          key={note.id}
          note={note}
          onEdit={onEdit}
          onDeleted={onDeleted}
        />
      ))}
    </div>
  );
}

const styles = {
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '16px',
  },
  empty: {
    textAlign: 'center',
    padding: '60px 20px',
    background: 'rgba(255,255,255,0.03)',
    border: '1px dashed rgba(255,255,255,0.1)',
    borderRadius: '20px',
  },
  emptyIcon: { fontSize: '48px', marginBottom: '16px' },
  emptyTitle: { color: 'rgba(255,255,255,0.6)', fontSize: '16px', fontWeight: '600', margin: '0 0 8px' },
  emptySubtitle: { color: 'rgba(255,255,255,0.3)', fontSize: '14px', margin: 0 },
};