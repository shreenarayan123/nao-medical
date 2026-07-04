'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  id: string;
  name: string;
  email: string;
}

export default function LoginPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [loggingIn, setLoggingIn] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    // Check if already logged in
    fetch('/api/auth/login')
      .then((res) => res.json())
      .then((data) => {
        if (data.user) {
          router.push('/dashboard');
          return;
        }
        // Fetch available users
        return fetch('/api/users')
          .then((res) => res.json())
          .then((data) => setUsers(data.users || []));
      })
      .finally(() => setLoading(false));
  }, [router]);

  const handleLogin = async (userId: string) => {
    setLoggingIn(userId);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });
      if (res.ok) {
        router.push('/dashboard');
      }
    } catch {
      setLoggingIn(null);
    }
  };

  if (loading) {
    return (
      <div className="login-page">
        <div className="loader">
          <div className="spinner" />
        </div>
      </div>
    );
  }

  return (
    <div className="login-page">
      <div className="login-logo">DocFlow</div>
      <p className="login-subtitle">Collaborative document editing, simplified.</p>
      <p className="login-label">Choose a user to continue</p>
      <div className="user-grid">
        {users.map((user, index) => (
          <button
            key={user.id}
            className="user-card"
            onClick={() => handleLogin(user.id)}
            disabled={loggingIn !== null}
            style={{ opacity: loggingIn && loggingIn !== user.id ? 0.5 : 1 }}
          >
            <div className={`user-avatar avatar-${index + 1}`}>
              {user.name.charAt(0)}
            </div>
            <span className="user-card-name">{user.name}</span>
            <span className="user-card-email">{user.email}</span>
            {loggingIn === user.id && <div className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} />}
          </button>
        ))}
      </div>
    </div>
  );
}
