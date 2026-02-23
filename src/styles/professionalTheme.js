// Professional Theme Configuration
export const professionalTheme = {
  // Color Palette - Corporate & Professional
  colors: {
    primary: {
      main: '#1e40af',      // Deep Blue
      light: '#3b82f6',
      dark: '#1e3a8a',
      gradient: 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)'
    },
    secondary: {
      main: '#059669',      // Professional Green
      light: '#10b981',
      dark: '#047857',
      gradient: 'linear-gradient(135deg, #059669 0%, #047857 100%)'
    },
    accent: {
      orange: '#ea580c',
      purple: '#7c3aed',
      cyan: '#0891b2'
    },
    neutral: {
      50: '#f8fafc',
      100: '#f1f5f9',
      200: '#e2e8f0',
      300: '#cbd5e1',
      400: '#94a3b8',
      500: '#64748b',
      600: '#475569',
      700: '#334155',
      800: '#1e293b',
      900: '#0f172a'
    },
    status: {
      success: '#059669',
      warning: '#d97706',
      error: '#dc2626',
      info: '#0284c7'
    },
    background: {
      primary: '#ffffff',
      secondary: '#f8fafc',
      tertiary: '#f1f5f9',
      dark: '#0f172a'
    }
  },

  // Typography
  typography: {
    fontFamily: {
      primary: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      heading: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    },
    fontSize: {
      xs: '12px',
      sm: '13px',
      base: '14px',
      md: '15px',
      lg: '16px',
      xl: '18px',
      '2xl': '20px',
      '3xl': '24px',
      '4xl': '30px',
      '5xl': '36px'
    },
    fontWeight: {
      normal: '400',
      medium: '500',
      semibold: '600',
      bold: '700'
    }
  },

  // Spacing
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '20px',
    '2xl': '24px',
    '3xl': '30px',
    '4xl': '40px'
  },

  // Border Radius
  borderRadius: {
    sm: '6px',
    md: '8px',
    lg: '10px',
    xl: '12px',
    '2xl': '16px',
    full: '9999px'
  },

  // Shadows - Professional & Subtle
  shadows: {
    xs: '0 1px 2px rgba(0, 0, 0, 0.04)',
    sm: '0 1px 3px rgba(0, 0, 0, 0.06), 0 1px 2px rgba(0, 0, 0, 0.03)',
    md: '0 4px 6px rgba(0, 0, 0, 0.05), 0 2px 4px rgba(0, 0, 0, 0.03)',
    lg: '0 10px 15px rgba(0, 0, 0, 0.06), 0 4px 6px rgba(0, 0, 0, 0.04)',
    xl: '0 20px 25px rgba(0, 0, 0, 0.08), 0 10px 10px rgba(0, 0, 0, 0.04)',
    card: '0 2px 8px rgba(15, 23, 42, 0.08)',
    hover: '0 8px 16px rgba(15, 23, 42, 0.12)'
  },

  // Transitions
  transitions: {
    fast: '150ms ease-in-out',
    base: '200ms ease-in-out',
    slow: '300ms ease-in-out'
  },

  // Component Specific Styles
  components: {
    card: {
      background: '#ffffff',
      border: '1px solid #e2e8f0',
      borderRadius: '12px',
      padding: '24px',
      boxShadow: '0 2px 8px rgba(15, 23, 42, 0.08)'
    },
    button: {
      primary: {
        background: 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)',
        color: '#ffffff',
        padding: '12px 24px',
        borderRadius: '8px',
        fontWeight: '600',
        fontSize: '14px',
        border: 'none',
        boxShadow: '0 4px 12px rgba(30, 64, 175, 0.25)',
        transition: 'all 200ms ease-in-out'
      },
      secondary: {
        background: '#f1f5f9',
        color: '#334155',
        padding: '12px 24px',
        borderRadius: '8px',
        fontWeight: '600',
        fontSize: '14px',
        border: '1px solid #e2e8f0',
        transition: 'all 200ms ease-in-out'
      },
      success: {
        background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
        color: '#ffffff',
        padding: '12px 24px',
        borderRadius: '8px',
        fontWeight: '600',
        fontSize: '14px',
        border: 'none',
        boxShadow: '0 4px 12px rgba(5, 150, 105, 0.25)',
        transition: 'all 200ms ease-in-out'
      }
    },
    input: {
      background: '#ffffff',
      border: '1px solid #e2e8f0',
      borderRadius: '8px',
      padding: '10px 14px',
      fontSize: '14px',
      color: '#1e293b',
      transition: 'all 200ms ease-in-out',
      outline: 'none'
    },
    modal: {
      overlay: {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(15, 23, 42, 0.6)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000
      },
      content: {
        background: '#ffffff',
        borderRadius: '16px',
        maxWidth: '600px',
        width: '90%',
        maxHeight: '85vh',
        overflow: 'auto',
        padding: '32px',
        boxShadow: '0 20px 25px rgba(0, 0, 0, 0.15)',
        animation: 'slideIn 200ms ease-out'
      }
    }
  }
};

// Helper function to get theme values
export const getTheme = (path) => {
  const keys = path.split('.');
  let value = professionalTheme;
  for (const key of keys) {
    value = value[key];
  }
  return value;
};

export default professionalTheme;
