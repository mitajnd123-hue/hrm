// 🎨 Reusable Modern UI Components with Theme
import { theme } from '../theme/theme';

// ==================== MODERN CARD ====================
export const ModernCard = ({ children, hover = true, style = {}, onClick }) => {
  return (
    <div
      onClick={onClick}
      style={{
        background: theme.colors.background.paper,
        borderRadius: theme.radius.xl,
        boxShadow: theme.shadows.md,
        padding: theme.spacing['2xl'],
        transition: `all ${theme.animations.normal} ${theme.animations.ease}`,
        border: '1px solid #e2e8f0',
        cursor: onClick ? 'pointer' : 'default',
        ...style
      }}
      onMouseEnter={(e) => {
        if (hover) {
          e.currentTarget.style.transform = 'translateY(-4px)';
          e.currentTarget.style.boxShadow = theme.shadows.xl;
        }
      }}
      onMouseLeave={(e) => {
        if (hover) {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = theme.shadows.md;
        }
      }}
    >
      {children}
    </div>
  );
};

// ==================== GLASS CARD ====================
export const GlassCard = ({ children, style = {}, intensity = 'medium' }) => {
  const glassStyle = theme.glass[intensity] || theme.glass.medium;
  
  return (
    <div
      style={{
        ...glassStyle,
        borderRadius: theme.radius.xl,
        padding: theme.spacing['2xl'],
        ...style
      }}
    >
      {children}
    </div>
  );
};

// ==================== STATS CARD ====================
export const StatsCard = ({ title, value, icon, color, trend, subtitle }) => {
  return (
    <ModernCard>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ flex: 1 }}>
          <p style={{
            margin: 0,
            fontSize: theme.typography.fontSize.sm,
            color: theme.colors.text.secondary,
            fontWeight: theme.typography.fontWeight.medium,
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
          }}>
            {title}
          </p>
          <h2 style={{
            margin: '8px 0 0 0',
            fontSize: theme.typography.fontSize['3xl'],
            fontWeight: theme.typography.fontWeight.bold,
            color: theme.colors.text.primary,
            letterSpacing: '-1px'
          }}>
            {value}
          </h2>
          {subtitle && (
            <p style={{
              margin: '6px 0 0 0',
              fontSize: theme.typography.fontSize.xs,
              color: theme.colors.text.secondary
            }}>
              {subtitle}
            </p>
          )}
          {trend && (
            <div style={{
              marginTop: '12px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 10px',
              borderRadius: theme.radius.full,
              background: trend.type === 'up' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
              fontSize: theme.typography.fontSize.xs,
              fontWeight: theme.typography.fontWeight.semibold,
              color: trend.type === 'up' ? theme.colors.success.main : theme.colors.danger.main
            }}>
              <span>{trend.type === 'up' ? '↗' : '↘'}</span>
              <span>{trend.value}</span>
            </div>
          )}
        </div>
        <div style={{
          width: '56px',
          height: '56px',
          borderRadius: theme.radius.lg,
          background: color || theme.gradients.purple,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '28px',
          boxShadow: `0 4px 16px ${color}20`
        }}>
          {icon}
        </div>
      </div>
    </ModernCard>
  );
};

