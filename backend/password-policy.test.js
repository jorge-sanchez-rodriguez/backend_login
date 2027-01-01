import test from 'node:test';
import assert from 'node:assert/strict';
import { Auth } from './src/models/Auth.js';
import authService, { InvalidRegistrationError } from './src/services/auth.service.js';

test('registration requires each password category without changing login validation', async (t) => {
    const exists = t.mock.method(Auth, 'exists', async () => null);
    t.mock.method(Auth.prototype, 'save', async function () { return this; });
    const email = 'user@example.com';

    for (const password of ['Ab1!', 'abcdefgh1!', 'ABCDEFGH1!', 'Abcdefgh!!', 'Abcdefgh12', 'Abcdefg1 ']) {
        await assert.rejects(authService.register({ email, password }), InvalidRegistrationError);
    }
    assert.equal(exists.mock.callCount(), 0);

    const user = await authService.register({ email, password: 'Contraseña1!' });
    assert.equal(user.email, email);
    assert.equal(exists.mock.callCount(), 1);
});
