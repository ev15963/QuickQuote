---
name: Consultant Professional
colors:
  surface: '#f9f9ff'
  surface-dim: '#cfdaf2'
  surface-bright: '#f9f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f0f3ff'
  surface-container: '#e7eeff'
  surface-container-high: '#dee8ff'
  surface-container-highest: '#d8e3fb'
  on-surface: '#111c2d'
  on-surface-variant: '#434655'
  inverse-surface: '#263143'
  inverse-on-surface: '#ecf1ff'
  outline: '#737686'
  outline-variant: '#c3c6d7'
  surface-tint: '#0053db'
  primary: '#004ac6'
  on-primary: '#ffffff'
  primary-container: '#2563eb'
  on-primary-container: '#eeefff'
  inverse-primary: '#b4c5ff'
  secondary: '#505f76'
  on-secondary: '#ffffff'
  secondary-container: '#d0e1fb'
  on-secondary-container: '#54647a'
  tertiary: '#0051b1'
  on-tertiary: '#ffffff'
  tertiary-container: '#0f69dc'
  on-tertiary-container: '#edf0ff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dbe1ff'
  primary-fixed-dim: '#b4c5ff'
  on-primary-fixed: '#00174b'
  on-primary-fixed-variant: '#003ea8'
  secondary-fixed: '#d3e4fe'
  secondary-fixed-dim: '#b7c8e1'
  on-secondary-fixed: '#0b1c30'
  on-secondary-fixed-variant: '#38485d'
  tertiary-fixed: '#d8e2ff'
  tertiary-fixed-dim: '#adc6ff'
  on-tertiary-fixed: '#001a42'
  on-tertiary-fixed-variant: '#004395'
  background: '#f9f9ff'
  on-background: '#111c2d'
  surface-variant: '#d8e3fb'
typography:
  display-lg:
    fontFamily: manrope
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: manrope
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: manrope
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: hankenGrotesk
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: hankenGrotesk
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: hankenGrotesk
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: hankenGrotesk
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.01em
  numeric-display:
    fontFamily: hankenGrotesk
    fontSize: 24px
    fontWeight: '500'
    lineHeight: 32px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  xs: 4px
  sm: 12px
  md: 24px
  lg: 40px
  xl: 64px
  container-max: 1280px
  gutter: 24px
---

## Brand & Style
The design system focuses on creating a **Premium B2B SaaS** environment characterized by precision, clarity, and trust. The target audience includes professional consultants and financial analysts who require a tool that feels authoritative yet effortless to use.

The aesthetic follows a **Modern Corporate** approach with a strong lean toward **Minimalism**. By prioritizing balanced geometric letterforms and softer corner radii, the UI evokes a high-end consulting experience. The emotional response should be one of "effortless accuracy"—where the interface recedes to let the data and calculations take center stage.

## Colors
This design system utilizes a high-clarity light mode palette. 

- **Primary Blue (#2563EB):** Used for primary actions, active states, and key data highlights. It signals reliability and professional intent.
- **Backgrounds:** Pure White is used for primary content cards and work surfaces, while Light Gray (#F9FAFB) is reserved for the application backdrop to provide subtle contrast.
- **Typography:** Slate Gray (#1E293B) provides optimal legibility against white backgrounds, avoiding the harshness of pure black while maintaining high accessibility ratios.
- **Accents:** Subtle borders in #E2E8F0 define the grid without creating visual noise.

## Typography
The typography strategy pairs **Manrope** for headlines with **Hanken Grotesk** for body and functional text. 

- **Headlines:** Manrope's geometric yet friendly structure provides a sophisticated, modern feel for titles and section headers.
- **Body & Data:** Hanken Grotesk is selected for its exceptional legibility in data-heavy environments. 
- **Numerical Clarity:** For the estimate calculator, all numeric displays should utilize tabular figures (`tnum`) to ensure numbers align perfectly in columns, facilitating easy comparison and calculation review.

## Layout & Spacing
The layout relies on a **Fixed Grid** system for the primary calculator interface to maintain a structured, logical flow. 

- **Grid Model:** A 12-column grid with a 24px gutter. On desktop, the main content area is capped at 1280px to prevent excessive line lengths and keep input fields within a comfortable focal range.
- **Spacing Rhythm:** A strict 8px base unit ensures vertical rhythm. Generous whitespace (40px+) is used between major sections to reduce cognitive load during complex calculations.
- **Responsive Behavior:** On tablet, the grid shifts to 8 columns with 16px margins. On mobile, it collapses to a single column with 16px horizontal safe areas, prioritizing the vertical stack of inputs.

## Elevation & Depth
Elevation in the design system is achieved through **Tonal Layers** and **Ambient Shadows** rather than heavy borders.

- **Surface 0:** Application background (#F9FAFB).
- **Surface 1:** Primary cards and containers (#FFFFFF).
- **Shadows:** Use extremely soft, diffused shadows to indicate depth. The standard "Elevated" state uses a 12px blur with 4% opacity of the #1E293B neutral color, ensuring the shadow feels like a natural lighting effect rather than a digital ornament.
- **Interactions:** Subtle inner shadows or 1px strokes in #E2E8F0 are used for input fields to provide a tactile "inset" feel without breaking the minimalist aesthetic.

## Shapes
The shape language is defined by **Rounded (Level 2)** containers. This specific setting balances professional discipline with a modern, approachable softness.

- **Base Radius:** 0.5rem (8px) for buttons, input fields, and small UI components.
- **Large Radius:** 1rem (16px) for main content cards and calculation summaries.
- **Extra Large Radius:** 1.5rem (24px) for modals or prominent "hero" callouts.
This consistent curvature softens the "data-heavy" nature of a calculator, making the tool feel more like a premium consumer product than a legacy enterprise form.

## Components
- **Input Fields:** Clean, white surfaces with a 1px border (#E2E8F0). On focus, the border transitions to the Primary Blue (#2563EB) with a 2px soft outer glow.
- **Buttons:** Primary buttons use the seed color with white text. Secondary buttons are ghost-style with a Slate Gray text and a subtle border.
- **Toggle Switches:** Small, pill-shaped tracks in a light neutral, with a white circular thumb that slides to the Primary Blue when active.
- **Tables:** Minimalist rows with no vertical dividers. Use subtle 1px horizontal separators. The header row should use `label-md` typography with a subtle background tint.
- **Cards:** Used to group calculation steps. Cards feature the "Rounded" radius and a soft ambient shadow to lift them slightly from the #F9FAFB background.
- **Summary Panels:** A specialized component for the "Total Estimate" with a light blue (#EFF6FF) background and bold numeric typography to highlight the final output.