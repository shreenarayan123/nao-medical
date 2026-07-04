'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import dynamic from 'next/dynamic';

const Editor = dynamic(() => import('@/components/Editor'), { ssr: false });

interface ShareItem {
  id: string;
  permission: string;
  user: { id: string; name: string; email: string };
}

interface DocumentData {
  id: string;
  title: string;
  content: Record<string, unknown> | null;
  owner: { id: string; name: string; email: string };
  shares: ShareItem[];
}

export default function DocumentPage() {
  const params = useParams();
  const router = useRouter();
  const docId = params.id as string;

  const [doc, setDoc] = useState<DocumentData | null>(null);
  const [permission, setPermission] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error' | 'idle'>('idle');
  const [showShare, setShowShare] = useState(false);
  const [shareEmail, setShareEmail] = useState('');
  const [sharePermission, setSharePermission] = useState('viewer');
  const [shares, setShares] = useState<ShareItem[]>([]);
  const [shareLoading, setShareLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: string } | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string>('');

  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const showToast = (message: string, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchDocument = useCallback(async () => {
    try {
      const [authRes, docRes] = await Promise.all([
        fetch('/api/auth/login'),
        fetch(`/api/documents/${docId}`),
      ]);

      const authData = await authRes.json();
      if (!authData.user) {
        router.push('/');
        return;
      }
      setCurrentUserId(authData.user.id);

      if (!docRes.ok) {
        router.push('/dashboard');
        return;
      }

      const docData = await docRes.json();
      setDoc(docData.document);
      setPermission(docData.permission);
      setTitle(docData.document.title);
      setShares(docData.document.shares || []);
    } catch {
      router.push('/dashboard');
    } finally {
      setLoading(false);
    }
  }, [docId, router]);

  useEffect(() => {
    fetchDocument();
  }, [fetchDocument]);

  const saveContent = useCallback(
    async (content: Record<string, unknown>) => {
      if (permission !== 'owner' && permission !== 'editor') return;
      setSaveStatus('saving');
      try {
        const res = await fetch(`/api/documents/${docId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content }),
        });
        if (res.ok) {
          setSaveStatus('saved');
        } else {
          setSaveStatus('error');
        }
      } catch {
        setSaveStatus('error');
      }
    },
    [docId, permission]
  );

  const handleContentChange = useCallback(
    (content: Record<string, unknown>) => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      setSaveStatus('saving');
      saveTimeoutRef.current = setTimeout(() => {
        saveContent(content);
      }, 800);
    },
    [saveContent]
  );

  const handleTitleChange = async (newTitle: string) => {
    setTitle(newTitle);
    if (permission !== 'owner' && permission !== 'editor') return;
    try {
      await fetch(`/api/documents/${docId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTitle }),
      });
    } catch {
      // silently fail
    }
  };

  const handleTitleBlur = () => {
    if (!title.trim()) {
      setTitle('Untitled Document');
      handleTitleChange('Untitled Document');
    }
  };

  const handleShare = async () => {
    if (!shareEmail.trim()) return;
    setShareLoading(true);
    try {
      const res = await fetch(`/api/documents/${docId}/share`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: shareEmail, permission: sharePermission }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast(`Shared with ${shareEmail}`);
        setShareEmail('');
        // Refresh shares
        const sharesRes = await fetch(`/api/documents/${docId}/share`);
        const sharesData = await sharesRes.json();
        setShares(sharesData.shares || []);
      } else {
        showToast(data.error || 'Failed to share', 'error');
      }
    } catch {
      showToast('Failed to share', 'error');
    } finally {
      setShareLoading(false);
    }
  };

  const handleRemoveShare = async (shareId: string) => {
    try {
      await fetch(`/api/documents/${docId}/share`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shareId }),
      });
      setShares((prev) => prev.filter((s) => s.id !== shareId));
      showToast('Share removed');
    } catch {
      showToast('Failed to remove share', 'error');
    }
  };

  const isOwner = permission === 'owner';
  const canEdit = permission === 'owner' || permission === 'editor';

  if (loading) {
    return (
      <div className="editor-page">
        <div className="loader"><div className="spinner" /></div>
      </div>
    );
  }

  if (!doc) return null;

  return (
    <div className="editor-page">
      {/* Top Bar */}
      <div className="editor-topbar">
        <button className="editor-back" onClick={() => router.push('/dashboard')} title="Back to Dashboard">
          ←
        </button>
        <input
          className="editor-title-input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={handleTitleBlur}
          onKeyDown={(e) => {
            if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
          }}
          disabled={!canEdit}
          placeholder="Untitled Document"
        />
        <div className={`save-status ${saveStatus}`}>
          {saveStatus === 'saving' && '● Saving...'}
          {saveStatus === 'saved' && '✓ Saved'}
          {saveStatus === 'error' && '✕ Error'}
          {saveStatus === 'idle' && ''}
        </div>
        {!canEdit && (
          <span className="doc-card-badge badge-viewer" style={{ marginLeft: '0.5rem' }}>
            View Only
          </span>
        )}
        {isOwner && (
          <button className="btn btn-secondary btn-sm" onClick={() => setShowShare(true)}>
            ↗ Share
          </button>
        )}
      </div>

      {/* Editor */}
      <Editor
        content={doc.content as Record<string, unknown>}
        onUpdate={handleContentChange}
        onTitleChange={handleTitleChange}
        editable={canEdit}
        currentTitle={title}
      />

      {/* Share Modal */}
      {showShare && (
        <div className="modal-overlay" onClick={() => setShowShare(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-title">Share Document</div>
            <div className="input-group">
              <label className="input-label">Email address</label>
              <input
                className="input"
                type="email"
                placeholder="Enter email address..."
                value={shareEmail}
                onChange={(e) => setShareEmail(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleShare(); }}
              />
            </div>
            <div className="input-group">
              <label className="input-label">Permission</label>
              <select className="select" value={sharePermission} onChange={(e) => setSharePermission(e.target.value)}>
                <option value="viewer">Viewer — Can view only</option>
                <option value="editor">Editor — Can edit</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost" onClick={() => setShowShare(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleShare} disabled={shareLoading || !shareEmail.trim()}>
                {shareLoading ? 'Sharing...' : 'Share'}
              </button>
            </div>

            {/* Current shares list */}
            {shares.length > 0 && (
              <div className="share-list">
                <div className="input-label" style={{ marginBottom: '0.5rem' }}>People with access</div>
                {shares.map((share) => (
                  <div key={share.id} className="share-item">
                    <div className="share-user-info">
                      <div className="header-user-avatar" style={{ width: 28, height: 28, fontSize: '0.7rem' }}>
                        {share.user.name.charAt(0)}
                      </div>
                      <div>
                        <div className="share-user-name">{share.user.name}</div>
                        <div className="share-user-email">{share.user.email}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span className={`share-permission-badge badge-${share.permission}`}>
                        {share.permission}
                      </span>
                      {share.user.id !== currentUserId && (
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleRemoveShare(share.id)}
                          style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="toast-container">
          <div className={`toast toast-${toast.type}`}>{toast.message}</div>
        </div>
      )}
    </div>
  );
}
