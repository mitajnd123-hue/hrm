// 🎨 Unique Modern HRM Theme System
// Purple-Blue Glassmorphism Design

export const theme = {
  // Primary Colors
  colors: {
    primary: {
      main: '#667eea',
      light: '#7c8ff5',
      dark: '#5568d3',
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    },
    secondary: {
      main: '#f093fb',
      light: '#f5a7ff',
      dark: '#d67ee3',
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
    },
    success: {
      main: '#10b981',
      light: '#34d399',
      dark: '#059669',
      gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
    },
    warning: {
      main: '#f59e0b',
      light: '#fbbf24',
      dark: '#d97706',
      gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'
    },
    danger: {
      main: '#ef4444',
      light: '#f87171',
      dark: '#dc2626',
      gradient: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'
    },
    info: {
      main: '#3b82f6',
      light: '#60a5fa',
      dark: '#2563eb',
      gradient: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)'
    },
    // Neutral Colors
    background: {
      main: '#f8fafc',
      paper: '#ffffff',
      dark: '#0f172a'
    },
    text: {
      primary: '#0f172a',
      secondary: '#64748b',
      disabled: '#94a3b8',
      white: '#ffffff'
    }
  },

  // Gradients Library
  gradients: {
    purple: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    blue: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
    green: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    orange: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
    red: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
    pink: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    sunset: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    ocean: 'linear-gradient(135deg, #2e3192 0%, #1bffff 100%)',
    royal: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
    emerald: 'linear-gradient(135deg, #34d399 0%, #059669 100%)'
  },

  // Shadow System
  shadows: {
    sm: '0 1px 2px rgba(0, 0, 0, 0.05)',
    md: '0 4px 6px rgba(0, 0, 0, 0.07)',
    lg: '0 10px 15px rgba(0, 0, 0, 0.1)',
    xl: '0 20px 25px rgba(0, 0, 0, 0.15)',
    '2xl': '0 25px 50px rgba(0, 0, 0, 0.25)',
    // Colored Shadows
    primary: '0 8px 24px rgba(102, 126, 234, 0.25)',
    success: '0 8px 24px rgba(16, 185, 129, 0.25)',
    warning: '0 8px 24px rgba(245, 158, 11, 0.25)',
    danger: '0 8px 24px rgba(239, 68, 68, 0.25)',
    // Glass effect
    glass: '0 8px 32px rgba(31, 38, 135, 0.15)',
    inner: 'inset 0 2px 4px rgba(0, 0, 0, 0.06)'
  },

  // Border Radius
  radius: {
    sm: '6px',
    md: '10px',
    lg: '16px',
    xl: '20px',
    '2xl': '24px',
    full: '9999px'
  },

  // Spacing System
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '24px',
    '2xl': '32px',
    '3xl': '48px',
    '4xl': '64px'
  },

  // Typography
  typography: {
    fontFamily: {
      primary: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      mono: 'Menlo, Monaco, "Courier New", monospace'
    },
    fontSize: {
      xs: '11px',
      sm: '13px',
      base: '15px',
      lg: '18px',
      xl: '20px',
      '2xl': '24px',
      '3xl': '32px',
      '4xl': '40px'
    },
    fontWeight: {
      light: 300,
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
      extrabold: 800
    },
    lineHeight: {
      tight: 1.2,
      normal: 1.5,
      relaxed: 1.75
    }
  },

  // Glassmorphism Effect
  glass: {
    light: {
      background: 'rgba(255, 255, 255, 0.15)',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(255, 255, 255, 0.25)',
      boxShadow: '0 8px 32px rgba(31, 38, 135, 0.15)'
    },
    medium: {
      background: 'rgba(255, 255, 255, 0.25)',
      backdropFilter: 'blur(15px)',
      border: '1px solid rgba(255, 255, 255, 0.3)',
      boxShadow: '0 8px 32px rgba(31, 38, 135, 0.2)'
    },
    dark: {
      background: 'rgba(15, 23, 42, 0.7)',
      backdropFilter: 'blur(20px)',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)'
    }
  },

  // Animations
  animations: {
    fast: '150ms',
    normal: '250ms',
    slow: '400ms',
    ease: 'cubic-bezier(0.4, 0, 0.2, 1)',
    easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
    easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
    easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)'
  },

  // Breakpoints
  breakpoints: {
    xs: '320px',
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px'
  }
};

