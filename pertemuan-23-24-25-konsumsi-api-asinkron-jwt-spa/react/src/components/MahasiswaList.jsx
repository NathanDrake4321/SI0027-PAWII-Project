// MahasiswaList.jsx
import MahasiswaCard from "./MahasiswaCard";

function MahasiswaList({ mahasiswa, onEdit, onHapus }) {
  if (mahasiswa.length === 0) {
    return <p className="empty">Tidak ada mahasiswa yang cocok.</p>;
  }

  return (
    <div className="mahasiswa-list">
      {mahasiswa.map((m) => (
        <MahasiswaCard
          key={m._id || m.id}
          nama={m.nama}
          nim={m.nim}
          programStudi={m.programStudi}
          onEdit={onEdit ? () => onEdit(m) : undefined}
          onHapus={onHapus ? () => onHapus(m.id || m._id) : undefined}
        />
      ))}
    </div>
  );
}

export default MahasiswaList;
