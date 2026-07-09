require('./setup');
const request = require('supertest');
const app = require('../src/app');

let accessToken;

beforeAll(async () => {
  //Se crea un usuario que será utilizado durante todas las pruebas
  await request(app).post('/register').send({
    fullName: 'Feed Usuario',
    email: 'feed@example.com',
    username: 'feed_user',
    password: 'Password123',
  });

  const loginRes = await request(app).post('/login').send({
    //Se inicia sesión para obtener un token de autenticación
    username: 'feed_user',
    password: 'Password123',
  });

  accessToken = loginRes.body.access_token;
});


//Agrupa todas las pruebas relacionadas con la consulta de comentarios
describe('GET /feed', () => {
  it('200 - lista comentarios con datos correctos', async () => {
    const res = await request(app).get('/feed').set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('comments');
    expect(Array.isArray(res.body.comments)).toBe(true);
  });

  it('403 - rechaza acceso sin cabecera Authorization', async () => {
    const res = await request(app).get('/feed');
    expect(res.status).toBe(403);
  });

  it('401 - rechaza token inválido', async () => {
    const res = await request(app).get('/feed').set('Authorization', 'Bearer token_invalido');
    expect(res.status).toBe(401);
  });
});

//Agrupa las pruebas relacionadas con la creación de comentarios
describe('POST /feed', () => {
  it('200 - crea un comentario con datos correctos', async () => {
    const res = await request(app)
      .post('/feed')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ content: 'Este es un comentario de prueba' });

    expect(res.status).toBe(200);
    expect(res.body.comment).toHaveProperty('content', 'Este es un comentario de prueba');
  });

  it('403 - rechaza acceso sin cabecera Authorization', async () => {
    const res = await request(app).post('/feed').send({ content: 'Sin auth' });
    expect(res.status).toBe(403);
  });

  it('401 - rechaza token inválido', async () => {
    const res = await request(app)
      .post('/feed')
      .set('Authorization', 'Bearer token_invalido')
      .send({ content: 'Token invalido' });
    expect(res.status).toBe(401);
  });
});
