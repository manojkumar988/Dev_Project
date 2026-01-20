import React, { useState,useEffect } from "react";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch("http://localhost:8000/me", {
          method: "GET",
          credentials: "include", 
        });

        if (!res.ok) return setLoading(false); 
        const data = await res.json();
        localStorage.setItem(
          "user",
          JSON.stringify({
            id: data.id,
            name: data.name,
            email: data.email,
            roles: data.roles,
          })
        );

        if (data.roles.includes("admin")) navigate("/dashboard");
        else navigate(`/users/${data.id}`);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };

    fetchUser();
  }, [navigate]);
const handleGoogleLogin = () => {
   localStorage.removeItem("user"); 
  window.location.href = "http://localhost:8000/auth/google";
};

  const handleLogin = async () => {
  try {
    const res = await fetch("http://localhost:8000/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include", 
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      const err = await res.json();
      alert(err.detail || "Login failed");
      return;
    }

    const meRes = await fetch("http://localhost:8000/me", {
      method: "GET",
      credentials: "include",  
    });

    if (!meRes.ok) {
      const err = await meRes.json();
      alert(err.detail || "Failed to get user info");
      return;
    }

    const meData = await meRes.json();

    localStorage.setItem("user", JSON.stringify({
      id: meData.id,
      name: meData.name,
      email: meData.email,
      roles: meData.roles
    }));

    if (meData.roles.includes("admin")) {
      navigate("/dashboard");
    } else {
      navigate(`/users/${meData.id}`);
    }

  } catch (err) {
    console.error(err);
    alert("Something went wrong during login");
  }
};






  return (
    <div style={styles.container}>
      <div style={styles.formBox}>
        <h1 style={styles.title}>Asset Managment Login</h1>
        <p style={styles.subtitle}>
          Enter your email and password to access your account.
        </p>

        <label style={styles.label}>Email</label>
        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={styles.input}
        />

        <label style={styles.label}>Password</label>
        <input
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={styles.input}
        />

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
  
</div>




        <button onClick={handleLogin} style={styles.button}>
          Log In
        </button>

        <p style={styles.orLogin}>Or Login With</p>

        <div style={styles.socialButtons}>
          <button style={styles.socialBtn} onClick={handleGoogleLogin}>
  Google
</button>

          <button style={styles.socialBtn}>Outlook</button>
        </div>

       
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "100vh",
    background: "#f9fafb", 
    fontFamily: "Arial, sans-serif",
  },
  formBox: {
    width: "400px",
  },
  title: { marginBottom: "10px", fontSize: "28px" },
  subtitle: { marginBottom: "30px", color: "#777", fontSize: "14px" },
  label: { display: "block", marginBottom: "5px", fontWeight: "bold" },
  input: {
    width: "100%",
    padding: "12px",
    marginBottom: "20px",
    borderRadius: "8px",
    border: "1px solid #ccc",
    fontSize: "14px",
  },
  rememberForgot: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "20px",
    fontSize: "13px",
  },
  forgot: { textDecoration: "none", color: "#4f46ef" },
  button: {
    width: "100%",
    padding: "12px",
    background: "#4f46ef",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "16px",
    marginBottom: "15px",
  },
  orLogin: { textAlign: "center", color: "#999", marginBottom: "15px" },
  socialButtons: { display: "flex", justifyContent: "space-between" },
  socialBtn: {
    width: "48%",
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid #ccc",
    background: "#fff",
    cursor: "pointer",
  },
  register: { textAlign: "center", marginTop: "20px", fontSize: "13px" },
};

export default Login;
