require('./setup');
const request = require('supertest');
const app = require('../src/app');

let accessToken;

beforeAll(async () => {
  await request(app).post('/register').send({
    fullName: 'Perfil Usuario',
    email: 'perfil@example.com',
    username: 'perfil_user',
    password: 'Password123',
  });

  const loginRes = await request(app).post('/login').send({
    username: 'perfil_user',
    password: 'Password123',
  });

  accessToken = loginRes.body.access_token;
});

describe('GET /me', () => {
  it('200 - devuelve el perfil del usuario autenticado', async () => {
    const res = await request(app).get('/me').set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.user).toHaveProperty('username', 'perfil_user');
    expect(res.body.user).not.toHaveProperty('passwordHash');
  });

  it('400 - rechaza acceso sin cabecera Authorization', async () => {
    const res = await request(app).get('/me');
    expect(res.status).toBe(400);
  });

  it('401 - rechaza token inválido', async () => {
    const res = await request(app).get('/me').set('Authorization', 'Bearer token_invalido');
    expect(res.status).toBe(401);
  });
});

describe('POST /change-password', () => {
  it('200 - cambia la contraseña con datos correctos', async () => {
    const res = await request(app)
      .post('/change-password')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ currentPassword: 'Password123', newPassword: 'NewPassword456' });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('message');
  });

  it('403 - rechaza acceso sin cabecera Authorization', async () => {
    const res = await request(app)
      .post('/change-password')
      .send({ currentPassword: 'a', newPassword: 'NewPassword456' });

    expect(res.status).toBe(403);
  });

  it('401 - rechaza token inválido', async () => {
    const res = await request(app)
      .post('/change-password')
      .set('Authorization', 'Bearer token_invalido')
      .send({ currentPassword: 'a', newPassword: 'NewPassword456' });

    expect(res.status).toBe(401);
  });
});
