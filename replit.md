# CHAPIA - AI-Powered Anime Ability Creator

## Overview

CHAPIA is a web application that allows users to create and validate custom abilities for various anime and manga universes using AI. The system analyzes power system rules from different fictional universes (like Hunter x Hunter, Jujutsu Kaisen, Dragon Ball, etc.) and uses OpenAI to validate whether user-created abilities are balanced, overpowered, or invalid according to those universe rules. The application features an immersive, anime-inspired interface with visual effects and dynamic Canvas-based animations for created abilities.

## Recent Changes (October 15, 2025)

### Major Features Implemented

#### Universe Expansion
- Expanded from 3 to 8 complete universes with power system rules:
  - Hunter x Hunter (Nen)
  - Jujutsu Kaisen (Cursed Energy)
  - Dragon Ball (Ki)
  - **Marvel** (Superpowers & Mutations)
  - **DC** (Metahuman Powers & Technology)
  - **Naruto** (Chakra & Ninjutsu)
  - **One Piece** (Devil Fruits & Haki)
  - **Bleach** (Spiritual Pressure & Zanpakuto)

#### Advanced Animation System (Game VFX Quality)
- **2D Particle System Redesign**: Complete overhaul from basic shapes to game-quality effects
  - Multi-particle system (30-70 particles per effect)
  - Motion blur with 15-frame trails
  - Additive blending for glow effects
  - Dynamic physics per pattern (burst, wave, spiral, pulse)
  - Continuous particle emission and lifecycle management
- **3D Three.js Integration**:
  - Pattern-based geometries (Sphere, Icosahedron, Torus, Plane)
  - 50-particle orbital system with dynamic lighting
  - WebGL graceful fallback with user-friendly messaging
  - Toggle between 2D/3D views with proper cleanup
- **View Mode Toggle**: Seamless switching between Canvas 2D and WebGL 3D

#### Audio System
- **Web Audio API Integration**: Synthetic sound effects synchronized with animations
  - Pattern-specific audio (pulse→sine oscillation, burst→sawtooth, spiral→LFO modulation, wave→stereo panning)
  - Intensity-based frequency modulation
  - Mute/unmute controls affecting both 2D and 3D modes
  - Proper resource cleanup preventing timer leaks

### Critical Bug Fixes
- **Fixed Response Parsing**: Mutations correctly parse JSON using `await response.json()`
- **Fixed Field Mapping**: Backend properly maps `status` to `validationStatus`
- **Fixed Array Handling**: Defensive handling for `limitations` and `conditions` with default empty arrays
- **Fixed Canvas Lifecycle**: viewMode dependency in useEffect ensures proper re-initialization
- **Fixed Audio Cleanup**: Pattern effects now return cleanup callbacks to prevent timer leaks
- **Fixed WebGL Context**: Graceful error handling when WebGL unavailable

### Testing
- E2E test suite passing: Complete user journey from creation to viewing
- Visual verification: Particle effects confirmed with "high brightness, many distinct colors, substantial non-empty pixels"
- Audio system: Mute/unmute and mode switching tested without console errors
- All 8 universes validated with OpenAI integration

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- React 18 with TypeScript
- Vite as the build tool and development server
- Wouter for client-side routing
- TanStack Query (React Query) for server state management
- React Hook Form with Zod for form validation

**UI Framework:**
- Shadcn/ui component library with Radix UI primitives
- Tailwind CSS for styling with custom design system
- Custom anime/gaming aesthetic inspired by Crunchyroll and gaming HUDs
- Dark mode as default with optional light mode toggle

**Design System:**
- Color palette based on deep midnight blue-black backgrounds with vibrant purple, cyan, and neon accent colors
- Typography using Rajdhani (headers), Inter (body), and JetBrains Mono (technical stats)
- Custom elevation system with hover and active states
- Canvas-based visual effects for ability animations

**Component Structure:**
- Page components in `client/src/pages/` (home, not-found)
- Feature components in `client/src/components/` (ability-creator, ability-gallery, ability-viewer, universe-selector)
- Reusable UI components in `client/src/components/ui/` from Shadcn
- Custom hooks in `client/src/hooks/`

### Backend Architecture

