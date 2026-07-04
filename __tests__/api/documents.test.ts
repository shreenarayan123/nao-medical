/**
 * @jest-environment node
 */

const BASE_URL = 'http://localhost:3000';

describe('Document API', () => {
  let testDocId: string;

  it('should return 401 for unauthenticated requests to /api/documents', async () => {
    const res = await fetch(`${BASE_URL}/api/documents`);
    const data = await res.json();
    expect(res.status).toBe(401);
    expect(data.error).toBeDefined();
  });

  it('should list users via /api/users', async () => {
    const res = await fetch(`${BASE_URL}/api/users`);
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(Array.isArray(data.users)).toBe(true);
    expect(data.users.length).toBeGreaterThan(0);
    expect(data.users[0]).toHaveProperty('name');
    expect(data.users[0]).toHaveProperty('email');
  });

  it('should reject login with invalid user id', async () => {
    const res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: 'nonexistent-id' }),
    });
    expect(res.status).toBe(404);
  });

  it('should login successfully with valid user id', async () => {
    // First get a valid user
    const usersRes = await fetch(`${BASE_URL}/api/users`);
    const usersData = await usersRes.json();
    const user = usersData.users[0];

    const res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: user.id }),
    });
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.user.id).toBe(user.id);
  });

  it('should reject file upload with unsupported type', async () => {
    // Get cookies from login
    const usersRes = await fetch(`${BASE_URL}/api/users`);
    const usersData = await usersRes.json();
    const user = usersData.users[0];

    // Login to get cookie
    const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: user.id }),
    });
    const cookies = loginRes.headers.get('set-cookie') || '';

    // Attempt to upload a .pdf
    const formData = new FormData();
    const blob = new Blob(['test content'], { type: 'application/pdf' });
    formData.append('file', blob, 'test.pdf');

    const res = await fetch(`${BASE_URL}/api/upload`, {
      method: 'POST',
      headers: { Cookie: cookies },
      body: formData,
    });
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toContain('Unsupported file type');
  });
});
