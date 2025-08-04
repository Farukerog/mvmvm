# Overview

This repository contains a full-stack real estate application built for MVM Gayrimenkul (a Turkish real estate company). The application is a modern web platform that showcases property listings, company information, and includes an admin panel for content management. It features a React frontend with TypeScript, an Express.js backend, PostgreSQL database with Drizzle ORM, and implements Replit authentication.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript
- **UI Library**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom MVM brand colors (yellow/black theme)
- **State Management**: TanStack Query (React Query) for server state
- **Routing**: Wouter for client-side routing
- **Form Handling**: React Hook Form with Zod validation

## Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Replit Auth with OpenID Connect
- **File Upload**: Multer for image handling
- **Session Management**: Express sessions with PostgreSQL store

## Build System
- **Bundler**: Vite for frontend development and building
- **Module System**: ES Modules throughout
- **Development**: Hot module replacement with Vite dev server
- **Production**: ESBuild for server bundling

# Key Components

## Database Schema
- **Users Table**: Stores user authentication data (required for Replit Auth)
- **Properties Table**: Real estate listings with details like price, location, area, type, and images
- **Consultants Table**: Team member profiles with contact information and bios
- **Sessions Table**: Session storage for authentication (required for Replit Auth)

## Authentication Flow
- Uses Replit's OpenID Connect provider
- Session-based authentication with PostgreSQL session store
- Admin role system for content management access
- Automatic user creation/updates on login

## File Management
- Image uploads handled through Multer
- File size limit of 5MB
- Supports JPEG, PNG, and WebP formats
- Images stored in uploads directory

## Admin Features
- Hidden admin panel accessible via Ctrl+Shift+A for admin users
- CRUD operations for properties and consultants
- Form validation with real-time feedback
- Image upload capability for listings and profiles

# Data Flow

1. **Public Access**: Landing page displays company information and property listings
2. **Authentication**: Users can log in via Replit Auth
3. **Content Management**: Admin users can access management panel to create/edit content
4. **Data Persistence**: All changes are stored in PostgreSQL database
5. **Real-time Updates**: React Query manages cache invalidation for immediate UI updates

# External Dependencies

## Core Technologies
- **@neondatabase/serverless**: PostgreSQL connection pooling
- **drizzle-orm**: Type-safe database operations
- **@tanstack/react-query**: Server state management
- **@radix-ui/***: Accessible UI components
- **wouter**: Lightweight routing

## Development Tools
- **tsx**: TypeScript execution for development
- **vite**: Development server and build tool
- **@replit/vite-plugin-***: Replit-specific development plugins

## Authentication
- **openid-client**: OpenID Connect client implementation
- **passport**: Authentication middleware
- **connect-pg-simple**: PostgreSQL session store

# Deployment Strategy

## Development Environment
- Uses Vite dev server with HMR
- Replit-specific plugins for development experience
- Environment variables for database connection

## Production Build
- Frontend built with Vite to `dist/public`
- Backend bundled with ESBuild to `dist/index.js`
- Static file serving in production mode

## Database Management
- Drizzle migrations stored in `migrations/` directory
- Schema defined in `shared/schema.ts`
- Push-based deployment with `db:push` command

## Environment Configuration
- `DATABASE_URL`: PostgreSQL connection string
- `SESSION_SECRET`: Session encryption key
- `REPL_ID`: Replit environment identifier
- `ISSUER_URL`: OpenID Connect provider URL

The application follows a monorepo structure with shared types between client and server, ensuring type safety across the full stack. The authentication system is tightly integrated with Replit's platform, making it ideal for deployment in the Replit environment.

## Recent Changes (January 2025)

### AI Analysis System with Real Data Integration
- **Date**: January 2025
- **Real Sahibinden.com Data Integration**: OpenAI API integration for authentic property market analysis
- **Official Neighborhood Data**: Updated with complete, government-verified neighborhood lists
  - Meram: 69 official neighborhoods from Meram Kaymakamlığı
  - Selçuklu: 72 official neighborhoods from TÜİK data
  - Karatay: 63 official neighborhoods from Karatay Belediyesi
- **AI Analysis Features**: 
  - Real-time property valuation using current market data
  - Comparable property analysis from Sahibinden.com
  - Market trend analysis with confidence scores
  - Data source transparency and authentication
- **Navigation Enhancement**: Added "ANALİZ" menu option to header for easy access
- **Free Valuation Service**: No premium tiers, completely free AI-powered analysis

### Admin-Based Neighborhood Pricing System
- **Date**: August 4, 2025
- **Core Logic**: AI valuation now uses admin-entered price per sqm multiplied by property area
- **Smart Matching**: Handles neighborhood name variations (e.g., "Yenişehir Mahallesi" → "Yenişehir")
- **Building Age Compatibility**: Automatic matching between age formats ("0" ↔ "0-5" ↔ "Sıfır")
- **Priority System**: Admin pricing takes precedence over Sahibinden.com data
- **Calculation Formula**: Property Value = Admin Price/m² × Property Area ± 15% tolerance
- **Fixed Navigation**: Navbar reordered to Ana Sayfa → Kurumsal → İlanlar (prominent) → Analiz → Hizmetlerimiz → Medya → Ekibimiz → İletişim
- **Password Removal**: Neighborhood pricing management tab no longer requires additional password verification - direct access like properties tab

### Sahibinden.com Filtering Standardization
- **Date**: January 2025
- **Complete Platform Standardization**: Aligned all filtering systems with Sahibinden.com terminology and structure
- **Property Types**: Updated to exact Sahibinden categories (Daire, Müstakil Ev, Villa, Dublex, Rezidans, Apart, Çiftlik Evi, Köşk, Yazlık)
- **Room Configurations**: Standardized to Sahibinden format (1+0 to 7+ rooms with proper naming)
- **Heating Systems**: Comprehensive heating options matching Sahibinden (Merkezi, Kombi, Soba, Klima, Jeotermal, etc.)
- **Building Age Categories**: Exact Sahibinden age ranges (0-Sıfır Bina, 1-5 yıl, 6-10 yıl, etc.)
- **Floor Options**: Complete floor selection from Bodrum to Çatı Katı
- **Data Compatibility**: Ensures seamless integration with Sahibinden.com data structure for AI analysis
- **Components Updated**: AI Analysis page, Properties page filtering, PropertyForm (admin panel)

### SEO Optimization Implementation
- **Date**: January 2025
- **Added comprehensive SEO support** for better Google search visibility
- **SEOHead Component**: Dynamic meta tag management with OpenGraph and Twitter cards
- **Structured Data**: JSON-LD implementation for real estate listings using schema.org
- **Turkish Language Support**: Set lang="tr" and proper meta tags for Turkish searches
- **Target Keywords**: Optimized for "Konya satılık ev", "Meram 3+1 daire", "Konya emlak ofisi"
- **Proper Heading Hierarchy**: H1 for page titles, H2 for sections, H3 for property titles
- **Property Detail SEO**: Dynamic titles, descriptions, and structured data per property
- **Landing & Properties Page SEO**: Organization schema and comprehensive meta tags
- **Canonical URLs**: Proper URL canonicalization for SEO
- **Mobile-First SEO**: All SEO elements responsive and mobile-optimized