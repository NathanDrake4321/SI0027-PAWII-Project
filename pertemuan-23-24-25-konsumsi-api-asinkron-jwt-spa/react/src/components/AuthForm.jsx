import { useState } from "react";
import api from "../api/axiosInstance";

function AuthForm({ onLoginBerhasil }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      if (isRegistering) {
        await api.post("/auth/register", { username, password });
      }
      const response = await api.post("/auth/login", { username, password });
      localStorage.setItem("token", response.data.token);
      onLoginBerhasil();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          `${isRegistering ? "Pendaftaran" : "Login"} gagal. Periksa koneksi backend.`
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="login-form" onSubmit={handleSubmit}>
      <input
        aria-label="Username"
        placeholder="Username"
        value={username}
        onChange={(event) => setUsername(event.target.value)}
        required
      />
      <input
        aria-label="Password"
        type="password"
        placeholder="Password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        required
      />
      <button type="submit" disabled={submitting}>
        {submitting
          ? isRegistering
            ? "Membuat akun..."
            : "Login..."
          : isRegistering
            ? "Daftar"
            : "Login"}
      </button>
      <button
        type="button"
        className="auth-toggle"
        onClick={() => {
          setIsRegistering((current) => !current);
          setError("");
        }}
      >
        {isRegistering ? "Sudah punya akun? Login" : "Belum punya akun? Daftar"}
      </button>
      {error && <span className="api-error">{error}</span>}
    </form>
  );
}

export default AuthForm;
