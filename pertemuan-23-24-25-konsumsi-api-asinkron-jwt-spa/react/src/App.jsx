// Mini Project - Pertemuan 21-22: menambahkan form bervalidasi (MahasiswaForm)
// Component tree: App (state) -> PageHeader, SearchBar, MahasiswaForm, MahasiswaList -> MahasiswaCard + ProdiSection
// Routing ("/" & "/tentang") sudah lengkap.

import { useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";
import "./App.css";
import api from "./api/axiosInstance";
import PageHeader from "./components/PageHeader";
import SearchBar from "./components/SearchBar";
import MahasiswaForm from "./components/MahasiswaForm";
import MahasiswaList from "./components/MahasiswaList";
import ProdiSection from "./components/ProdiSection";
import AuthForm from "./components/AuthForm";
import Tentang from "./components/Tentang";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

function normalizeItem(item) {
  return { ...item, id: item._id || item.id };
}

function attachProdiName(mhs, prodiList) {
  const rawProdi = mhs.programStudi || mhs.prodi || mhs.prodiId;
  const prodiId =
    typeof rawProdi === "object" && rawProdi !== null
      ? rawProdi._id || rawProdi.id
      : rawProdi;
  const matched =
    typeof rawProdi === "object" && rawProdi !== null
      ? rawProdi
      : prodiList.find((p) => p.id === prodiId);

  return {
    ...mhs,
    id: mhs._id || mhs.id,
    prodiId: prodiId || "",
    programStudi: matched?.nama || (typeof rawProdi === "string" ? rawProdi : ""),
  };
}

function DaftarMahasiswaPage() {
  const [mahasiswa, setMahasiswa] = useState([]);
  const [daftarProdi, setDaftarProdi] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [keyword, setKeyword] = useState("");
  const [mahasiswaEdit, setMahasiswaEdit] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => Boolean(localStorage.getItem("token"))
  );

  useEffect(() => {
    async function loadInitialData() {
      try {
        const [resMhs, resProdi] = await Promise.all([
          api.get("/mahasiswa", { params: { limit: 100 } }),
          api.get("/prodi", { params: { limit: 100 } }).catch(() => ({
            data: { data: [] },
          })),
        ]);

        const rawProdiList = Array.isArray(resProdi.data?.data)
          ? resProdi.data.data
          : Array.isArray(resProdi.data)
          ? resProdi.data
          : [];
        const prodiList = rawProdiList.map(normalizeItem);
        setDaftarProdi(prodiList);

        const rawMhsList = Array.isArray(resMhs.data?.data)
          ? resMhs.data.data
          : Array.isArray(resMhs.data)
          ? resMhs.data
          : [];
        setMahasiswa(rawMhsList.map((item) => attachProdiName(item, prodiList)));
      } catch (error) {
        setLoadError(
          error.response?.data?.message || "Gagal memuat data mahasiswa dari server."
        );
      } finally {
        setLoading(false);
      }
    }

    loadInitialData();
  }, []);

  async function handleTambah(mahasiswaBaru) {
    setActionError("");
    const response = await api.post("/mahasiswa", mahasiswaBaru);
    const created = response.data?.data || response.data;
    setMahasiswa((prev) => [...prev, attachProdiName(created, daftarProdi)]);
  }

  async function handleEdit(mahasiswaDiubah) {
    setActionError("");
    const response = await api.put(
      `/mahasiswa/${mahasiswaDiubah.id}`,
      mahasiswaDiubah
    );
    const updated = response.data?.data || response.data;
    setMahasiswa((prev) =>
      prev.map((m) =>
        m.id === mahasiswaDiubah.id
          ? attachProdiName(updated, daftarProdi)
          : m
      )
    );
    setMahasiswaEdit(null);
  }

  async function handleHapus(id) {
    if (!window.confirm("Yakin ingin menghapus mahasiswa ini?")) return;
    setActionError("");
    try {
      await api.delete(`/mahasiswa/${id}`);
      setMahasiswa((prev) => prev.filter((m) => m.id !== id));
      if (mahasiswaEdit?.id === id) setMahasiswaEdit(null);
    } catch (error) {
      setActionError(
        error.response?.data?.message || "Gagal menghapus data mahasiswa."
      );
    }
  }

  async function handleTambahProdi(prodiBaru) {
    setActionError("");
    try {
      const response = await api.post("/prodi", prodiBaru);
      const created = normalizeItem(response.data?.data || response.data);
      const nextProdi = [...daftarProdi, created];
      setDaftarProdi(nextProdi);
      setMahasiswa((prev) => prev.map((m) => attachProdiName(m, nextProdi)));
    } catch (error) {
      setActionError(
        error.response?.data?.message || "Gagal menambah program studi."
      );
    }
  }

  async function handleEditProdi(prodiDiubah) {
    setActionError("");
    try {
      const response = await api.put(`/prodi/${prodiDiubah.id}`, prodiDiubah);
      const updated = normalizeItem(response.data?.data || response.data);
      const nextProdi = daftarProdi.map((p) =>
        p.id === prodiDiubah.id ? updated : p
      );
      setDaftarProdi(nextProdi);
      setMahasiswa((prev) => prev.map((m) => attachProdiName(m, nextProdi)));
    } catch (error) {
      setActionError(
        error.response?.data?.message || "Gagal mengubah program studi."
      );
    }
  }

  async function handleHapusProdi(id) {
    if (!window.confirm("Yakin ingin menghapus program studi ini?")) return;
    setActionError("");
    try {
      await api.delete(`/prodi/${id}`);
      const nextProdi = daftarProdi.filter((p) => p.id !== id);
      setDaftarProdi(nextProdi);
      setMahasiswa((prev) => prev.map((m) => attachProdiName(m, nextProdi)));
    } catch (error) {
      setActionError(
        error.response?.data?.message || "Gagal menghapus program studi."
      );
    }
  }

  function handleLogout() {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    setMahasiswaEdit(null);
  }

  const mahasiswaTersaring = mahasiswa.filter((m) =>
    m.nama.toLowerCase().includes(keyword.toLowerCase())
  );

  return (
    <>
      {isLoggedIn ? (
        <>
          <MahasiswaForm
            onTambah={handleTambah}
            onEdit={handleEdit}
            mahasiswaEdit={mahasiswaEdit}
            onBatalEdit={() => setMahasiswaEdit(null)}
            daftarProdi={daftarProdi}
          />
          <button type="button" className="logout-button" onClick={handleLogout}>
            Logout
          </button>
        </>
      ) : (
        <AuthForm onLoginBerhasil={() => setIsLoggedIn(true)} />
      )}
      <SearchBar keyword={keyword} onSearch={setKeyword} />
      {loadError && <p className="api-error">{loadError}</p>}
      {actionError && <p className="api-error">{actionError}</p>}
      {loading && <p>Memuat data mahasiswa...</p>}
      {!loading && !loadError && (
        <MahasiswaList
          mahasiswa={mahasiswaTersaring}
          onEdit={isLoggedIn ? setMahasiswaEdit : undefined}
          onHapus={isLoggedIn ? handleHapus : undefined}
        />
      )}
      <ProdiSection
        daftarProdi={daftarProdi}
        isLoggedIn={isLoggedIn}
        onTambah={handleTambahProdi}
        onEdit={handleEditProdi}
        onHapus={handleHapusProdi}
      />
      <footer className="env-footer">Terhubung ke: {API_BASE_URL}</footer>
    </>
  );
}

function App() {
  return (
    <div className="app">
      <PageHeader judul="Daftar Mahasiswa" />
      <Routes>
        <Route path="/" element={<DaftarMahasiswaPage />} />
        <Route path="/tentang" element={<Tentang />} />
      </Routes>
    </div>
  );
}

export default App;
