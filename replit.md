# ClubBeat - DJ Song Request System

## Overview

ClubBeat is a modern web-based DJ song request system that enables real-time interaction between club-goers and DJs. The application allows users to scan QR codes or visit the web interface to submit song requests, vote on existing requests, and view live queue updates. DJs have access to a dedicated dashboard for managing requests with full control over queue status and song playback tracking.

The system is designed for club environments where patrons want to influence the music selection through an intuitive, mobile-first interface while providing DJs with powerful queue management tools.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript for type safety and modern development
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent, modern UI design
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management and caching
- **Form Handling**: React Hook Form with Zod validation for robust form management
- **Real-time Updates**: WebSocket integration for live queue updates without page refreshes

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript for full-stack type safety
- **API Design**: RESTful endpoints with WebSocket support for real-time features
- **Session Management**: PostgreSQL session storage for user tracking
- **File Structure**: Monorepo structure with shared schemas between client and server

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Cloud Provider**: Neon serverless PostgreSQL for scalable database hosting
- **Schema Management**: Drizzle migrations for database version control
- **Connection Pooling**: Neon serverless connection pooling for optimal performance

### Authentication & Session Management
- **IP-based Voting**: Users identified by IP address to prevent duplicate voting
- **Session Storage**: PostgreSQL-backed sessions using connect-pg-simple
- **DJ Authentication**: Basic user authentication system for DJ dashboard access

### Real-time Communication
- **WebSocket Server**: Dedicated WebSocket server for real-time updates
- **Event Broadcasting**: Live updates for song requests, votes, and queue changes
- **Client Synchronization**: Automatic query invalidation on WebSocket events

### External Integrations
- **YouTube Integration**: YouTube Data API v3 for song search and metadata retrieval
- **QR Code Generation**: Third-party QR code service for dynamic code generation
- **Music Discovery**: Automatic song lookup with thumbnails, duration, and direct YouTube links

### Development Environment
- **Build Tool**: Vite for fast development and optimized production builds
- **Development Server**: Hot module replacement with Vite middleware integration
- **Type Checking**: Comprehensive TypeScript configuration across the full stack
- **Code Quality**: ESLint and Prettier integration (implied by modern stack)

### Deployment Architecture
- **Production Build**: Separate client and server builds with static asset optimization
- **Asset Serving**: Express static file serving for production builds
- **Environment Configuration**: Environment-based configuration for development and production
- **Replit Integration**: Native Replit development environment support with specialized plugins