# AI Workflow Note

## Tools Used

- **Antigravity (AI Coding Assistant)** — Primary AI tool for code generation, architecture planning, and implementation

## Where AI Materially Sped Up Work

1. **Architecture Planning** — AI helped rapidly evaluate tech stack options (Tiptap vs Slate vs Quill, iron-session vs NextAuth) and produce a structured implementation plan with database schema, API route design, and component hierarchy.

2. **Boilerplate Generation** — API routes with proper error handling, TypeScript types, and Prisma queries were generated significantly faster than manual coding. The CRUD patterns for documents and shares follow consistent patterns that AI handles well.

3. **CSS Design System** — The complete dark theme with CSS variables, glassmorphism effects, animations, and responsive breakpoints was generated in one pass, saving substantial design/implementation time.

4. **Tiptap Integration** — AI provided correct Tiptap configuration with extensions (StarterKit, Underline), toolbar button logic with active state detection, and proper JSON content serialization.

5. **File Parsing Logic** — The upload API route with mammoth integration for .docx files, markdown heading detection regex, and Tiptap JSON conversion was generated quickly with correct structure.

## What I Changed or Rejected

1. **Simplified auth** — AI initially suggested NextAuth, but I opted for iron-session with click-to-login for demo accounts. This was a deliberate scope decision to avoid OAuth complexity.

2. **Removed Tailwind** — The scaffold included Tailwind; I stripped it in favor of vanilla CSS for full design control and to match the assignment's implicit preference.

3. **Adjusted Tiptap content structure** — Reviewed and corrected the JSON format for bullet lists and headings in the seed data to match Tiptap's ProseMirror schema exactly.

4. **Access control logic** — Reviewed the permission checking in document API routes to ensure viewers can read but not write, and only owners can share/delete.

## How I Verified Correctness

1. **Manual browser testing** — Tested the full user flow: login → create → edit → format → save → share → login as a different user → view shared document

2. **API integration tests** — Wrote Jest tests validating authentication, user listing, login flow, and file upload type validation

3. **Database verification** — Used Prisma Studio to inspect persisted documents, shares, and user data

4. **Edge case checks** — Tested empty documents, title rename, upload of different file types, sharing with self (rejected), sharing with non-existent email (error handled)

5. **Responsive design** — Verified layout on desktop and tablet breakpoints
