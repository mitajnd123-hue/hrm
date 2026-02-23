import { useState } from "react";

export default function HolidayCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedHoliday, setSelectedHoliday] = useState(null);
  const [showHolidayModal, setShowHolidayModal] = useState(false);
  const [showHolidayList, setShowHolidayList] = useState(false);

  // Indian Holidays 2026 - Same as old dashboard with additional details
  const holidays = [
    { date: "2026-01-26", name: "Republic Day", description: "Celebrates the adoption of the Constitution of India in 1950. National holiday observed across the country.", type: "National", emoji: "🇮🇳" },
    { date: "2026-03-14", name: "Holi", description: "Festival of colors celebrating the victory of good over evil. People play with colors and share sweets.", type: "Festival", emoji: "🎨" },
    { date: "2026-04-02", name: "Ram Navami", description: "Celebrates the birth of Lord Rama. Fasting, prayers, and processions mark this auspicious day.", type: "Festival", emoji: "🕉️" },
    { date: "2026-04-06", name: "Mahavir Jayanti", description: "Birth anniversary of Lord Mahavira, founder of Jainism. Observed with fasting and prayers.", type: "Festival", emoji: "🧘" },
    { date: "2026-04-10", name: "Good Friday", description: "Christian holiday commemorating the crucifixion of Jesus Christ. Observed with church services.", type: "Religious", emoji: "✝️" },
    { date: "2026-04-21", name: "Eid ul-Fitr", description: "Marks the end of Ramadan. Celebrated with prayers, feasts, and exchange of gifts.", type: "Religious", emoji: "🌙" },
    { date: "2026-05-01", name: "May Day", description: "International Workers' Day. Celebrates the achievements of workers and the labor movement.", type: "National", emoji: "👷" },
    { date: "2026-08-15", name: "Independence Day", description: "Celebrates India's independence from British rule in 1947. Flag hoisting and patriotic events.", type: "National", emoji: "🇮🇳" },
    { date: "2026-08-26", name: "Janmashtami", description: "Celebrates the birth of Lord Krishna. Temples are decorated and devotional songs are sung.", type: "Festival", emoji: "🐘" },
    { date: "2026-10-02", name: "Gandhi Jayanti", description: "Birth anniversary of Mahatma Gandhi. Observed with prayer meetings and non-violence pledges.", type: "National", emoji: "🙏" },
    { date: "2026-10-19", name: "Dussehra", description: "Celebrates the victory of Lord Rama over Ravana. Effigies of Ravana are burned.", type: "Festival", emoji: "🎭" },
    { date: "2026-11-08", name: "Diwali", description: "Festival of lights celebrating the victory of light over darkness. Homes are decorated with lamps.", type: "Festival", emoji: "🪔" },
    { date: "2026-11-09", name: "Govardhan Puja", description: "Celebrates Lord Krishna lifting Govardhan hill. Observed the day after Diwali.", type: "Festival", emoji: "⛰️" },
    { date: "2026-11-25", name: "Guru Nanak Jayanti", description: "Birth anniversary of Guru Nanak, founder of Sikhism. Gurdwaras are decorated and hymns sung.", type: "Religious", emoji: "📿" },
    { date: "2026-12-25", name: "Christmas", description: "Celebrates the birth of Jesus Christ. Churches are decorated and special services are held.", type: "Religious", emoji: "🎄" }
  ];

  // Get next holiday or today's holiday (same logic as old dashboard)
  const getNextHoliday = () => {
    const today = new Date();
    const nextHoliday = holidays.find(h => new Date(h.date) >= today);
    return nextHoliday;
  };

  const nextHoliday = getNextHoliday();
  const today = new Date();
  const isHolidayToday = nextHoliday && nextHoliday.date === today.toISOString().split('T')[0];

  const openHolidayModal = (holiday) => {
    setSelectedHoliday(holiday);
    setShowHolidayModal(true);
  };

  const closeHolidayModal = () => {
    setShowHolidayModal(false);
    setSelectedHoliday(null);
  };

  const modalOverlay = {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
    padding: "20px"
  };

  const modalContent = {
    background: "white",
    borderRadius: "12px",
    padding: "24px",
    maxWidth: "500px",
    width: "100%",
    maxHeight: "80vh",
    overflow: "auto",
    boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
    position: "relative"
  };

  return (
    <div style={{
      background: "white",
      borderRadius: "8px",
      boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
      border: "1px solid #e5e7eb",
      overflow: "hidden"
    }}>
      {/* Header - Clean Keka Style */}
      <div 
        style={{
          padding: "16px 20px",
          borderBottom: "1px solid #e5e7eb",
          background: "white",
          cursor: "pointer"
        }}
        onClick={() => setShowHolidayList(!showHolidayList)}
      >
        <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between"
        }}>
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "8px"
          }}>
            <div style={{
              width: "24px",
              height: "24px",
              background: "#3b82f6",
              borderRadius: "4px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}>
              <span style={{ fontSize: "12px", color: "white" }}>📅</span>
            </div>
            <div>
              <h3 style={{
                fontSize: "14px",
                fontWeight: "600",
                color: "#111827",
                margin: "0",
                lineHeight: "1.2"
              }}>
                Holiday Calendar
              </h3>
              <p style={{
                fontSize: "12px",
                color: "#6b7280",
                margin: "0"
              }}>
                🇮🇳 India Public Holidays 2026
              </p>
            </div>
          </div>

          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "8px"
          }}>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setCurrentDate(new Date());
              }}
              style={{
                padding: "4px 8px",
                background: "#f3f4f6",
                border: "1px solid #d1d5db",
                borderRadius: "4px",
                fontSize: "12px",
                fontWeight: "500",
                color: "#374151",
                cursor: "pointer"
              }}
            >
              Today
            </button>
            <div style={{
              fontSize: "14px",
              color: "#6b7280",
              transform: showHolidayList ? "rotate(180deg)" : "rotate(0deg)",
              transition: "transform 0.2s ease"
            }}>
              ▼
            </div>
          </div>
        </div>
      </div>

      {/* Expandable Content */}
      {showHolidayList && (
        <>
          {/* Next Holiday Banner - Same as old dashboard */}
          {nextHoliday && (
            <div style={{
              background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
              padding: "16px 20px",
              borderBottom: "1px solid #e5e7eb"
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                <div style={{
                  width: "50px",
                  height: "50px",
                  background: "rgba(255, 255, 255, 0.2)",
                  borderRadius: "8px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  backdropFilter: "blur(10px)",
                  border: "2px solid rgba(255, 255, 255, 0.3)"
                }}>
                  <span style={{ color: "white", fontSize: "18px", fontWeight: "700", lineHeight: 1 }}>
                    {new Date(nextHoliday.date).getDate()}
                  </span>
                  <span style={{ color: "rgba(255, 255, 255, 0.9)", fontSize: "9px", fontWeight: "600", textTransform: "uppercase" }}>
                    {new Date(nextHoliday.date).toLocaleDateString('en-IN', { month: 'short' })}
                  </span>
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, color: "white", fontSize: "16px", fontWeight: "700" }}>
                    {isHolidayToday ? "🎉 Today's Holiday!" : "🔜 Next Holiday"}
                  </p>
                  <p style={{ margin: "4px 0 0 0", color: "rgba(255, 255, 255, 0.95)", fontSize: "14px", fontWeight: "500" }}>
                    {nextHoliday.name}
                  </p>
                  {!isHolidayToday && (
                    <p style={{ margin: "4px 0 0 0", color: "rgba(255, 255, 255, 0.85)", fontSize: "12px" }}>
                      {(() => {
                        const holidayDate = new Date(nextHoliday.date);
                        const daysUntil = Math.ceil((holidayDate - today) / (1000 * 60 * 60 * 24));
                        return daysUntil === 1 ? 'Tomorrow' : `In ${daysUntil} days`;
                      })()}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Holiday List Table - Same as old dashboard */}
          <div style={{ padding: "20px" }}>
            <div style={{
              background: "#f8fafc",
              borderRadius: "8px",
              overflow: "hidden",
              border: "1px solid #e2e8f0"
            }}>
              <div style={{
                padding: "12px 16px",
                background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
                color: "white",
                fontSize: "14px",
                fontWeight: "600"
              }}>
                📋 All Holidays 2026
              </div>
              <div style={{ maxHeight: "400px", overflowY: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead style={{ position: "sticky", top: 0, background: "#f1f5f9" }}>
                    <tr>
                      <th style={{ padding: "10px 16px", textAlign: "left", color: "#374151", fontSize: "12px", fontWeight: "600", borderBottom: "1px solid #e2e8f0" }}>Date</th>
                      <th style={{ padding: "10px 16px", textAlign: "left", color: "#374151", fontSize: "12px", fontWeight: "600", borderBottom: "1px solid #e2e8f0" }}>Day</th>
                      <th style={{ padding: "10px 16px", textAlign: "left", color: "#374151", fontSize: "12px", fontWeight: "600", borderBottom: "1px solid #e2e8f0" }}>Holiday</th>
                      <th style={{ padding: "10px 16px", textAlign: "center", color: "#374151", fontSize: "12px", fontWeight: "600", borderBottom: "1px solid #e2e8f0" }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {holidays.map((holiday, index) => {
                      const holidayDate = new Date(holiday.date);
                      const today = new Date();
                      const isPast = holidayDate < today && holiday.date !== today.toISOString().split('T')[0];
                      const isToday = holiday.date === today.toISOString().split('T')[0];
                      const isUpcoming = holidayDate > today;

                      return (
                        <tr
                          key={index}
                          style={{
                            background: index % 2 === 0 ? "white" : "#f8fafc",
                            borderBottom: "1px solid #e2e8f0",
                            opacity: isPast ? 0.5 : 1
                          }}
                        >
                          <td style={{ padding: "12px 16px" }}>
                            <span style={{ color: "#1e293b", fontSize: "13px", fontWeight: "600" }}>
                              {holidayDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                            </span>
                          </td>
                          <td style={{ padding: "12px 16px" }}>
                            <span style={{ color: "#64748b", fontSize: "13px" }}>
                              {holidayDate.toLocaleDateString('en-IN', { weekday: 'long' })}
                            </span>
                          </td>
                          <td style={{ padding: "12px 16px" }}>
                            <span style={{ color: "#1e293b", fontSize: "13px", fontWeight: "500", cursor: "pointer" }} onClick={() => openHolidayModal(holiday)}>
                              {holiday.name}
                            </span>
                          </td>
                          <td style={{ padding: "12px 16px", textAlign: "center" }}>
                            {isToday && (
                              <span style={{
                                background: "#10b981",
                                color: "white",
                                padding: "3px 8px",
                                borderRadius: "10px",
                                fontSize: "11px",
                                fontWeight: "600"
                              }}>
                                Today
                              </span>
                            )}
                            {isUpcoming && (
                              <span style={{
                                background: "#dbeafe",
                                color: "#1e40af",
                                padding: "3px 8px",
                                borderRadius: "10px",
                                fontSize: "11px",
                                fontWeight: "600"
                              }}>
                                Upcoming
                              </span>
                            )}
                            {isPast && (
                              <span style={{
                                background: "#f1f5f9",
                                color: "#94a3b8",
                                padding: "3px 8px",
                                borderRadius: "10px",
                                fontSize: "11px",
                                fontWeight: "600"
                              }}>
                                Past
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Legend */}
            <div style={{
              marginTop: "16px",
              padding: "12px",
              background: "#f9fafb",
              borderRadius: "6px",
              border: "1px solid #e5e7eb"
            }}>
              <div style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "16px",
                flexWrap: "wrap"
              }}>
                <div style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                  fontSize: "11px",
                  color: "#374151"
                }}>
                  <div style={{
                    width: "8px",
                    height: "8px",
                    background: "#10b981",
                    borderRadius: "2px"
                  }}></div>
                  <span>Today</span>
                </div>
                <div style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                  fontSize: "11px",
                  color: "#374151"
                }}>
                  <div style={{
                    width: "8px",
                    height: "8px",
                    background: "#dbeafe",
                    borderRadius: "2px",
                    border: "1px solid #1e40af"
                  }}></div>
                  <span>Upcoming</span>
                </div>
                <div style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                  fontSize: "11px",
                  color: "#374151"
                }}>
                  <div style={{
                    width: "8px",
                    height: "8px",
                    background: "#f1f5f9",
                    borderRadius: "2px"
                  }}></div>
                  <span>Past</span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Holiday Detail Modal */}
      {showHolidayModal && selectedHoliday && (
        <div style={modalOverlay} onClick={closeHolidayModal}>
          <div style={modalContent} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h3 style={{ margin: 0, color: "#1e293b", fontSize: "20px", fontWeight: "700" }}>
                {selectedHoliday.emoji} {selectedHoliday.name}
              </h3>
              <button
                onClick={closeHolidayModal}
                style={{
                  background: "transparent",
                  border: "none",
                  fontSize: "24px",
                  cursor: "pointer",
                  color: "#64748b",
                  padding: "0",
                  lineHeight: 1
                }}
              >
                ×
              </button>
            </div>

            <div style={{ marginBottom: "20px" }}>
              <div style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginBottom: "16px",
                padding: "12px",
                background: "#f8fafc",
                borderRadius: "8px",
                border: "1px solid #e2e8f0"
              }}>
                <div style={{
                  width: "40px",
                  height: "40px",
                  background: "#3b82f6",
                  borderRadius: "8px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "16px"
                }}>
                  📅
                </div>
                <div>
                  <p style={{ margin: "0 0 4px 0", fontSize: "14px", fontWeight: "600", color: "#1e293b" }}>
                    {new Date(selectedHoliday.date).toLocaleDateString('en-IN', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                  <p style={{ margin: 0, fontSize: "12px", color: "#64748b" }}>
                    {selectedHoliday.type} Holiday
                  </p>
                </div>
              </div>

              <div style={{
                padding: "16px",
                background: "#f0f9ff",
                borderRadius: "8px",
                border: "1px solid #bae6fd"
              }}>
                <h4 style={{ margin: "0 0 8px 0", fontSize: "14px", fontWeight: "600", color: "#1e293b" }}>
                  📖 About this Holiday
                </h4>
                <p style={{ margin: 0, fontSize: "13px", color: "#374151", lineHeight: "1.5" }}>
                  {selectedHoliday.description}
                </p>
              </div>
            </div>

            <div style={{
              display: "flex",
              gap: "12px",
              justifyContent: "flex-end"
            }}>
              <button
                onClick={closeHolidayModal}
                style={{
                  padding: "8px 16px",
                  background: "#f3f4f6",
                  border: "1px solid #d1d5db",
                  borderRadius: "6px",
                  fontSize: "13px",
                  fontWeight: "500",
                  color: "#374151",
                  cursor: "pointer"
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}