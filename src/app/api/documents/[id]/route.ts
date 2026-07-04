import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/session';

async function hasAccess(documentId: string, userId: string, requireOwner = false) {
  const doc = await prisma.document.findUnique({
    where: { id: documentId },
    include: {
      shares: { where: { userId } },
    },
  });

  if (!doc) return { hasAccess: false, isOwner: false, doc: null, permission: null };

  const isOwner = doc.ownerId === userId;
  const share = doc.shares[0];

  if (requireOwner) return { hasAccess: isOwner, isOwner, doc, permission: isOwner ? 'owner' : null };

  return {
    hasAccess: isOwner || !!share,
    isOwner,
    doc,
    permission: isOwner ? 'owner' : share?.permission || null,
  };
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const access = await hasAccess(id, user.id);

    if (!access.hasAccess || !access.doc) {
      return NextResponse.json({ error: 'Document not found or access denied' }, { status: 404 });
    }

    const doc = await prisma.document.findUnique({
      where: { id },
      include: {
        owner: { select: { id: true, name: true, email: true } },
        shares: {
          include: { user: { select: { id: true, name: true, email: true } } },
        },
      },
    });

    return NextResponse.json({
      document: doc,
      permission: access.permission,
    });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch document' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const access = await hasAccess(id, user.id);

    if (!access.hasAccess) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // Check write permission
    if (access.permission !== 'owner' && access.permission !== 'editor') {
      return NextResponse.json({ error: 'No write permission' }, { status: 403 });
    }

    const body = await request.json();
    const updateData: { title?: string; content?: unknown } = {};

    if (body.title !== undefined) updateData.title = body.title;
    if (body.content !== undefined) updateData.content = body.content;

    const doc = await prisma.document.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({ document: doc });
  } catch {
    return NextResponse.json({ error: 'Failed to update document' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const access = await hasAccess(id, user.id, true);

    if (!access.hasAccess) {
      return NextResponse.json({ error: 'Only the owner can delete this document' }, { status: 403 });
    }

    await prisma.document.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to delete document' }, { status: 500 });
  }
}
