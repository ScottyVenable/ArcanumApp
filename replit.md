# DM Toolkit 5e - Replit Development Guide

## Overview

This is a comprehensive D&D 5e Dungeon Master toolkit built as a full-stack web application. The system provides tools for managing campaigns, tracking initiative, managing bestiary, locations, NPCs, shops, spells, and notes. It features a React frontend with shadcn/ui components and an Express backend with PostgreSQL database integration using Drizzle ORM.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite with custom configuration for development and production
- **Routing**: Wouter for client-side routing
- **UI Framework**: shadcn/ui components with Radix UI primitives
- **Styling**: Tailwind CSS with custom D&D-themed color variables
- **State Management**: React Query (TanStack Query) for server state management
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL (configured for Neon Database with fallback to standard PostgreSQL)
- **ORM**: Drizzle ORM with automatic migrations
- **File Upload**: Multer for handling JSON file uploads
- **Session Management**: Express sessions with PostgreSQL store

### Key Components

#### Database Schema
The application uses a comprehensive PostgreSQL schema with the following main entities:
- **Users**: Basic user authentication
- **Campaigns**: Campaign management with DM ownership
- **Monsters**: Bestiary with custom and official monsters
- **Spells**: Spell database with filtering capabilities  
- **Characters**: Player character management
- **Locations**: Campaign locations and settings
- **NPCs**: Non-player character management
- **Shops**: Shop and merchant management
- **Combat Encounters**: Initiative tracking and combat management
- **Notes**: Campaign notes and journal entries
- **Server Sessions**: Session management for multiplayer features

#### Frontend Pages
- **Initiative Tracker**: Combat management with turn order and participant tracking
- **Bestiary**: Monster database with search and filtering
- **Locations**: Location and setting management
- **NPCs & Shops**: Character and merchant management
- **Rules & Spells**: Spell database with advanced filtering
- **Notes & Journal**: Campaign notes and session management
- **File Manager**: JSON file upload and template management

### Data Flow

1. **Authentication Flow**: Users authenticate and campaigns are filtered by DM ownership
2. **Campaign Context**: All data operations are scoped to the current campaign
3. **Real-time Updates**: React Query handles cache invalidation for live data updates
4. **File Upload Process**: JSON files are processed server-side and imported into appropriate database tables
5. **Combat Management**: Initiative tracking with participant state management
6. **Search & Filter**: Client-side and server-side filtering for all major entities

### External Dependencies

#### Frontend Dependencies
- **UI Components**: Extensive Radix UI component library
- **Icons**: Lucide React icons
- **Date Handling**: date-fns for date manipulation
- **Form Validation**: Zod schemas for type-safe validation
- **Drag & Drop**: Basic file upload functionality
- **Responsive Design**: Tailwind CSS responsive utilities

#### Backend Dependencies
- **Database**: Neon Database serverless PostgreSQL
- **File Processing**: Multer for file uploads with JSON validation
- **Validation**: Zod schemas shared between frontend and backend
- **Development**: tsx for TypeScript execution in development

### Deployment Strategy

#### Development Environment
- **Frontend**: Vite dev server with HMR and error overlay
- **Backend**: tsx with automatic restart on file changes
- **Database**: Drizzle push for schema synchronization
- **Replit Integration**: Cartographer plugin for Replit-specific features

#### Production Build
- **Frontend**: Vite production build to `dist/public`
- **Backend**: esbuild bundling to `dist/index.js`
- **Static Assets**: Express serves frontend build from `/dist/public`
- **Database**: Automatic migration system with Drizzle

#### Key Architectural Decisions

1. **Monorepo Structure**: Single repository with shared TypeScript schemas between frontend and backend
2. **Type Safety**: End-to-end TypeScript with Zod validation ensuring type consistency
3. **Component Library**: shadcn/ui for consistent, customizable UI components
4. **Database Design**: Normalized schema with proper foreign key relationships and campaign isolation
5. **File Upload**: JSON-only file processing for importing D&D content with validation
6. **Session Management**: PostgreSQL-backed sessions for scalability
7. **API Design**: RESTful endpoints with proper error handling and response formatting
8. **Development Experience**: Hot reload, error overlays, and TypeScript checking for rapid development

The application is designed to be a comprehensive DM toolkit that can handle complex D&D campaign management while maintaining good performance and user experience.