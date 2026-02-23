// Dashboard.jsx
import React from "react";
import Header from "../components/Header";
import DashboardCards from "../components/DashboardCards";

function Dashboard({ logout }) {
  const cardData = [
    { title: "Total Employees", value: 25 },
    { title: "Present Today", value: 20 },
    { title: "Pending Leaves", value: 3 },
  ];

  return (
    <div style={{ flex: 1 }}>
      <Header title="Dashboard" logout={logout} />
      <div style={{ padding: "20px" }}>
        <h2>Welcome to Smart HRM 👋</h2>
        <DashboardCards data={cardData} />
      </div>
    </div>
  );
}

export default Dashboard;
