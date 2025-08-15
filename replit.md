# NZ Police & Speed Camera Detection System

## Overview

This is a real-time vehicle detection system specifically tuned for New Zealand police vehicles (Skoda Superb and Holden Commodore) and mobile speed camera vans. The system uses computer vision and machine learning to identify law enforcement and speed monitoring vehicles through camera feeds. 

Key features include:
- Live video monitoring with real-time AI-powered object detection
- Night vision and low-light enhancement for 24/7 detection capability
- Specialized algorithms for NZ police vehicle characteristics and mobile speed camera vans
- Comprehensive detection tracking with audio alerts and recording capabilities
- Progressive Web App (PWA) and native Android application support
- Auto-adjusting image enhancement based on ambient light conditions

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React 18** with TypeScript for the main UI framework
- **Vite** as the build tool and development server
- **Wouter** for client-side routing (single-page application with dashboard and 404 pages)
- **TailwindCSS** with custom design system for styling
- **shadcn/ui** component library with Radix UI primitives for consistent, accessible components
- **TanStack React Query** for server state management and API caching

### Backend Architecture
- **Express.js** server with TypeScript
- **RESTful API** design with dedicated routes for detections, recordings, and settings
- **In-memory storage** using a Map-based storage layer (MemStorage class) that implements a defined IStorage interface
- **Modular route registration** system for API endpoints
- **Error handling middleware** for consistent error responses

### Real-Time Detection System
- **TensorFlow.js** with COCO-SSD model for object detection
- **WebRTC** camera access for live video feeds
- **NZ Police Vehicle Detection**:
  - Enhanced detection for Skoda Superb and Holden Commodore vehicles
  - Color analysis for NZ Police blue/yellow checkered patterns
  - Vehicle type classification based on proportions and characteristics
  - Specific confidence weighting for NZ police vehicle features
- **Mobile Speed Camera Van Detection**:
  - Identification of white vans used for speed monitoring
  - Detection based on vehicle proportions and color characteristics
  - Distinct orange visual alerts for speed camera vans
  - Separate classification from police vehicles for accurate warnings
- **Night Vision & Low-Light Detection**:
  - Automatic low-light detection based on ambient brightness analysis
  - Multiple modes: Auto, Night Vision (green tint), Enhanced, and Day
  - Real-time image processing with brightness, contrast, and gamma correction
  - Edge enhancement using Sobel filters for better object detection in darkness
  - Adaptive histogram equalization for improved contrast in low-light conditions
  - Auto-adjusting settings based on scene analysis
- **Distance estimation** algorithms based on object bounding box analysis
- **Audio alert system** using Web Audio API for beep notifications
- **Real-time processing** with configurable detection intervals and confidence thresholds

### Data Storage Architecture
- **Drizzle ORM** configured for PostgreSQL with schema definitions
- **Three main entities**: detections, recordings, and settings
- **UUID primary keys** with automatic timestamp generation
- **JSON serialization** for complex data types (bounding boxes, image data)
- **Migration system** using Drizzle Kit for database schema management

### UI Component System
- **Design tokens** using CSS custom properties for consistent theming
- **Component variants** using class-variance-authority for standardized styling
- **Responsive design** with mobile-first approach
- **Dark theme** support built into the design system
- **Toast notifications** for user feedback using Radix UI primitives

### State Management
- **React Query** for server state with automatic caching and refetching
- **Local component state** using React hooks for UI state
- **Settings persistence** through API calls to backend storage
- **Real-time updates** via polling for detection data

## External Dependencies

### AI/ML Services
- **TensorFlow.js** - Client-side machine learning for object detection
- **COCO-SSD model** - Pre-trained model for general object detection (cars, trucks, etc.)

### Database
- **PostgreSQL** - Primary database (configured via Drizzle but using in-memory storage currently)
- **Neon Database** - PostgreSQL hosting service (based on @neondatabase/serverless dependency)

### Development Tools
- **Replit** - Development environment with specific plugins and error handling
- **ESBuild** - Production build bundling for server code
- **PostCSS** - CSS processing with Autoprefixer

### UI Libraries
- **Radix UI** - Headless component primitives for accessibility
- **Lucide React** - Icon library for consistent iconography
- **React Hook Form** - Form state management and validation
- **Zod** - Schema validation for form data and API requests

### Media/Camera APIs
- **WebRTC getUserMedia** - Camera access for video feed
- **Web Audio API** - Audio alerts and notification sounds
- **Canvas API** - Image processing and screenshot capture

### Mobile Development
- **Capacitor** - Native Android app wrapper for building APK files
- **Progressive Web App (PWA)** - Installable web app with offline support
- **Service Worker** - Offline caching and background sync
- **Android SDK** - For building native Android APK files