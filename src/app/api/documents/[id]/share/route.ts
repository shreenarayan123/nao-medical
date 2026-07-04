import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/session';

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

    // Only document owner can see shares
    const doc = await prisma.document.findUnique({ where: { id } });
    if (!doc || doc.ownerId !== user.id) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    const shares = await prisma.documentShare.findMany({
      where: { documentId: id },
      include: { user: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ shares });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch shares' }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    // Only document owner can share
    const doc = await prisma.document.findUnique({ where: { id } });
    if (!doc || doc.ownerId !== user.id) {
      return NextResponse.json({ error: 'Only the owner can share this document' }, { status: 403 });
    }

    const { email, permission = 'viewer' } = await request.json();

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    if (!['viewer', 'editor'].includes(permission)) {
      return NextResponse.json({ error: 'Permission must be "viewer" or "editor"' }, { status: 400 });
    }

    // Find the target user
    const targetUser = await prisma.user.findUnique({ where: { email } });
    if (!targetUser) {
      return NextResponse.json({ error: 'User not found with that email' }, { status: 404 });
    }

    if (targetUser.id === user.id) {
      return NextResponse.json({ error: 'Cannot share with yourself' }, { status: 400 });
    }

    // Upsert the share
    const share = await prisma.documentShare.upsert({
      where: {
        documentId_userId: {
          documentId: id,
          userId: targetUser.id,
        },
      },
      update: { permission },
      create: {
        documentId: id,
        userId: targetUser.id,
        permission,
      },
      include: { user: { select: { id: true, name: true, email: true } } },
    });

    return NextResponse.json({ share }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to share document' }, { status: 500 });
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

    // Only document owner can remove shares
    const doc = await prisma.document.findUnique({ where: { id } });
    if (!doc || doc.ownerId !== user.id) {
      return NextResponse.json({ error: 'Only the owner can manage shares' }, { status: 403 });
    }

    const { shareId } = await request.json();
    if (!shareId) {
      return NextResponse.json({ error: 'Share ID is required' }, { status: 400 });
    }

    await prisma.documentShare.delete({ where: { id: shareId } });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to remove share' }, { status: 500 });
  }
}
