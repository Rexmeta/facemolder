# Overview

MagicFace is a web application for facial expression manipulation using Action Units (AU). The application allows users to upload images, apply facial expression modifications through precise Action Unit controls, and preview/download the processed results. It features a modern React frontend with Express.js backend, supporting real-time expression adjustments and preset emotion applications.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript, built using Vite for development and bundling
- **UI Library**: Shadcn/ui components with Radix UI primitives for consistent, accessible interface components
- **Styling**: Tailwind CSS with a dark theme color scheme optimized for the MagicFace brand
- **State Management**: React hooks for local state, TanStack Query for server state and API caching
- **Routing**: Wouter for lightweight client-side routing
- **File Uploads**: Uppy.js integration with dashboard modal for intuitive file management and direct-to-cloud uploads

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful endpoints for image processing, file uploads, and object storage
- **Storage Interface**: Abstracted storage layer with in-memory implementation (MemStorage) for development
- **Error Handling**: Centralized error middleware with structured error responses
- **Development**: Vite middleware integration for hot reload and development features

## Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema**: Users, images, and AU values with JSON storage for facial expression parameters
- **Object Storage**: Google Cloud Storage integration for image file management with ACL-based access control
- **Connection**: Neon Database serverless PostgreSQL for production deployments

## Authentication and Authorization
- **Object-Level Security**: Custom ACL system for fine-grained access control on stored objects
- **Group-Based Access**: Flexible access group types (user lists, email domains, group membership, subscriptions)
- **Permission Model**: Read/write permissions with metadata-based policy storage

## External Dependencies
- **Cloud Storage**: Google Cloud Storage for scalable image storage with Replit sidecar authentication
- **Image Processing**: MagicFace API integration (placeholder implementation for facial expression manipulation)
- **UI Components**: Extensive Radix UI component library for accessibility and consistency
- **Development Tools**: ESBuild for production bundling, Drizzle Kit for database migrations
- **File Upload**: Uppy.js ecosystem with AWS S3 compatibility for seamless upload experiences

The architecture supports a scalable facial expression editing platform with real-time preview capabilities, cloud-based storage, and a modern React interface optimized for creative workflows.