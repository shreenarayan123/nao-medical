# Submission Contents

## Source Code
- Full Next.js application with TypeScript
- Located in the root directory

## Documentation
- **README.md** — Local setup and run instructions
- **ARCHITECTURE.md** — Architecture note with design decisions and tradeoffs
- **AI_WORKFLOW.md** — AI workflow note

## Key Files
| File | Description |
|------|-------------|
| `src/app/page.tsx` | Login page (user selection) |
| `src/app/dashboard/page.tsx` | Dashboard with owned/shared documents |
| `src/app/documents/[id]/page.tsx` | Document editor page |
| `src/components/Editor.tsx` | Tiptap rich-text editor component |
| `src/app/api/` | All API routes (auth, documents, shares, upload) |
| `src/lib/prisma.ts` | Database client |
| `src/lib/session.ts` | Session management |
| `prisma/schema.prisma` | Database schema |
| `prisma/seed.ts` | Demo data seeder |
| `__tests__/api/documents.test.ts` | API integration tests |
| `.env.example` | Environment variable template |

## What's Implemented
- [x] Document creation and editing with rich text (bold, italic, underline, headings, lists)
- [x] Document rename, save, and reopen
- [x] Auto-save with debounced updates
- [x] File upload (.txt, .md, .docx → new editable document)
- [x] Sharing model (owner, viewer, editor permissions)
- [x] Visible distinction between owned and shared documents
- [x] PostgreSQL persistence via Neon
- [x] Seeded demo users (Alice, Bob, Charlie)
- [x] Basic error handling and validation
- [x] API integration tests
- [x] Dark theme UI with modern design

## What's Not Implemented (Intentionally Deprioritized)
- Real-time collaborative editing (WebSocket/CRDT)
- User registration and password auth
- Version history / undo across sessions
- Image embedding in documents
- Mobile-optimized touch editor

## Walkthrough Video
`VIDEO_URL.txt` 
