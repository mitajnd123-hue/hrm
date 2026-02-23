// Header.jsx
import React from "react";

function Header({ title, logout }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px", borderBottom: "1px solid #ddd" }}>
      <h3>{title}</h3>
      <button
        onClick={logout}
        style={{
          background: "#ef4444",
          color: "#fff",
          border: "none",
          padding: "8px 14px",
          borderRadius: "6px",
          cursor: "pointer"
        }}
      >
        Logout
      </button>
    </div>
  );
}

export default Header;
