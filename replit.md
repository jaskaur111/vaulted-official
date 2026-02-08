# Vaulted - replit.md

## Overview

Vaulted is a mobile-first marketplace app for buying and selling "Playbooks" — premium knowledge guides written by verified professionals across categories like Medical, Career, Business, Finance, Legal, and Education. The app uses a "Gold Credits" in-app currency system and features a luxury/premium aesthetic with dark themes and gold accents. Users can browse playbooks in a feed, purchase them to unlock full content, manage purchased playbooks in a biometric-protected vault, and create/publish their own playbooks as creators.

The project is built as an Expo (React Native) mobile app with an Express backend server, using a monorepo-style structure with shared schema definitions.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend (Expo / React Native)

- **Framework**: Expo SDK 54 with React Native 0.81, using the new architecture (`newArchEnabled: true`)
- **Routing**: expo-router with file-based routing and typed routes. Uses a tab-based layout with three main tabs: Feed, Vault, and Creator. Additional modal/stack routes: `/playbook/[id]`, `/terms`, `/apply`
- **State Management**: React Context (`VaultContext`) for global app state (playbooks, purchases, credits, membership, authentication). React Query (`@tanstack/react-query`) is set up for server data fetching but the current app mostly relies on local storage
- **Local Storage**: AsyncStorage (`@react-native-async-storage/async-storage`) stores all playbook data, purchases, credits, creator applications, and user preferences locally on device. Seed data is loaded on first launch
- **Authentication**: Biometric auth via `expo-local-authentication` (Face ID/Touch ID) to protect the Vault tab. Falls back to device passcode. On web, authentication is auto-granted
- **Animations**: `react-native-reanimated` for entrance animations and a custom vault unlock animation
- **UI Design**: Dark luxury theme with midnight/gold color palette defined in `constants/colors.ts`. Uses `expo-linear-gradient`, `expo-blur`, and `expo-glass-effect` for premium visual effects
- **Fonts**: Playfair Display (headings) and Inter (body) via `@expo-google-fonts`
- **Haptics**: `expo-haptics` for tactile feedback on interactions (purchases, navigation, category selection). Unlock button uses 3-pulse haptic sequence (Heavy→Medium→Light) for "mechanism unlocking" feel
- **Notifications**: Value-driven notification system stored in AsyncStorage. Only triggered for relevant new playbook releases matching user's purchase history categories
- **Success Milestone**: `SuccessMilestoneModal` component — glassmorphism modal that appears 3 minutes after a user's first playbook unlock, prompting App Store review. Uses BlurView with web fallback pattern
- **Keyboard Handling**: `react-native-keyboard-controller` with a cross-platform compatibility wrapper

### Backend (Express)

- **Framework**: Express 5 running on Node.js
- **Structure**: `server/index.ts` is the entry point, `server/routes.ts` registers API routes (currently minimal), `server/storage.ts` provides a storage interface
- **Storage**: Currently uses in-memory storage (`MemStorage`) with a `Map` for users. The `IStorage` interface is designed to be swapped for database-backed storage
- **CORS**: Dynamic CORS configuration supporting Replit dev/deployment domains and localhost for Expo web development
- **Static Serving**: In production, serves pre-built static web assets; in development, proxies to Metro bundler via `http-proxy-middleware`
- **Build**: Server is bundled with esbuild for production (`server:build` script)

### Database Schema (Drizzle + PostgreSQL)

- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema**: Defined in `shared/schema.ts` — currently has a `users` table with id (UUID), username, and password fields
- **Validation**: Uses `drizzle-zod` to generate Zod schemas from Drizzle table definitions
- **Migrations**: Output to `./migrations` directory, managed via `drizzle-kit push`
- **Note**: The database schema is minimal. Most app data (playbooks, purchases, credits) is currently stored client-side in AsyncStorage with seed data. The PostgreSQL database and Drizzle schema exist as infrastructure for future server-side features

### Key Design Decisions

1. **Client-side data storage**: All playbook content, purchases, and credits are stored locally via AsyncStorage rather than server-side. This means the app works offline but data doesn't sync across devices. The server infrastructure exists to enable migration to server-side storage later
2. **Monorepo shared types**: The `shared/` directory contains schema definitions used by both frontend and backend, ensuring type consistency
3. **Platform-adaptive UI**: The tab layout supports both iOS native tabs (`expo-router/unstable-native-tabs` with SF Symbols) when liquid glass is available and classic cross-platform tabs with blur backgrounds
4. **In-app currency model**: Uses "Gold Credits" abstraction rather than direct pricing, with a 20% platform commission on creator sales
5. **Anti-Theft System**: Protects creators from "hit and run" reading. After unlock, content appears behind a glassmorphism blur for 5 seconds, then a "Confirm Reveal" modal with explicit terms appears. After reveal, a 30-second commitment window starts — once it expires, the sale is permanently locked and refunds are disabled. User Trust Score tracks refund-to-purchase ratio; exceeding 15% (with 3+ purchases) flags the account and suspends Gold Credit purchases. Data stored client-side via AsyncStorage (`PurchaseRecord`, `TrustScore`, `CommitmentWindow` types in `lib/store.ts`). Backend placeholder endpoints at `GET /api/trust-score/:userId` and `POST /api/trust-score/report`

## External Dependencies

- **PostgreSQL**: Database configured via `DATABASE_URL` environment variable, used with Drizzle ORM. Currently only has a users table
- **RevenueCat**: `react-native-purchases` is installed for in-app purchases/subscriptions (membership tier), though integration appears to be in early stages
- **Expo Services**: Standard Expo ecosystem services for builds, fonts, and OTA updates
- **Environment Variables**:
  - `DATABASE_URL` — PostgreSQL connection string (required for server/database operations)
  - `EXPO_PUBLIC_DOMAIN` — Public domain for API requests from the mobile app
  - `REPLIT_DEV_DOMAIN` — Replit development domain (auto-set by Replit)
  - `REPLIT_DOMAINS` — Comma-separated list of Replit domains for CORS