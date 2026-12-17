// Mini Project - Pertemuan 21-22: menambahkan form bervalidasi (MahasiswaForm)
// Component tree (sudah lengkap dari Pertemuan 17-18/19-20): App (state) -> PageHeader, SearchBar, MahasiswaForm, MahasiswaList -> MahasiswaCard
// Routing ("/" & "/tentang") sudah lengkap - fokuskan TODO pada `MahasiswaForm.jsx`.

import { useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";
import "./App.css";
import api from "./api/axiosInstance";
import PageHeader from "./components/PageHeader";
import SearchBar from "./components/SearchBar";
import MahasiswaForm from "./components/MahasiswaForm";
import MahasiswaList from "./components/MahasiswaList";
import LoginForm from "./components/LoginForm";
import Tentang from "./components/Tentang";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

function toMahasiswa(item) {
  return { ...item, id: item._id };
}

function DaftarMahasiswaPage() {
  const [mahasiswa, setMahasiswa] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [keyword, setKeyword] = useState("");
  const [mahasiswaEdit, setMahasiswaEdit] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => Boolean(localStorage.getItem("token"))
  );

  useEffect(() => {
    async function loadMahasiswa() {
      try {
        const response = await api.get("/mahasiswa", {
          params: { limit: 100 },
        });
        setMahasiswa(response.data.data.map(toMahasiswa));
      } catch (error) {
        setLoadError(
          error.response?.data?.message || "Gagal memuat data mahasiswa dari server."
        );
      } finally {
        setLoading(false);
      }
    }

    loadMahasiswa();
  }, []);

  async function handleTambah(mahasiswaBaru) {
    const response = await api.post("/mahasiswa", mahasiswaBaru);
    setMahasiswa((prev) => [...prev, toMahasiswa(response.data)]);
  }

  async function handleEdit(mahasiswaDiubah) {
    const response = await api.put(
      `/mahasiswa/${mahasiswaDiubah.id}`,
      mahasiswaDiubah
    );
    setMahasiswa((prev) =>
      prev.map((m) =>
        m.id === mahasiswaDiubah.id ? toMahasiswa(response.data) : m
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
          />
          <button type="button" className="logout-button" onClick={handleLogout}>
            Logout
          </button>
        </>
      ) : (
        <LoginForm onLoginBerhasil={() => setIsLoggedIn(true)} />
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