**Technology Stack:**
- Node.js with Express.js
- TypeScript with ES modules
- Drizzle ORM for database interactions
- PostgreSQL (via Neon serverless) for data persistence

**API Design:**
- RESTful API endpoints under `/api/` prefix
- Route handlers in `server/routes.ts`
- Storage abstraction layer in `server/storage.ts` with in-memory implementation (MemStorage)
- Middleware for request logging and error handling

**Key Endpoints:**
- `GET /api/universes` - Fetch all available universes
- `GET /api/universes/:id` - Fetch specific universe details
- `GET /api/abilities` - Fetch all created abilities
- `GET /api/abilities/:id` - Fetch specific ability
- `POST /api/abilities/validate` - Validate ability against universe rules
- `POST /api/abilities` - Create new ability

**Database Schema:**
- `universes` table: Stores power system definitions with rules, categories, and examples
- `abilities` table: Stores user-created abilities with validation status, visual effects, and metadata

### AI Integration

**OpenAI Integration:**
- Uses OpenAI API for ability validation and generation
- Configured via environment variables (AI_INTEGRATIONS_OPENAI_API_KEY, AI_INTEGRATIONS_OPENAI_BASE_URL)
- AI analyzes user descriptions against universe rules to determine validity, power level, and generate structured ability data

**Validation Logic:**
- AI evaluates abilities as "valid", "broken" (overpowered), or "invalid"
- Generates ability names, categories, energy costs, limitations, conditions, and visual effects
- Provides reasoning for validation decisions based on universe power system rules

### Data Storage

**Current Implementation:**
- In-memory storage (MemStorage class) for development
- Pre-seeded with Hunter x Hunter universe data including Nen categories and examples

**Database Design (Drizzle ORM):**
- PostgreSQL schema defined in `shared/schema.ts`
- Uses Drizzle Kit for migrations
- Schema includes JSONB fields for flexible rule storage and visual effects
- UUID primary keys for abilities, string IDs for universes

**Future Persistence:**
- Ready for PostgreSQL integration via DATABASE_URL environment variable
- Migration support configured in `drizzle.config.ts`

### Development Environment

**Vite Configuration:**
- Custom middleware mode for Express integration
- Hot Module Replacement (HMR) enabled
- Replit-specific plugins for development banner and error overlay
- Path aliases for cleaner imports (@/, @shared/, @assets/)

**Build Process:**
- Client built with Vite to `dist/public`
- Server bundled with esbuild to `dist/index.js`
- TypeScript compilation checking without emit
- Production mode serves static files from Express

**Project Structure:**
- Monorepo-style structure with client/, server/, and shared/ directories
- Shared schema and types in `shared/` for type safety across frontend and backend
- Attached assets directory for static files

## External Dependencies

### Third-Party APIs
- **OpenAI API**: Core AI functionality for ability validation and generation, accessed via custom base URL configuration

### UI Libraries
- **Radix UI**: Headless UI components (accordion, dialog, dropdown, select, tabs, toast, tooltip, etc.)
- **Shadcn/ui**: Pre-built component library built on Radix UI
- **Lucide React**: Icon library for consistent iconography
- **cmdk**: Command palette component
- **Embla Carousel**: Carousel/slider functionality
- **Vaul**: Drawer component for mobile interfaces

### Database & ORM
- **Drizzle ORM**: Type-safe SQL query builder and ORM
- **@neondatabase/serverless**: Serverless PostgreSQL driver for Neon database
- **Drizzle Zod**: Integration between Drizzle and Zod for schema validation
- **connect-pg-simple**: PostgreSQL session store (currently unused but available)

### Form & Validation
- **React Hook Form**: Form state management
- **Zod**: Schema validation
- **@hookform/resolvers**: Resolver for React Hook Form with Zod

### Utilities
- **clsx & tailwind-merge**: Conditional className merging
- **class-variance-authority**: Component variant management
- **date-fns**: Date manipulation and formatting
- **nanoid**: Unique ID generation

### Development Tools
- **Replit Plugins**: Development banner, runtime error modal, cartographer for Replit environment
- **TypeScript**: Type safety across the application
- **PostCSS & Autoprefixer**: CSS processing for Tailwind