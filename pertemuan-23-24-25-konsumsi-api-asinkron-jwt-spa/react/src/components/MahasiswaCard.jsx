// MahasiswaCard.jsx
function MahasiswaCard({ nama, nim, programStudi, onEdit, onHapus }) {
  const labelProdi =
    typeof programStudi === "object" ? programStudi?.nama : programStudi;

  return (
    <div className="card">
      <div>
        <h3>{nama}</h3>
        <p>NIM: {nim}</p>
        <p>Program Studi: {labelProdi || "Belum ditentukan"}</p>
      </div>
      {(onEdit || onHapus) && (
        <div className="card-actions">
          {onEdit && (
            <button type="button" onClick={onEdit}>
              Edit
            </button>
          )}
          {onHapus && (
            <button type="button" onClick={onHapus}>
              Hapus
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default MahasiswaCard;
