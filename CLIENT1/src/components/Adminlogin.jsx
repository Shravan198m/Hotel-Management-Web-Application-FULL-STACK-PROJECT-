import React, { useState } from "react";

export default function AdminLogin({ onLogin, msg }) {
  const [pw, setPw] = useState("");

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onLogin(pw);
          setPw("");
        }}
      >
        <label>Admin Password</label>
        <input
          type="password"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          required
        />
        <button type="submit">Login</button>
      </form>

      {msg && (
        <div
          className={msg.includes("Incorrect") ? "err" : "ok"}
          style={{ marginTop: 12 }}
        >
          {msg}
        </div>
      )}
    </div>
  );
}