// ==================== ACTION BUTTON ====================
export const ActionButton = ({ 
  children, 
  onClick, 
  variant = 'primary', 
  size = 'md', 
  disabled = false,
  fullWidth = false,
  icon,
  style = {}
}) => {
  const sizeStyles = {
    sm: { padding: `${theme.spacing.sm} ${theme.spacing.md}`, fontSize: theme.typography.fontSize.sm },
    md: { padding: `${theme.spacing.md} ${theme.spacing.xl}`, fontSize: theme.typography.fontSize.base },
    lg: { padding: `${theme.spacing.lg} ${theme.spacing['2xl']}`, fontSize: theme.typography.fontSize.lg }
  };

  const variantStyles = {
    primary: {
      background: theme.colors.primary.gradient,
      color: theme.colors.text.white,
      boxShadow: theme.shadows.primary,
      border: 'none'
    },
    secondary: {
      background: theme.colors.background.paper,
      color: theme.colors.text.primary,
      boxShadow: theme.shadows.sm,
      border: '1px solid #e2e8f0'
    },
    success: {
      background: theme.colors.success.gradient,
      color: theme.colors.text.white,
      boxShadow: theme.shadows.success,
      border: 'none'
    },
    danger: {
      background: theme.colors.danger.gradient,
      color: theme.colors.text.white,
      boxShadow: theme.shadows.danger,
      border: 'none'
    },
    ghost: {
      background: 'transparent',
      color: theme.colors.text.primary,
      boxShadow: 'none',
      border: 'none'
    }
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        ...sizeStyles[size],
        ...variantStyles[variant],
        borderRadius: theme.radius.md,
        fontWeight: theme.typography.fontWeight.semibold,
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: `all ${theme.animations.normal} ${theme.animations.ease}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: theme.spacing.sm,
        width: fullWidth ? '100%' : 'auto',
        opacity: disabled ? 0.5 : 1,
        ...style
      }}
      onMouseEnter={(e) => {
        if (!disabled) {
          e.currentTarget.style.transform = 'translateY(-2px)';
          if (variant === 'primary') e.currentTarget.style.boxShadow = '0 12px 28px rgba(102, 126, 234, 0.35)';
          else if (variant === 'success') e.currentTarget.style.boxShadow = '0 12px 28px rgba(16, 185, 129, 0.35)';
          else if (variant === 'danger') e.currentTarget.style.boxShadow = '0 12px 28px rgba(239, 68, 68, 0.35)';
        }
      }}
      onMouseLeave={(e) => {
        if (!disabled) {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = variantStyles[variant].boxShadow;
        }
      }}
    >
      {icon && <span style={{ fontSize: '18px' }}>{icon}</span>}
      {children}
    </button>
  );
};

// ==================== BADGE ====================
export const Badge = ({ children, variant = 'success', size = 'md' }) => {
  const variants = {
    success: {
      background: theme.colors.success.gradient,
      color: theme.colors.text.white,
      boxShadow: theme.shadows.success
    },
    warning: {
      background: theme.colors.warning.gradient,
      color: theme.colors.text.white,
      boxShadow: theme.shadows.warning
    },
    danger: {
      background: theme.colors.danger.gradient,
      color: theme.colors.text.white,
      boxShadow: theme.shadows.danger
    },
    info: {
      background: theme.colors.info.gradient,
      color: theme.colors.text.white,
      boxShadow: '0 4px 12px rgba(59, 130, 246, 0.25)'
    },
    primary: {
      background: theme.colors.primary.gradient,
      color: theme.colors.text.white,
      boxShadow: theme.shadows.primary
    }
  };

  const sizes = {
    sm: { padding: `${theme.spacing.xs} ${theme.spacing.sm}`, fontSize: theme.typography.fontSize.xs },
    md: { padding: `${theme.spacing.sm} ${theme.spacing.md}`, fontSize: theme.typography.fontSize.sm }
  };

  return (
    <span style={{
      ...variants[variant],
      ...sizes[size],
      borderRadius: theme.radius.full,
      fontWeight: theme.typography.fontWeight.bold,
      display: 'inline-flex',
      alignItems: 'center',
      gap: theme.spacing.xs,
      letterSpacing: '0.3px'
    }}>
      {children}
    </span>
  );
};

// ==================== DATA TABLE ====================
export const DataTable = ({ columns, data, onRowClick }) => {
  return (
    <div style={{
      background: theme.colors.background.paper,
      borderRadius: theme.radius.xl,
      boxShadow: theme.shadows.md,
      overflow: 'hidden',
      border: '1px solid #e2e8f0'
    }}>
      {/* Table Header */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: columns.map(c => c.width || '1fr').join(' '),
        background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
        padding: theme.spacing.lg,
        borderBottom: '2px solid #e2e8f0'
      }}>
        {columns.map((col, idx) => (
          <div
            key={idx}
            style={{
              fontSize: theme.typography.fontSize.sm,
              fontWeight: theme.typography.fontWeight.bold,
              color: theme.colors.text.secondary,
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}
          >
            {col.header}
          </div>
        ))}
      </div>

      {/* Table Body */}
      <div>
        {data.length === 0 ? (
          <div style={{
            padding: theme.spacing['3xl'],
            textAlign: 'center',
            color: theme.colors.text.secondary
          }}>
            <div style={{ fontSize: '48px', marginBottom: theme.spacing.md }}>📭</div>
            <p style={{ margin: 0, fontSize: theme.typography.fontSize.base }}>No data available</p>
          </div>
        ) : (
          data.map((row, rowIdx) => (
            <div
              key={rowIdx}
              onClick={() => onRowClick && onRowClick(row)}
              style={{
                display: 'grid',
                gridTemplateColumns: columns.map(c => c.width || '1fr').join(' '),
                padding: theme.spacing.lg,
                borderBottom: '1px solid #f1f5f9',
                cursor: onRowClick ? 'pointer' : 'default',
                transition: `all ${theme.animations.fast} ${theme.animations.ease}`,
                background: theme.colors.background.paper
              }}
              onMouseEnter={(e) => {
                if (onRowClick) {
                  e.currentTarget.style.background = '#fafbfc';
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = theme.colors.background.paper;
              }}
            >
              {columns.map((col, colIdx) => (
                <div
                  key={colIdx}
                  style={{
                    fontSize: theme.typography.fontSize.base,
                    color: theme.colors.text.primary,
                    fontWeight: theme.typography.fontWeight.medium
                  }}
                >
                  {col.render ? col.render(row[col.field], row) : row[col.field]}
                </div>
              ))}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

// ==================== MODAL ====================
export const Modal = ({ isOpen, onClose, title, children, size = 'md' }) => {
  if (!isOpen) return null;

  const sizes = {
    sm: '400px',
    md: '600px',
    lg: '800px',
    xl: '1000px'
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.5)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        padding: theme.spacing.xl
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: theme.colors.background.paper,
          borderRadius: theme.radius.xl,
          boxShadow: theme.shadows['2xl'],
          width: '100%',
          maxWidth: sizes[size],
          maxHeight: '90vh',
          overflow: 'auto',
          animation: 'modalSlideIn 0.3s ease-out'
        }}
      >
        {/* Modal Header */}
        {title && (
          <div style={{
            padding: theme.spacing.xl,
            borderBottom: '1px solid #e2e8f0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <h3 style={{
              margin: 0,
              fontSize: theme.typography.fontSize.xl,
              fontWeight: theme.typography.fontWeight.bold,
              color: theme.colors.text.primary
            }}>
              {title}
            </h3>
            <button
              onClick={onClose}
              style={{
                background: 'transparent',
                border: 'none',
                fontSize: '24px',
                cursor: 'pointer',
                color: theme.colors.text.secondary,
                padding: '4px 8px',
                borderRadius: theme.radius.md,
                transition: `all ${theme.animations.fast} ${theme.animations.ease}`
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#f1f5f9';
                e.currentTarget.style.color = theme.colors.text.primary;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = theme.colors.text.secondary;
              }}
            >
              ×
            </button>
          </div>
        )}

        {/* Modal Body */}
        <div style={{ padding: theme.spacing.xl }}>
          {children}
        </div>
      </div>

      <style>{`
        @keyframes modalSlideIn {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

// ==================== INPUT FIELD ====================
export const InputField = ({ 
  label, 
  type = 'text', 
  value, 
  onChange, 
  placeholder, 
  required = false,
  error,
  icon
}) => {
  return (
    <div style={{ marginBottom: theme.spacing.lg }}>
      {label && (
        <label style={{
          display: 'block',
          marginBottom: theme.spacing.sm,
          fontSize: theme.typography.fontSize.sm,
          fontWeight: theme.typography.fontWeight.semibold,
          color: theme.colors.text.primary
        }}>
          {label} {required && <span style={{ color: theme.colors.danger.main }}>*</span>}
        </label>
      )}
      <div style={{ position: 'relative' }}>
        {icon && (
          <span style={{
            position: 'absolute',
            left: theme.spacing.md,
            top: '50%',
            transform: 'translateY(-50%)',
            fontSize: '18px',
            color: theme.colors.text.secondary
          }}>
            {icon}
          </span>
        )}
        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          style={{
            width: '100%',
            padding: `${theme.spacing.md} ${theme.spacing.lg}`,
            paddingLeft: icon ? '44px' : theme.spacing.lg,
            borderRadius: theme.radius.md,
            border: `1px solid ${error ? theme.colors.danger.main : '#e2e8f0'}`,
            fontSize: theme.typography.fontSize.base,
            color: theme.colors.text.primary,
            background: theme.colors.background.paper,
            transition: `all ${theme.animations.fast} ${theme.animations.ease}`,
            outline: 'none',
            boxSizing: 'border-box'
          }}
          onFocus={(e) => {
            if (!error) {
              e.currentTarget.style.borderColor = theme.colors.primary.main;
              e.currentTarget.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
            }
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = error ? theme.colors.danger.main : '#e2e8f0';
            e.currentTarget.style.boxShadow = 'none';
          }}
        />
      </div>
      {error && (
        <p style={{
          margin: `${theme.spacing.xs} 0 0 0`,
          fontSize: theme.typography.fontSize.xs,
          color: theme.colors.danger.main
        }}>
          {error}
        </p>
      )}
    </div>
  );
};

export default {
  ModernCard,
  GlassCard,
  StatsCard,
  ActionButton,
  Badge,
  DataTable,
  Modal,
  InputField
};
