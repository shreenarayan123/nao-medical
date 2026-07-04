# DocFlow — Collaborative Document Editor

A lightweight collaborative document editor built with Next.js, Tiptap, and PostgreSQL.

![DocFlow](https://img.shields.io/badge/DocFlow-Collaborative%20Editor-6c63ff)

## Features

- **Rich Text Editing** — Bold, italic, underline, headings (H1-H3), bullet/numbered lists
- **Auto-Save** — Documents are saved automatically as you type
- **File Upload** — Import `.txt`, `.md`, or `.docx` files into new editable documents
- **Document Sharing** — Share documents with other users as viewer or editor
- **Ownership Model** — Clear distinction between owned and shared documents
- **Dark Theme** — Premium dark UI with glassmorphism and micro-animations

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Rich Text | Tiptap (ProseMirror) |
| Database | PostgreSQL (Neon) |
| ORM | Prisma |
| Auth | iron-session (cookie-based) |
| Styling | Vanilla CSS |
| File Parsing | mammoth (docx) |
| Testing | Jest |

## Prerequisites

- **Node.js** 18+
- **npm** 9+
- **PostgreSQL** database (we use [Neon](https://neon.tech) — free tier available)

## Quick Start

### 1. Clone and Install

```bash
git clone <repo-url>
cd nao-medical
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and set your Neon PostgreSQL connection string:

```
DATABASE_URL="postgresql://<user>:<password>@<host>/<database>?sslmode=require"
SESSION_SECRET="your-secret-at-least-32-characters"
```

### 3. Set Up Database

```bash
# Push schema to database
npx prisma db push

# Generate Prisma client
npx prisma generate

# Seed demo users
npx prisma db seed
```

This creates 3 demo users:
- **Alice Johnson** (alice@example.com)
- **Bob Smith** (bob@example.com)
- **Charlie Davis** (charlie@example.com)

And a sample document "Welcome to DocFlow" owned by Alice, shared with Bob.

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Run Tests

```bash
# Start the dev server first, then in another terminal:
npm test
```

## Usage Guide

1. **Login** — Select a user avatar on the login page
2. **Dashboard** — View your owned and shared documents
3. **Create** — Click "New Document" to create a blank document
4. **Upload** — Click "Upload File" to import .txt, .md, or .docx files
5. **Edit** — Use the formatting toolbar for rich text editing (Bold, Italic, Underline, H1-H3, Lists)
6. **Rename** — Click the document title in the editor to rename
7. **Share** — Click "Share" to share with other users by email
8. **Auto-Save** — Content saves automatically as you type

## Supported File Types for Upload

| Type | Behavior |
|------|----------|
| `.txt` | Plain text → editable document |
| `.md` | Markdown with headings/lists → rich text document |
| `.docx` | Text extracted via mammoth → editable document |

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── auth/login/       # POST login, GET current user
│   │   ├── auth/logout/      # POST logout
│   │   ├── documents/        # GET list, POST create
│   │   ├── documents/[id]/   # GET, PUT, DELETE single doc
│   │   ├── documents/[id]/share/  # Share management
│   │   ├── upload/           # File upload
│   │   └── users/            # List demo users
│   ├── dashboard/            # Dashboard page
│   ├── documents/[id]/       # Editor page
│   ├── globals.css           # Design system
│   ├── layout.tsx            # Root layout
│   └── page.tsx              # Login page
├── components/
│   └── Editor.tsx            # Tiptap editor + toolbar
└── lib/
    ├── prisma.ts             # Prisma client singleton
    └── session.ts            # iron-session config
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm test` | Run test suite |
| `npm run db:push` | Push schema to database |
| `npm run db:seed` | Seed demo data |
| `npm run db:studio` | Open Prisma Studio |
