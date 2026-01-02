# Studio Glow Nails - Appointment Booking System

## Overview

This is a complete web-based appointment booking system for a nail design studio (Studio Glow Nails). The application provides a public-facing website for clients to view services and book appointments, a client dashboard for managing bookings and leaving feedback, and an admin panel for managing services, appointments, and customer feedback. The system handles the entire booking flow internally including PIX payment integration for deposits.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight alternative to React Router)
- **State Management**: TanStack React Query for server state, with custom hooks for data fetching
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom theme configuration supporting pink/gold beauty salon aesthetic
- **Forms**: React Hook Form with Zod schema validation
- **Carousel**: Embla Carousel for feedback display

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **API Design**: RESTful endpoints defined in shared route definitions with Zod validation
- **Session Management**: Express-session with MemoryStore (development) or connect-pg-simple (production)
- **Build System**: Vite for frontend, esbuild for server bundling

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Location**: `shared/schema.ts` - defines tables for services, users, appointments, feedbacks, and gallery images
- **Migrations**: Drizzle Kit with `db:push` command for schema synchronization

### Authentication
- **Client Auth**: Simple name + phone number registration (no password)
- **Admin Auth**: Email + password with hardcoded credentials (kauannysousa.gt@gmail.com)
- **Session Storage**: Server-side sessions with cookie-based identification

### Key Design Patterns
- **Shared Types**: Schema and route definitions in `/shared` directory used by both client and server
- **API Contract**: Zod schemas define request/response shapes with type inference
- **Component Architecture**: Atomic design with reusable UI components in `/client/src/components/ui`
- **Custom Hooks**: Data fetching abstracted into hooks (`use-services`, `use-appointments`, `use-feedbacks`, `use-auth`)

### Project Structure
```
/client          - React frontend application
  /src/components - UI components and layout
  /src/pages     - Page components (Home, Login, Dashboard, Admin, Gallery)
  /src/hooks     - Custom React hooks for data fetching
  /src/lib       - Utilities and query client config
/server          - Express backend
  index.ts       - Server entry point
  routes.ts      - API route handlers
  storage.ts     - Database access layer
  db.ts          - Database connection
/shared          - Shared types and schemas
  schema.ts      - Drizzle table definitions
  routes.ts      - API route contracts
```

## External Dependencies

### Database
- **PostgreSQL**: Primary database accessed via `DATABASE_URL` environment variable
- **Drizzle ORM**: Type-safe database queries and schema management

### Third-Party Integrations
- **WhatsApp**: Confirmation messages via WhatsApp API link (+5588921662155)
- **Instagram**: Social link to studio profile (@studioglownaiils)
- **PIX Payment**: Brazilian instant payment system with fixed key for deposits (50% of service value)

### Key NPM Packages
- `@tanstack/react-query` - Server state management
- `drizzle-orm` / `drizzle-zod` - Database ORM with Zod integration
- `express-session` / `memorystore` - Session handling
- `react-hook-form` / `@hookform/resolvers` - Form management
- `embla-carousel-react` - Carousel component
- `date-fns` - Date formatting (Brazilian Portuguese locale)
- `wouter` - Client-side routing
- `lucide-react` - Icon library