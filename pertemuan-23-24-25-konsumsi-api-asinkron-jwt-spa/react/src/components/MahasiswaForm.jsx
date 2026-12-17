import { useEffect, useState } from "react";

function validate(form) {
  const errors = {};
  if (!form.nama.trim()) errors.nama = "Nama wajib diisi";
  if (!/^\d{7}$/.test(form.nim)) errors.nim = "NIM harus 7 digit angka";
  return errors;
}

function MahasiswaForm({
  onTambah,
  onEdit,
  mahasiswaEdit,
  onBatalEdit,
  daftarProdi = [],
}) {
  const [form, setForm] = useState({ nama: "", nim: "", prodiId: "" });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  useEffect(() => {
    if (mahasiswaEdit) {
      setForm({
        nama: mahasiswaEdit.nama || "",
        nim: mahasiswaEdit.nim || "",
        prodiId: mahasiswaEdit.prodiId || "",
      });
    } else {
      setForm({ nama: "", nim: "", prodiId: "" });
    }
    setErrors({});
    setTouched({});
  }, [mahasiswaEdit]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleBlur(e) {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors(validate(form));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const validationErrors = validate(form);
    setErrors(validationErrors);
    setTouched({ nama: true, nim: true });
    if (Object.keys(validationErrors).length > 0) return;

    const payload = {
      nama: form.nama.trim(),
      nim: form.nim.trim(),
      prodiId: form.prodiId || null,
    };

    if (mahasiswaEdit && onEdit) {
      await onEdit({ ...mahasiswaEdit, ...payload });
    } else if (onTambah) {
      await onTambah(payload);
    }

    setForm({ nama: "", nim: "", prodiId: "" });
    setTouched({});
    setErrors({});
  }

  const isEditing = Boolean(mahasiswaEdit);

  return (
    <form className="mahasiswa-form" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <input
          name="nama"
          placeholder="Nama"
          value={form.nama}
          onChange={handleChange}
          onBlur={handleBlur}
        />
        {touched.nama && errors.nama && <span className="error">{errors.nama}</span>}
      </div>

      <div className="field">
        <input
          name="nim"
          placeholder="NIM (7 digit)"
          value={form.nim}
          onChange={handleChange}
          onBlur={handleBlur}
        />
        {touched.nim && errors.nim && <span className="error">{errors.nim}</span>}
      </div>

      <div className="field">
        <select name="prodiId" value={form.prodiId} onChange={handleChange}>
          <option value="">Pilih program studi</option>
          {daftarProdi.map((p) => {
            const id = p._id || p.id;
            return (
              <option key={id} value={id}>
                {p.nama} {p.jenjang ? `(${p.jenjang})` : ""}
              </option>
            );
          })}
        </select>
      </div>

      <button type="submit" disabled={Object.keys(validate(form)).length > 0}>
        {isEditing ? "Simpan Perubahan" : "Tambah"}
      </button>

      {isEditing && onBatalEdit && (
        <button type="button" onClick={onBatalEdit}>
          Batal
        </button>
      )}
    </form>
  );
}

export default MahasiswaForm;
