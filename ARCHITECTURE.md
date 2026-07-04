# Architecture Note

## Overview

DocFlow is a lightweight collaborative document editor built as a monolithic Next.js application. The architecture prioritizes rapid development within the 4-6 hour timebox while maintaining clear separation of concerns.

## Architecture Diagram

```
┌──────────────────────────────────────────────┐
│                   Client                      │
│  ┌──────────┐ ┌──────────┐ ┌───────────────┐ │
│  │  Login   │ │Dashboard │ │  Editor Page  │ │
│  │  Page    │ │  Page    │ │  + Tiptap     │ │
│  └──────────┘ └──────────┘ └───────────────┘ │
└──────────────────┬───────────────────────────┘
                   │ fetch()
┌──────────────────▼───────────────────────────┐
│              Next.js API Routes               │
│  ┌────────┐ ┌──────────┐ ┌────────┐ ┌─────┐ │
│  │  Auth  │ │Documents │ │ Share  │ │Upload│ │
│  │  API   │ │  CRUD    │ │  API   │ │ API  │ │
│  └────────┘ └──────────┘ └────────┘ └─────┘ │
│        iron-session (cookie auth)             │
└──────────────────┬───────────────────────────┘
                   │ Prisma ORM
┌──────────────────▼───────────────────────────┐
│           PostgreSQL (Neon)                    │
│  ┌───────┐ ┌───────────┐ ┌────────────────┐  │
│  │ users │ │ documents │ │document_shares │  │
│  └───────┘ └───────────┘ └────────────────┘  │
└──────────────────────────────────────────────┘
```

## Key Design Decisions

### 1. Monolithic Next.js (vs separate frontend/backend)
**Why**: Single deployment unit, shared TypeScript types, built-in API routes eliminate the need for Express/Fastify. This was the fastest path to a working full-stack app.

### 2. Tiptap / ProseMirror (vs Draft.js, Slate, Quill)
**Why**: Tiptap stores content as structured JSON, making persistence straightforward (JSONB column). It has excellent React integration, a rich extension ecosystem, and the output is inherently serializable—no HTML parsing needed.

### 3. iron-session (vs JWT, NextAuth)
**Why**: The simplest possible auth for this use case—seeded demo accounts with no registration. iron-session gives us encrypted cookies with zero external dependencies. It's the right scope for simulated multi-user interaction.

### 4. JSONB for document content (vs HTML string, file storage)
**Why**: Tiptap's native format is JSON. Storing as JSONB in PostgreSQL preserves the exact document structure including formatting, headings, and lists. This avoids lossy HTML round-trips and enables future querying on content structure.

### 5. Debounced auto-save (vs explicit save button)
**Why**: Better UX closer to Google Docs behavior. Content is saved 800ms after the user stops typing, reducing unnecessary API calls while ensuring data safety.

### 6. Vanilla CSS (vs Tailwind, CSS-in-JS)
**Why**: Full control over the design system. Custom properties (CSS variables) create a consistent, themeable dark mode with glassmorphism effects without a build-time CSS framework.

## What I Prioritized

1. **Working end-to-end flow** — Login → Create → Edit → Save → Share → View as shared user
2. **Rich text editing quality** — Tiptap with full formatting toolbar
3. **Clear ownership/sharing model** — Owner, Editor, Viewer roles with visible badges
4. **Production-quality UI** — Dark theme, animations, responsive layout
5. **File upload** — txt/md/docx import with content parsing

## What I Deprioritized

- **Real-time collaboration** — Would require WebSockets + CRDT/OT (Yjs), major complexity increase
- **User registration** — Seeded accounts are sufficient for demonstrating the sharing model
- **Version history** — Would add storage/UI complexity beyond the timebox
- **Comprehensive test coverage** — Focused on key API integration tests
- **Mobile-optimized editor** — Responsive layout works, but mobile editing UX needs more work

## Data Model

```
users
  ├── id (UUID, PK)
  ├── name
  ├── email (unique)
  └── created_at

documents
  ├── id (UUID, PK)
  ├── title
  ├── content (JSONB — Tiptap document)
  ├── owner_id (FK → users)
  ├── created_at
  └── updated_at

document_shares
  ├── id (UUID, PK)
  ├── document_id (FK → documents, CASCADE)
  ├── user_id (FK → users)
  ├── permission ('viewer' | 'editor')
  ├── created_at
  └── UNIQUE(document_id, user_id)
```
