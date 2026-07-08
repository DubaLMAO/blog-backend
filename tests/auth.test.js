require('./setup');
const request = require('supertest');
const app = require('../src/app');

describe('POST /register', () => {
  it('201 - registra correctamente con todos los datos válidos', async () => {
    const res = await request(app).post('/register').send({
      fullName: 'Jesus Mora',
      email: 'jesus.mora@example.com',
      username: 'chucho_mora',
      password: 'Password123',
    });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('redirect', '/login');
  });

  it('400 - rechaza datos inválidos (nombre con números)', async () => {
    const res = await request(app).post('/register').send({
      fullName: 'Jesus123',
      email: 'jesus2@example.com',
      username: 'jesus2',
      password: 'Password123',
    });

    expect(res.status).toBe(400);
  });

  it('400 - rechaza correo sin estructura válida', async () => {
    const res = await request(app).post('/register').send({
      fullName: 'Eduth Echeverria',
      email: 'no-es-un-correo',
      username: 'eduth_e',
      password: 'Password123',
    });

    expect(res.status).toBe(400);
  });

  it('400 - rechaza cuando faltan datos', async () => {
    const res = await request(app).post('/register').send({
      email: 'incompleto@example.com',
    });

    expect(res.status).toBe(400);
  });
});

describe('POST /login', () => {
  beforeAll(async () => {
    await request(app).post('/register').send({
      fullName: 'Login User',
      email: 'login.user@example.com',
      username: 'login_user',
      password: 'Password123',
    });
  });

  it('200 - accede con credenciales correctas y devuelve token_type, expiration, access_token', async () => {
    const res = await request(app).post('/login').send({
      username: 'login_user',
      password: 'Password123',
    });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token_type', 'Bearer');
    expect(res.body).toHaveProperty('expiration');
    expect(res.body).toHaveProperty('access_token');
  });

  it('401 - rechaza credenciales erróneas', async () => {
    const res = await request(app).post('/login').send({
      username: 'login_user',
      password: 'WrongPassword',
    });

    expect(res.status).toBe(401);
  });

  it('400 - rechaza acceso sin usuario ni contraseña', async () => {
    const res = await request(app).post('/login').send({});
    expect(res.status).toBe(400);
  });

  it('400 - rechaza acceso sin contraseña', async () => {
    const res = await request(app).post('/login').send({ username: 'login_user' });
    expect(res.status).toBe(400);
  });

  it('400 - rechaza acceso sin usuario', async () => {
    const res = await request(app).post('/login').send({ password: 'Password123' });
    expect(res.status).toBe(400);
  });
});
