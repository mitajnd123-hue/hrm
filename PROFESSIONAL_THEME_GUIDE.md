# Professional Theme Documentation

## Overview
A comprehensive professional theme system has been implemented across the entire HRM project. The theme uses a modern, corporate color palette with consistent styling, smooth transitions, and professional UI components.

## Color Palette

### Primary Colors
- **Primary Main**: `#1e40af` (Deep Blue)
- **Primary Light**: `#3b82f6`
- **Primary Dark**: `#1e3a8a`
- **Primary Gradient**: `linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)`

### Secondary Colors
- **Secondary Main**: `#059669` (Professional Green)
- **Secondary Light**: `#10b981`
- **Secondary Dark**: `#047857`

### Accent Colors
- **Orange**: `#ea580c`
- **Purple**: `#7c3aed`
- **Cyan**: `#0891b2`

### Neutral Colors
- **50**: `#f8fafc` (Background)
- **100**: `#f1f5f9`
- **200**: `#e2e8f0` (Borders)
- **300**: `#cbd5e1`
- **500**: `#64748b` (Text Secondary)
- **700**: `#334155`
- **900**: `#0f172a` (Text Primary)

### Status Colors
- **Success**: `#059669`
- **Warning**: `#d97706`
- **Error**: `#dc2626`
- **Info**: `#0284c7`

## Typography

### Font Family
```css
font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
```

### Font Sizes
- **XS**: 12px
- **SM**: 13px
- **Base**: 14px
- **MD**: 15px
- **LG**: 16px
- **XL**: 18px
- **2XL**: 20px
- **3XL**: 24px
- **4XL**: 30px

### Font Weights
- **Normal**: 400
- **Medium**: 500
- **Semibold**: 600
- **Bold**: 700

## Components

### Cards
```css
.professional-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.08);
  transition: all 200ms ease-in-out;
}
```

**Hover Effect**: Slight lift with enhanced shadow

### Buttons

#### Primary Button
- Background: Blue gradient
- Color: White
- Shadow: `0 4px 12px rgba(30, 64, 175, 0.25)`
- Hover: Lifts up with enhanced shadow

#### Secondary Button
- Background: Light gray
- Border: 1px solid `#e2e8f0`
- Hover: Darker gray background

#### Success Button
- Background: Green gradient
- Color: White
- Shadow: `0 4px 12px rgba(5, 150, 105, 0.25)`

#### Danger Button
- Background: Red gradient
- Color: White
- Shadow: `0 4px 12px rgba(220, 38, 38, 0.25)`

### Inputs

```css
.professional-input {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 14px;
  background: #ffffff;
  transition: all 200ms ease-in-out;
}
```

**Focus State**: 
- Border color changes to primary blue
- Box shadow: `0 0 0 3px rgba(30, 64, 175, 0.1)`

### Modals

- **Overlay**: Semi-transparent dark background with blur effect
- **Content**: White background, rounded corners (16px)
- **Animation**: Fade in overlay, slide up content
- **Max Width**: 600px
- **Max Height**: 85vh with scroll

### Tables

- **Header**: Light gray gradient background
- **Rows**: Alternate hover state with light background
- **Borders**: Subtle gray borders
- **Rounded Corners**: 12px border radius

### Badges

Status indicators with color-coded backgrounds:
- **Success**: Green tint
- **Warning**: Yellow/Orange tint
- **Danger**: Red tint
- **Info**: Blue tint

## Design System

### Spacing Scale
- **XS**: 4px
- **SM**: 8px
- **MD**: 12px
- **LG**: 16px
- **XL**: 20px
- **2XL**: 24px
- **3XL**: 30px
- **4XL**: 40px

### Border Radius
- **SM**: 6px
- **MD**: 8px
- **LG**: 10px
- **XL**: 12px
- **2XL**: 16px
- **Full**: 50%

### Shadows (Professional & Subtle)
- **XS**: `0 1px 2px rgba(0, 0, 0, 0.04)`
- **SM**: `0 1px 3px rgba(0, 0, 0, 0.06), 0 1px 2px rgba(0, 0, 0, 0.03)`
- **MD**: `0 4px 6px rgba(0, 0, 0, 0.05), 0 2px 4px rgba(0, 0, 0, 0.03)`
- **LG**: `0 10px 15px rgba(0, 0, 0, 0.06), 0 4px 6px rgba(0, 0, 0, 0.04)`
- **Card**: `0 2px 8px rgba(15, 23, 42, 0.08)`
- **Hover**: `0 8px 16px rgba(15, 23, 42, 0.12)`

### Transitions
- **Fast**: 150ms ease-in-out
- **Base**: 200ms ease-in-out
- **Slow**: 300ms ease-in-out

## Files Modified

1. **src/styles/professionalTheme.js** - Theme configuration object
2. **src/styles/professional.css** - Professional component styles
3. **src/index.css** - Global CSS variables and base styles
4. **src/components/Sidebar.jsx** - Professional sidebar styling
5. **src/components/Navbar.jsx** - Professional navbar styling
6. **src/pages/Login.css** - Professional login page styling
7. **src/main.jsx** - Imported professional.css

## Usage

### Using Theme in Components

```jsx
// Import professional theme
import professionalTheme from '../styles/professionalTheme';

// Use in inline styles
<div style={{
  background: professionalTheme.colors.primary.main,
  borderRadius: professionalTheme.borderRadius.lg,
  padding: professionalTheme.spacing.xl
}}>
  Content
</div>
```

### Using CSS Classes

```jsx
// Apply professional classes
<div className="professional-card">
  <h3 className="section-title">Title</h3>
  <button className="btn-primary">Action</button>
</div>
```

### Using CSS Variables

```css
.custom-element {
  background: var(--color-primary);
  color: var(--color-neutral-50);
  border-radius: var(--border-radius-md);
}
```

## Key Features

### 1. Consistency
- Uniform spacing, colors, and typography across all components
- Consistent border radius and shadows
- Standardized hover and active states

### 2. Professional Look
- Corporate blue color scheme
- Subtle shadows and gradients
- Clean, modern interface

### 3. Smooth Animations
- 200ms transitions by default
- Smooth hover effects (lift on hover)
- Fade-in animations for modals

### 4. Accessibility
- High contrast text colors
- Clear focus states for inputs
- Disabled states for buttons and inputs

### 5. Responsive Design
- Mobile-friendly components
- Flexible layouts
- Scalable typography

## Best Practices

1. **Always use theme colors** instead of hardcoded hex values
2. **Use CSS classes** for common components
3. **Apply consistent spacing** using the spacing scale
4. **Add hover effects** to interactive elements
5. **Use smooth transitions** (200ms default)
6. **Keep shadows subtle** for professional appearance
7. **Test in different screen sizes** for responsiveness

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Opera (latest)

## Performance

- **Optimized animations**: GPU-accelerated transforms
- **CSS Variables**: Fast runtime updates
- **Minimal CSS**: Only necessary styles included
- **No external dependencies**: Pure CSS implementation

## Future Enhancements

- Dark mode support
- Custom color theme generator
- Additional component variants
- More status badge colors
- Loading state components
- Toast notification styles

## Support

For questions or issues with the theme system, please refer to the component documentation or check the theme configuration files.

---

**Theme Version**: 1.0.0  
**Last Updated**: January 2026  
**Maintained by**: HRM Development Team