// 🎨 Pre-built Component Styles
export const componentStyles = {
  // Modern Card
  card: {
    base: {
      background: theme.colors.background.paper,
      borderRadius: theme.radius.xl,
      boxShadow: theme.shadows.md,
      padding: theme.spacing['2xl'],
      transition: `all ${theme.animations.normal} ${theme.animations.ease}`,
      border: '1px solid #e2e8f0'
    },
    hover: {
      transform: 'translateY(-4px)',
      boxShadow: theme.shadows.xl
    }
  },

  // Glass Card
  glassCard: {
    background: theme.glass.medium.background,
    backdropFilter: theme.glass.medium.backdropFilter,
    border: theme.glass.medium.border,
    borderRadius: theme.radius.xl,
    boxShadow: theme.glass.medium.boxShadow,
    padding: theme.spacing['2xl']
  },

  // Button
  button: {
    primary: {
      background: theme.colors.primary.gradient,
      color: theme.colors.text.white,
      padding: `${theme.spacing.md} ${theme.spacing.xl}`,
      borderRadius: theme.radius.md,
      border: 'none',
      fontSize: theme.typography.fontSize.base,
      fontWeight: theme.typography.fontWeight.semibold,
      cursor: 'pointer',
      transition: `all ${theme.animations.normal} ${theme.animations.ease}`,
      boxShadow: theme.shadows.primary
    },
    secondary: {
      background: theme.colors.background.paper,
      color: theme.colors.text.primary,
      padding: `${theme.spacing.md} ${theme.spacing.xl}`,
      borderRadius: theme.radius.md,
      border: '1px solid #e2e8f0',
      fontSize: theme.typography.fontSize.base,
      fontWeight: theme.typography.fontWeight.semibold,
      cursor: 'pointer',
      transition: `all ${theme.animations.normal} ${theme.animations.ease}`,
      boxShadow: theme.shadows.sm
    }
  },

  // Input
  input: {
    base: {
      width: '100%',
      padding: `${theme.spacing.md} ${theme.spacing.lg}`,
      borderRadius: theme.radius.md,
      border: '1px solid #e2e8f0',
      fontSize: theme.typography.fontSize.base,
      color: theme.colors.text.primary,
      background: theme.colors.background.paper,
      transition: `all ${theme.animations.fast} ${theme.animations.ease}`,
      outline: 'none'
    },
    focus: {
      borderColor: theme.colors.primary.main,
      boxShadow: `0 0 0 3px rgba(102, 126, 234, 0.1)`
    }
  },

  // Badge
  badge: {
    success: {
      padding: `${theme.spacing.sm} ${theme.spacing.md}`,
      borderRadius: theme.radius.full,
      background: theme.colors.success.gradient,
      color: theme.colors.text.white,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.bold,
      boxShadow: theme.shadows.success
    },
    warning: {
      padding: `${theme.spacing.sm} ${theme.spacing.md}`,
      borderRadius: theme.radius.full,
      background: theme.colors.warning.gradient,
      color: theme.colors.text.white,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.bold,
      boxShadow: theme.shadows.warning
    },
    danger: {
      padding: `${theme.spacing.sm} ${theme.spacing.md}`,
      borderRadius: theme.radius.full,
      background: theme.colors.danger.gradient,
      color: theme.colors.text.white,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.bold,
      boxShadow: theme.shadows.danger
    }
  },

  // Table
  table: {
    container: {
      background: theme.colors.background.paper,
      borderRadius: theme.radius.xl,
      boxShadow: theme.shadows.md,
      overflow: 'hidden',
      border: '1px solid #e2e8f0'
    },
    header: {
      background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
      padding: theme.spacing.lg,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.bold,
      color: theme.colors.text.secondary,
      textTransform: 'uppercase',
      letterSpacing: '0.5px'
    },
    row: {
      padding: theme.spacing.lg,
      borderBottom: '1px solid #f1f5f9',
      transition: `all ${theme.animations.fast} ${theme.animations.ease}`
    },
    rowHover: {
      background: '#fafbfc'
    }
  }
};

// 🎨 Role-based Colors
export const roleColors = {
  Admin: {
    main: '#8b5cf6',
    gradient: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
    shadow: '0 8px 24px rgba(139, 92, 246, 0.25)',
    icon: '👑'
  },
  'HR Admin': {
    main: '#8b5cf6',
    gradient: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
    shadow: '0 8px 24px rgba(139, 92, 246, 0.25)',
    icon: '👑'
  },
  Manager: {
    main: '#10b981',
    gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    shadow: '0 8px 24px rgba(16, 185, 129, 0.25)',
    icon: '🧾'
  },
  HR: {
    main: '#10b981',
    gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    shadow: '0 8px 24px rgba(16, 185, 129, 0.25)',
    icon: '🧾'
  },
  Employee: {
    main: '#3b82f6',
    gradient: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
    shadow: '0 8px 24px rgba(59, 130, 246, 0.25)',
    icon: '👨‍💼'
  }
};

export default theme;
