import React, { useEffect, useState } from "react";

export default function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    inviteCode: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [userData, setUserData] = useState<{ name: string; email: string; phone: string; shareLink: string } | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const invite = params.get("invitecode") || params.get("invite");
    if (invite) {
      setForm((prev) => ({ ...prev, inviteCode: invite }));
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("http://localhost:8080/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          invite_code: form.inviteCode,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao registrar.");

      setUserData({
        name: data.Name,
        email: data.Email,
        phone: data.Phone,
        shareLink: `${window.location.origin}?invitecode=${data.InviteCode}`,
      });

      setShowModal(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Cadastro</h2>
        <form onSubmit={handleSubmit}>
          <Input label="Nome" name="name" value={form.name} onChange={handleChange} required />
          <Input label="Email" name="email" type="email" value={form.email} onChange={handleChange} required />
          <Input label="Telefone" name="phone" value={form.phone} onChange={handleChange} required />

          <button type="submit" disabled={loading} style={styles.button}>
            {loading ? "Enviando..." : "Registrar"}
          </button>
        </form>

        {error && <p style={{ color: "red", marginTop: 16 }}>{error}</p>}
      </div>

      {showModal && userData && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <h3>Cadastro realizado com sucesso!</h3>
            <p><strong>Nome:</strong> {userData.name}</p>
            <p><strong>Email:</strong> {userData.email}</p>
            <p><strong>Telefone:</strong> {userData.phone}</p>
            <p>
              <strong>Link de convite:</strong>{" "}
              <a href={userData.shareLink} target="_blank" rel="noopener noreferrer" style={{ wordBreak: "break-all" }}>
                {userData.shareLink}
              </a>
            </p>
            <button onClick={() => setShowModal(false)} style={{ marginTop: 20 }}>Fechar</button>
          </div>
        </div>
      )}
    </div>
  );
}

function Input({
  label,
  name,
  type = "text",
  value,
  onChange,
  required = false,
}: {
  label: string;
  name: string;
  type?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  required?: boolean;
}) {
  return (
    <div style={{ marginBottom: 20 }}>
      <label htmlFor={name} style={styles.label}>{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        placeholder={label}
        style={styles.input}
      />
    </div>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    minHeight: "100vh",
    width: "100vw",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#f5f6fa",
  },
  card: {
    width: 400,
    background: "#fff",
    borderRadius: 16,
    boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
    padding: 40,
    display: "flex",
    flexDirection: "column",
  },
  title: {
    textAlign: "center",
    color: "#333",
    marginBottom: 28,
  },
  label: {
    display: "block",
    marginBottom: 8,
    color: "#555",
    fontWeight: 500,
  },
  input: {
    width: "100%",
    padding: "12px 0",
    border: "1px solid #ccc",
    borderRadius: 8,
    fontSize: 16,
    outline: "none",
  },
  button: {
    width: "100%",
    background: "linear-gradient(90deg, #4CAF50 0%, #43a047 100%)",
    color: "white",
    padding: "14px",
    border: "none",
    borderRadius: 8,
    fontSize: 18,
    fontWeight: 600,
    cursor: "pointer",
  },
  modalOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 9999,
  },
  modal: {
    background: "#fff",
    padding: 30,
    borderRadius: 10,
    maxWidth: 500,
    width: "100%",
    boxShadow: "0 0 20px rgba(0,0,0,0.2)",
    textAlign: "left",
  },
};
