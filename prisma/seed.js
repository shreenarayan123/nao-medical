require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  // Clear existing data
  await prisma.documentShare.deleteMany();
  await prisma.document.deleteMany();
  await prisma.user.deleteMany();

  // Seed demo users
  const alice = await prisma.user.create({
    data: {
      name: 'Alice Johnson',
      email: 'alice@example.com',
    },
  });

  const bob = await prisma.user.create({
    data: {
      name: 'Bob Smith',
      email: 'bob@example.com',
    },
  });

  const charlie = await prisma.user.create({
    data: {
      name: 'Charlie Davis',
      email: 'charlie@example.com',
    },
  });

  // Seed a sample document for Alice
  const doc = await prisma.document.create({
    data: {
      title: 'Welcome to DocFlow',
      content: {
        type: 'doc',
        content: [
          {
            type: 'heading',
            attrs: { level: 1 },
            content: [{ type: 'text', text: 'Welcome to DocFlow 👋' }],
          },
          {
            type: 'paragraph',
            content: [
              {
                type: 'text',
                text: 'This is a sample document to help you get started. Try editing this content, applying formatting, or creating a new document from the dashboard.',
              },
            ],
          },
          {
            type: 'heading',
            attrs: { level: 2 },
            content: [{ type: 'text', text: 'Features' }],
          },
          {
            type: 'bulletList',
            content: [
              {
                type: 'listItem',
                content: [
                  {
                    type: 'paragraph',
                    content: [
                      { type: 'text', marks: [{ type: 'bold' }], text: 'Rich text editing' },
                      { type: 'text', text: ' — Bold, italic, underline, headings, and lists' },
                    ],
                  },
                ],
              },
              {
                type: 'listItem',
                content: [
                  {
                    type: 'paragraph',
                    content: [
                      { type: 'text', marks: [{ type: 'bold' }], text: 'File upload' },
                      { type: 'text', text: ' — Import .txt, .md, or .docx files' },
                    ],
                  },
                ],
              },
              {
                type: 'listItem',
                content: [
                  {
                    type: 'paragraph',
                    content: [
                      { type: 'text', marks: [{ type: 'bold' }], text: 'Sharing' },
                      { type: 'text', text: ' — Share documents with other users' },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
      ownerId: alice.id,
    },
  });

  // Share Alice's document with Bob
  await prisma.documentShare.create({
    data: {
      documentId: doc.id,
      userId: bob.id,
      permission: 'editor',
    },
  });

  console.log('Seed complete');
  console.log('Users: ' + alice.name + ', ' + bob.name + ', ' + charlie.name);
  console.log('Documents: "' + doc.title + '" (owned by Alice, shared with Bob)');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
