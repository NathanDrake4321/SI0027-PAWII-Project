import { useEffect, useState } from "react";

function ProdiSection({ daftarProdi, isLoggedIn, onTambah, onEdit, onHapus }) {
  const [nama, setNama] = useState("");
  const [jenjang, setJenjang] = useState("S1");
  const [prodiEdit, setProdiEdit] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (prodiEdit) {
      setNama(prodiEdit.nama || "");
      setJenjang(prodiEdit.jenjang || "S1");
    } else {
      setNama("");
      setJenjang("S1");
    }
    setError("");
  }, [prodiEdit]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!nama.trim()) {
      setError("Nama program studi wajib diisi");
      return;
    }

    const payload = { nama: nama.trim(), jenjang };
    if (prodiEdit && onEdit) {
      await onEdit({ ...prodiEdit, ...payload });
      setProdiEdit(null);
    } else if (onTambah) {
      await onTambah(payload);
    }

    setNama("");
    setJenjang("S1");
  }

  return (
    <section className="prodi-section">
      <h2>Program Studi</h2>

      {isLoggedIn && (
        <form className="prodi-form" onSubmit={handleSubmit}>
          <h3>{prodiEdit ? "Edit Program Studi" : "Tambah Program Studi"}</h3>
          <input
            type="text"
            placeholder="Nama program studi"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
          />
          <select value={jenjang} onChange={(e) => setJenjang(e.target.value)}>
            <option value="S1">S1</option>
            <option value="D3">D3</option>
            <option value="S2">S2</option>
          </select>
          {error && <span className="error">{error}</span>}
          <button type="submit">
            {prodiEdit ? "Simpan Perubahan" : "Tambah"}
          </button>
          {prodiEdit && (
            <button type="button" onClick={() => setProdiEdit(null)}>
              Batal
            </button>
          )}
        </form>
      )}

      <div className="prodi-list">
        {daftarProdi.map((p) => {
          const id = p._id || p.id;
          return (
            <div className="card" key={id}>
              <div>
                <h3>{p.nama}</h3>
                <p>Jenjang {p.jenjang || "S1"}</p>
              </div>
              {isLoggedIn && (
                <div className="card-actions">
                  <button type="button" onClick={() => setProdiEdit(p)}>
                    Edit
                  </button>
                  <button type="button" onClick={() => onHapus(id)}>
                    Hapus
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default ProdiSection;
