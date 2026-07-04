import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/session';
import mammoth from 'mammoth';

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const allowedTypes = ['.txt', '.md', '.docx'];
    const fileName = file.name.toLowerCase();
    const ext = '.' + fileName.split('.').pop();

    if (!allowedTypes.includes(ext)) {
      return NextResponse.json(
        { error: `Unsupported file type. Allowed: ${allowedTypes.join(', ')}` },
        { status: 400 }
      );
    }

    let textContent = '';

    if (ext === '.txt' || ext === '.md') {
      textContent = await file.text();
    } else if (ext === '.docx') {
      const buffer = Buffer.from(await file.arrayBuffer());
      const result = await mammoth.extractRawText({ buffer });
      textContent = result.value;
    }

    // Convert text to Tiptap JSON format
    const lines = textContent.split('\n').filter((line) => line.trim() !== '');
    const tiptapContent = {
      type: 'doc',
      content: lines.map((line) => {
        // Detect markdown headings
        const headingMatch = line.match(/^(#{1,6})\s+(.+)/);
        if (headingMatch) {
          return {
            type: 'heading',
            attrs: { level: headingMatch[1].length },
            content: [{ type: 'text', text: headingMatch[2] }],
          };
        }

        // Detect markdown list items
        const bulletMatch = line.match(/^[-*]\s+(.+)/);
        if (bulletMatch) {
          return {
            type: 'bulletList',
            content: [
              {
                type: 'listItem',
                content: [
                  {
                    type: 'paragraph',
                    content: [{ type: 'text', text: bulletMatch[1] }],
                  },
                ],
              },
            ],
          };
        }

        return {
          type: 'paragraph',
          content: [{ type: 'text', text: line }],
        };
      }),
    };

    // Create the document title from the filename
    const title = file.name.replace(/\.[^/.]+$/, '');

    const doc = await prisma.document.create({
      data: {
        title,
        content: tiptapContent,
        ownerId: user.id,
      },
    });

    return NextResponse.json({ document: doc }, { status: 201 });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ error: 'Failed to process file upload' }, { status: 500 });
  }
}
