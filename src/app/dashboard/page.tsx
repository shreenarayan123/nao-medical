'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';

interface DocumentItem {
  id: string;
  title: string;
  updatedAt: string;
  createdAt: string;
  owner: { id: string; name: string; email: string };
  shareCount?: number;
  permission?: string;
}

interface User {
  id: string;
  name: string;
  email: string;
}

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [owned, setOwned] = useState<DocumentItem[]>([]);
  const [shared, setShared] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragover, setDragover] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: string } | null>(null);
  const router = useRouter();

  const showToast = (message: string, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchData = useCallback(async () => {
    try {
      const [authRes, docsRes] = await Promise.all([
        fetch('/api/auth/login'),
        fetch('/api/documents'),
      ]);

      const authData = await authRes.json();
      if (!authData.user) {
        router.push('/');
        return;
      }
      setUser(authData.user);

      const docsData = await docsRes.json();
      setOwned(docsData.owned || []);
      setShared(docsData.shared || []);
    } catch {
      router.push('/');
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleNew = async () => {
    try {
      const res = await fetch('/api/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Untitled Document' }),
      });
      const data = await res.json();
      if (data.document) {
        router.push(`/documents/${data.document.id}`);
      }
    } catch {
      showToast('Failed to create document', 'error');
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
  };

  const handleDelete = async (e: React.MouseEvent, docId: string) => {
    e.stopPropagation();
    e.preventDefault();
    if (!confirm('Delete this document? This cannot be undone.')) return;
    try {
      await fetch(`/api/documents/${docId}`, { method: 'DELETE' });
      showToast('Document deleted');
      fetchData();
    } catch {
      showToast('Failed to delete', 'error');
    }
  };

  const handleFileUpload = async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (res.ok && data.document) {
        showToast(`"${data.document.title}" imported successfully`);
        setShowUpload(false);
        router.push(`/documents/${data.document.id}`);
      } else {
        showToast(data.error || 'Upload failed', 'error');
      }
    } catch {
      showToast('Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragover(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileUpload(file);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileUpload(file);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="dashboard">
        <div className="loader"><div className="spinner" /></div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <span className="dashboard-brand">DocFlow</span>
        <div className="header-right">
          <div className="header-user">
            <div className="header-user-avatar">{user?.name?.charAt(0)}</div>
            <span>{user?.name}</span>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </header>

      <main className="dashboard-content">
        <div className="dashboard-actions">
          <button className="btn btn-primary" onClick={handleNew}>
            ✚ New Document
          </button>
          <button className="btn btn-secondary" onClick={() => setShowUpload(true)}>
            ↑ Upload File
          </button>
        </div>

        {/* My Documents */}
        <div className="section-title">
          My Documents <span className="count">{owned.length}</span>
        </div>
        {owned.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📄</div>
            <p className="empty-state-text">No documents yet. Create your first one!</p>
          </div>
        ) : (
          <div className="doc-grid">
            {owned.map((doc) => (
              <a
                key={doc.id}
                href={`/documents/${doc.id}`}
                className="doc-card"
                onClick={(e) => { e.preventDefault(); router.push(`/documents/${doc.id}`); }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <span className="doc-card-title" style={{ flex: 1 }}>{doc.title}</span>
                  <button
                    className="btn btn-ghost btn-sm delete-btn"
                    onClick={(e) => handleDelete(e, doc.id)}
                    title="Delete document"
                    style={{ marginLeft: '0.5rem', fontSize: '0.9rem', padding: '0.2rem 0.4rem' }}
                  >
                    🗑
                  </button>
                </div>
                <div className="doc-card-meta">
                  <span>{formatDate(doc.updatedAt)}</span>
                  <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                    <span className="doc-card-badge badge-owner">Owner</span>
                    {(doc.shareCount ?? 0) > 0 && (
                      <span className="badge-shared">{doc.shareCount} shared</span>
                    )}
                  </div>
                </div>
              </a>
            ))}
          </div>
        )}

        {/* Shared with Me */}
        <div className="section-title">
          Shared with Me <span className="count">{shared.length}</span>
        </div>
        {shared.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🤝</div>
            <p className="empty-state-text">No shared documents yet.</p>
          </div>
        ) : (
          <div className="doc-grid">
            {shared.map((doc) => (
              <a
                key={doc.id}
                href={`/documents/${doc.id}`}
                className="doc-card"
                onClick={(e) => { e.preventDefault(); router.push(`/documents/${doc.id}`); }}
              >
                <span className="doc-card-title">{doc.title}</span>
                <div className="doc-card-meta">
                  <span>{formatDate(doc.updatedAt)}</span>
                  <span className={`doc-card-badge badge-${doc.permission}`}>
                    {doc.permission}
                  </span>
                </div>
                <span className="doc-card-owner">by {doc.owner.name}</span>
              </a>
            ))}
          </div>
        )}
      </main>

      {/* Upload Modal */}
      {showUpload && (
        <div className="modal-overlay" onClick={() => setShowUpload(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-title">Upload a File</div>
            <div
              className={`upload-zone ${dragover ? 'dragover' : ''}`}
              onDragOver={(e) => { e.preventDefault(); setDragover(true); }}
              onDragLeave={() => setDragover(false)}
              onDrop={handleDrop}
              onClick={() => document.getElementById('file-input')?.click()}
            >
              <div className="upload-icon">📁</div>
              <p className="upload-text">
                {uploading ? 'Processing file...' : 'Drop a file here or click to browse'}
              </p>
              <p className="upload-hint">Supported: .txt, .md, .docx</p>
              {uploading && <div className="spinner" style={{ margin: '1rem auto', width: 24, height: 24 }} />}
            </div>
            <input
              id="file-input"
              type="file"
              accept=".txt,.md,.docx"
              onChange={handleFileInput}
              style={{ display: 'none' }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
              <button className="btn btn-ghost" onClick={() => setShowUpload(false)}>Cancel</button>
            </div>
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
