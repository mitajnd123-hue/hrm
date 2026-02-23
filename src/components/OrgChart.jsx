import { useState, useEffect } from "react";
import { HiChevronDown, HiChevronRight, HiUser, HiMail, HiPhone, HiBriefcase } from "react-icons/hi";

export default function OrgChart({ employees }) {
  const [expandedNodes, setExpandedNodes] = useState(new Set());
  const [orgTree, setOrgTree] = useState([]);
  const [expandAll, setExpandAll] = useState(true);
  const [roleFilter, setRoleFilter] = useState("All");
  const [filteredEmployees, setFilteredEmployees] = useState([]);

  useEffect(() => {
    if (employees && employees.length > 0) {
      // Apply role filter
      let filtered = employees;
      if (roleFilter !== "All") {
        filtered = employees.filter(emp => emp.role === roleFilter);
      }
      setFilteredEmployees(filtered);

      const tree = buildOrgTree(filtered);
      setOrgTree(tree);
      // Auto-expand all nodes
      if (expandAll) {
        const allIds = filtered.map(emp => emp.id);
        setExpandedNodes(new Set(allIds));
      }
    }
  }, [employees, expandAll, roleFilter]);

  // Build hierarchical tree structure
  const buildOrgTree = (empList) => {
    // Create a map for quick lookup
    const empMap = {};
    empList.forEach(emp => {
      empMap[emp.id] = { ...emp, children: [] };
    });

    // Build tree structure
    const roots = [];
    empList.forEach(emp => {
      if (emp.manager_id && empMap[emp.manager_id]) {
        empMap[emp.manager_id].children.push(empMap[emp.id]);
      } else {
        roots.push(empMap[emp.id]);
      }
    });

    return roots;
  };

  const toggleNode = (nodeId) => {
    const newExpanded = new Set(expandedNodes);
    if (newExpanded.has(nodeId)) {
      newExpanded.delete(nodeId);
    } else {
      newExpanded.add(nodeId);
    }
    setExpandedNodes(newExpanded);
  };

  const handleExpandAll = () => {
    const allIds = filteredEmployees.map(emp => emp.id);
    setExpandedNodes(new Set(allIds));
    setExpandAll(true);
  };

  const handleCollapseAll = () => {
    setExpandedNodes(new Set());
    setExpandAll(false);
  };

  // Get unique roles
  const uniqueRoles = ["All", ...new Set(employees.map(emp => emp.role))].sort();

  const getHierarchyColor = (level) => {
    const colors = {
      1: { bg: "#fef3c7", border: "#fbbf24", text: "#92400e" }, // CEO/President - Gold
      2: { bg: "#dbeafe", border: "#3b82f6", text: "#1e3a8a" }, // VP/Director - Blue
      3: { bg: "#d1fae5", border: "#10b981", text: "#065f46" }, // Manager - Green
      4: { bg: "#e9d5ff", border: "#a855f7", text: "#581c87" }, // Team Lead - Purple
      5: { bg: "#fecdd3", border: "#f43f5e", text: "#881337" }, // Senior - Pink
      default: { bg: "#f1f5f9", border: "#94a3b8", text: "#334155" } // Staff - Gray
    };
    return colors[level] || colors.default;
  };

  const getRoleIcon = (role) => {
    const roleIcons = {
      'CEO': '👑',
      'President': '👑',
      'VP': '🎖️',
      'Director': '🎖️',
      'Manager': '👨‍💼',
      'Team Lead': '👔',
      'Senior': '⭐',
      'Admin': '🔧',
      'HR': '👥',
      'Employee': '👤'
    };
    
    for (const [key, icon] of Object.entries(roleIcons)) {
      if (role.includes(key)) return icon;
    }
    return '👤';
  };

  const EmployeeNode = ({ employee, level = 0 }) => {
    const isExpanded = expandedNodes.has(employee.id);
    const hasChildren = employee.children && employee.children.length > 0;
    const hierarchyLevel = employee.hierarchy_level || level + 1;
    const colors = getHierarchyColor(hierarchyLevel);

    return (
      <div style={{ marginLeft: level > 0 ? "0px" : "0" }}>
        {/* Employee Card */}
        <div
          style={{
            marginBottom: "16px",
            padding: "16px",
            background: "white",
            border: `3px solid ${colors.border}`,
            borderRadius: "12px",
            boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)",
            transition: "all 0.2s ease",
            cursor: hasChildren ? "pointer" : "default",
            position: "relative"
          }}
          onClick={() => hasChildren && toggleNode(employee.id)}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "translateY(-2px)";
            e.currentTarget.style.boxShadow = "0 8px 20px rgba(15, 23, 42, 0.12)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "0 4px 12px rgba(15, 23, 42, 0.08)";
          }}
        >
          {/* Hierarchy Level Badge */}
          <div
            style={{
              position: "absolute",
              top: "-12px",
              right: "16px",
              background: colors.border,
              color: "white",
              padding: "4px 12px",
              borderRadius: "12px",
              fontSize: "11px",
              fontWeight: "700",
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.15)"
            }}
          >
            Level {hierarchyLevel}
          </div>

          <div style={{ display: "flex", alignItems: "start", gap: "16px" }}>
            {/* Expand/Collapse Icon */}
            {hasChildren && (
              <div
                style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "8px",
                  background: colors.bg,
                  border: `2px solid ${colors.border}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  transition: "transform 0.2s ease"
                }}
              >
                {isExpanded ? (
                  <HiChevronDown size={20} color={colors.text} />
                ) : (
                  <HiChevronRight size={20} color={colors.text} />
                )}
              </div>
            )}

            {/* Profile Photo */}
            <div
              style={{
                width: "64px",
                height: "64px",
                borderRadius: "50%",
                background: employee.photo
                  ? `url(${employee.photo})`
                  : `linear-gradient(135deg, ${colors.border} 0%, ${colors.text} 100%)`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                fontSize: "24px",
                fontWeight: "700",
                border: `4px solid ${colors.border}`,
                flexShrink: 0,
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)"
              }}
            >
              {!employee.photo && (employee.name?.[0]?.toUpperCase() || '?')}
            </div>

            {/* Employee Info */}
            <div style={{ flex: 1 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  marginBottom: "6px"
                }}
              >
                <span style={{ fontSize: "24px" }}>{getRoleIcon(employee.role)}</span>
                <h3
                  style={{
                    fontSize: "18px",
                    fontWeight: "700",
                    color: "#0f172a",
                    margin: 0
                  }}
                >
                  {employee.name}
                </h3>
                <span
                  style={{
                    padding: "4px 10px",
                    background: colors.bg,
                    color: colors.text,
                    borderRadius: "8px",
                    fontSize: "12px",
                    fontWeight: "700",
                    border: `2px solid ${colors.border}`
                  }}
                >
                  {employee.role}
                </span>
              </div>

              {employee.position && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    marginBottom: "8px"
                  }}
                >
                  <HiBriefcase size={16} color="#64748b" />
                  <span
                    style={{
                      fontSize: "14px",
                      fontWeight: "600",
                      color: "#475569"
                    }}
                  >
                    {employee.position}
                  </span>
                </div>
              )}

              <div style={{ display: "flex", gap: "20px", marginTop: "8px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <HiMail size={16} color="#64748b" />
                  <span style={{ fontSize: "13px", color: "#64748b" }}>
                    {employee.email}
                  </span>
                </div>
                {employee.phone && (
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <HiPhone size={16} color="#64748b" />
                    <span style={{ fontSize: "13px", color: "#64748b" }}>
                      {employee.phone}
                    </span>
                  </div>
                )}
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "12px",
                  marginTop: "8px",
                  flexWrap: "wrap"
                }}
              >
                <span
                  style={{
                    padding: "4px 10px",
                    background: "#f1f5f9",
                    color: "#475569",
                    borderRadius: "6px",
                    fontSize: "12px",
                    fontWeight: "600"
                  }}
                >
                  📂 {employee.department}
                </span>
                {hasChildren && (
                  <span
                    style={{
                      padding: "4px 10px",
                      background: colors.bg,
                      color: colors.text,
                      borderRadius: "6px",
                      fontSize: "12px",
                      fontWeight: "700",
                      border: `1px solid ${colors.border}`
                    }}
                  >
                    👥 {employee.children.length} {employee.children.length === 1 ? 'Report' : 'Reports'}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Team Count Badge */}
          {hasChildren && (
            <div
              style={{
                position: "absolute",
                bottom: "-12px",
                left: "50%",
                transform: "translateX(-50%)",
                background: "white",
                border: `2px solid ${colors.border}`,
                borderRadius: "20px",
                padding: "4px 16px",
                fontSize: "12px",
                fontWeight: "700",
                color: colors.text,
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
                whiteSpace: "nowrap"
              }}
            >
              {isExpanded ? "▼ Hide Team" : "▶ Show Team"}
            </div>
          )}
        </div>

        {/* Children - Indented */}
        {isExpanded && hasChildren && (
          <div
            style={{
              marginLeft: "48px",
              paddingLeft: "24px",
              borderLeft: `3px dashed ${colors.border}`,
              marginTop: "8px",
              marginBottom: "16px"
            }}
          >
            {employee.children.map((child) => (
              <EmployeeNode
                key={child.id}
                employee={child}
                level={level + 1}
              />
            ))}
          </div>
        )}
      </div>
    );
  };

  if (!employees || employees.length === 0) {
    return (
      <div
        style={{
          padding: "60px 20px",
          textAlign: "center",
          background: "white",
          borderRadius: "12px",
          border: "2px dashed #e2e8f0"
        }}
      >
        <div style={{ fontSize: "64px", marginBottom: "16px" }}>📊</div>
        <h3 style={{ fontSize: "20px", fontWeight: "700", color: "#1e293b", marginBottom: "8px" }}>
          No Organization Data
        </h3>
        <p style={{ color: "#64748b", fontSize: "14px" }}>
          Add employees to build your organization chart
        </p>
      </div>
    );
  }

  return (
    <div style={{ padding: "20px" }}>
      {/* Control Bar */}
      <div style={{
        background: "white",
        padding: "16px",
        borderRadius: "12px",
        marginBottom: "16px",
        border: "2px solid #e2e8f0",
        boxShadow: "0 2px 8px rgba(15, 23, 42, 0.04)",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "12px"
      }}>
        <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
          <button
            onClick={handleExpandAll}
            style={{
              padding: "8px 16px",
              background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: "600",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              boxShadow: "0 2px 8px rgba(16, 185, 129, 0.3)"
            }}
          >
            ➕ Expand All
          </button>
          <button
            onClick={handleCollapseAll}
            style={{
              padding: "8px 16px",
              background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: "600",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              boxShadow: "0 2px 8px rgba(239, 68, 68, 0.3)"
            }}
          >
            ➖ Collapse All
          </button>
          
          {/* Role Filter */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <label style={{ fontSize: "13px", fontWeight: "600", color: "#475569" }}>
              Filter by Role:
            </label>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              style={{
                padding: "8px 12px",
                border: "2px solid #e2e8f0",
                borderRadius: "8px",
                fontSize: "13px",
                fontWeight: "600",
                outline: "none",
                cursor: "pointer",
                background: "white",
                color: "#475569"
              }}
            >
              {uniqueRoles.map(role => (
                <option key={role} value={role}>
                  {role === "All" ? "👥 All Roles" : `${getRoleIcon(role)} ${role}`}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div style={{
          padding: "8px 16px",
          background: "#f8fafc",
          borderRadius: "8px",
          fontSize: "13px",
          fontWeight: "600",
          color: "#475569"
        }}>
          👥 {filteredEmployees.length} {roleFilter !== "All" ? roleFilter : "Total"} Employee{filteredEmployees.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Legend */}
      <div
        style={{
          background: "white",
          padding: "16px",
          borderRadius: "12px",
          marginBottom: "24px",
          border: "2px solid #e2e8f0",
          boxShadow: "0 2px 8px rgba(15, 23, 42, 0.04)"
        }}
      >
        <h4 style={{ fontSize: "14px", fontWeight: "700", color: "#1e293b", marginBottom: "12px" }}>
          🎯 Hierarchy Levels
        </h4>
        <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
          {[
            { level: 1, title: "CEO/President", color: "#fbbf24" },
            { level: 2, title: "VP/Director", color: "#3b82f6" },
            { level: 3, title: "Manager", color: "#10b981" },
            { level: 4, title: "Team Lead", color: "#a855f7" },
            { level: 5, title: "Senior", color: "#f43f5e" },
            { level: 6, title: "Staff", color: "#94a3b8" }
          ].map((item) => (
            <div
              key={item.level}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "6px 12px",
                background: "#f8fafc",
                borderRadius: "8px",
                border: `2px solid ${item.color}`
              }}
            >
              <div
                style={{
                  width: "12px",
                  height: "12px",
                  borderRadius: "50%",
                  background: item.color
                }}
              />
              <span style={{ fontSize: "12px", fontWeight: "600", color: "#475569" }}>
                L{item.level}: {item.title}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Organization Tree */}
      <div>
        {orgTree.map((employee) => (
          <EmployeeNode key={employee.id} employee={employee} />
        ))}
      </div>
    </div>
  );
}
