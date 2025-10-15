# CHAPIA - Design Guidelines

## Design Approach

**Selected Approach:** Reference-Based with anime/gaming aesthetics
**Primary References:** Crunchyroll's interface energy + ArtStation's showcase layouts + gaming HUDs (Genshin Impact, Honkai Star Rail)
**Core Principle:** Create an immersive, visually dynamic experience that celebrates anime power systems with theatrical presentation and vibrant energy

## Core Design Elements

### A. Color Palette

**Dark Mode Primary (default):**
- Background Base: 220 25% 8% (deep midnight blue-black)
- Surface: 220 20% 12% (elevated panels)
- Border Accent: 270 100% 70% (vibrant electric purple)
- Primary Brand: 280 85% 65% (mystic purple)
- Success/Valid: 145 65% 55% (energy green)
- Warning/Rota: 35 100% 60% (power orange)
- Error/Invalid: 0 85% 60% (danger red)

**Accent Colors:**
- Energy Glow: 280 100% 75% (bright mystic aura)
- Technique Highlight: 200 80% 65% (cyan-blue ability flash)

**Light Mode (optional toggle):**
- Background: 220 30% 98%
- Surface: 220 25% 95%
- Maintain same accent colors with adjusted saturation

### B. Typography

**Font Families:**
- Headers: 'Rajdhani' (Google Fonts) - bold, geometric, anime title energy
- Body: 'Inter' (Google Fonts) - clean readability
- Technical/Code: 'JetBrains Mono' (Google Fonts) - for ability stats

**Hierarchy:**
- Hero Title: text-6xl md:text-7xl font-bold tracking-tight
- Section Headers: text-3xl md:text-4xl font-bold
- Ability Names: text-2xl font-semibold uppercase tracking-wide
- Body Text: text-base md:text-lg
- Technical Stats: text-sm font-mono

### C. Layout System

**Spacing Primitives:** Tailwind units of 4, 6, 8, 12, 16, 24 (e.g., p-4, gap-8, my-12)

**Grid Structure:**
- Container: max-w-7xl mx-auto px-6
- Two-column split: 60/40 for creator (input) / preview (output)
- Full-width animation showcase: w-full with contained inner max-w-6xl

**Viewport Strategy:**
- Hero: 85vh with gradient overlay and animated particles
- Content sections: Natural height with py-16 md:py-24 spacing
- Animation viewer: Flexible height with min-h-[600px]

### D. Component Library

**Navigation:**
- Fixed top nav with backdrop blur (backdrop-blur-xl bg-[220_25%_8%]/80)
- Universe selector as prominent dropdown with glowing active state
- Logo with subtle animation pulse effect

**Creator Interface:**
- Large textarea with dark background (surface color) and purple border on focus
- Multi-step wizard: Universe Selection → Ability Input → Validation → Generation
- Real-time validation feedback with color-coded chips (green/orange/red)
- Power stats displayed as animated progress bars with glow effects

**Animation Showcase:**
- Center stage canvas with dark gradient background (radial from 220 25% 12% to 220 25% 8%)
- Floating ability card overlay with glassmorphic effect (backdrop-blur-md bg-white/5)
- VFX particle system using CSS animations and keyframes
- Play/pause controls with hover state glow

**Cards & Panels:**
- Glassmorphic cards: backdrop-blur-md bg-white/5 border border-white/10
- Technique cards with image backdrop, gradient overlay, and sharp typography
- Hover state: translate-y-[-4px] with shadow-2xl shadow-purple-500/20

**Forms:**
- Dark input fields: bg-[220_20%_12%] with border-[270_100%_70%] on focus
- Select dropdowns with custom styling and purple accent
- Buttons: Solid primary (bg-[280_85%_65%]), outline secondary with blur background when over images

**Data Display:**
- Ability stats as horizontal bars with animated fill on load
- Technique library as masonry grid (grid-cols-1 md:grid-cols-2 lg:grid-cols-3)
- Rule system displayed as expandable accordion panels

### E. Animations

**Sparingly Used:**
- Page transitions: Fade + slight scale (0.98 to 1)
- Ability generation: Radial pulse effect emanating from center
- Validation feedback: Shake animation for invalid, check mark bounce for valid
- Hover states: Subtle glow intensify on interactive elements
- Particle effects: Floating orbs on hero section only (CSS keyframes)

## Page Structure

**Hero Section (85vh):**
- Large background with animated gradient mesh or anime-style energy particles
- Center-aligned headline: "Create Your Ultimate Technique" with glowing effect
- Universe selector as interactive cards with hover animations
- Primary CTA: "Start Creating" button with purple glow

**Creator Dashboard:**
- Two-column layout (md:grid-cols-[1fr_1.5fr])
- Left: Input form with universe rules reference panel
- Right: Live preview canvas with animation player

**Technique Library:**
- Masonry grid showcasing previously created abilities
- Filter by universe, validation status, power level
- Each card shows technique name, mini animation preview, stats bar

**Footer:**
- Dark with purple accent divider
- Links to universe databases, ability guidelines, creator community
- Credits and social links

## Images

**Hero Background:**
- Abstract anime energy aesthetic - swirling purple and cyan particles, cosmic nebula effect
- Dimensions: Full viewport width, 85vh height
- Style: Dark with vibrant accent colors, sense of mystical power

**Universe Cards:**
- Logo/icon for each anime universe (Hunter x Hunter symbol, Jujutsu Kaisen crest, etc.)
- Dimensions: 80x80px icons
- Style: Glowing vector graphics with transparent backgrounds

**Technique Preview Backgrounds:**
- Dynamic gradient meshes that reflect ability type (fire = red-orange, ice = cyan-blue)
- Procedurally generated or abstract anime VFX style

## Key Visual Principles

1. **Theatrical Energy:** Every interaction should feel powerful - bold colors, confident animations, impactful typography
2. **Dark Foundation:** Deep backgrounds let vibrant accents pop like energy bursts
3. **Glassmorphic Depth:** Layered panels with blur and transparency create dimension
4. **Glow Effects:** Strategic use of box-shadow with purple/cyan for mystical tech feeling
5. **Information Hierarchy:** Clear visual distinction between input controls, validation feedback, and showcase areas