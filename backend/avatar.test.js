import test from 'node:test';
import assert from 'node:assert/strict';
import cookieParser from 'cookie-parser';
import express from 'express';
import jwt from 'jsonwebtoken';
import { Auth } from './src/models/Auth.js';
import { UserProfile } from './src/models/UserProfile.js';
import userProfileRouter from './src/routes/userProfile.routes.js';

const accountId = '507f1f77bcf86cd799439011';
const otherAccountId = '507f1f77bcf86cd799439013';
const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/l9sAAAAASUVORK5CYII=',
    'base64',
);
const profileData = {
    auth: accountId, name: 'Ana', surname: 'Pérez', birthDate: '1990-01-01', salary: 1000,
};

test('profile creation stores an optional avatar and serves it only to its owner', async (t) => {
    const previousSecret = process.env.JWT_SECRET;
    process.env.JWT_SECRET = 'avatar-test-secret';
    t.after(() => {
        if (previousSecret === undefined) delete process.env.JWT_SECRET;
        else process.env.JWT_SECRET = previousSecret;
    });

    let saved;
    t.mock.method(Auth, 'exists', async () => ({ _id: accountId }));
    t.mock.method(UserProfile.prototype, 'save', async function () {
        await this.validate();
        saved = this;
        return this;
    });
    t.mock.method(UserProfile, 'findOne', (filter) => ({
        select: async () => saved && String(saved._id) === filter._id && String(saved.auth) === filter.auth
            ? saved : null,
    }));

    const app = express();
    app.use(express.json(), cookieParser());
    app.use('/users', userProfileRouter);
    const server = await new Promise((resolve) => {
        const listening = app.listen(0, '127.0.0.1', () => resolve(listening));
    });
    t.after(() => new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve())));
    const url = `http://127.0.0.1:${server.address().port}/users`;
    const headers = (id) => ({
        Cookie: `token=${jwt.sign({}, process.env.JWT_SECRET, { subject: id, expiresIn: '15m' })}`,
    });
    const multipart = (bytes, data = profileData, type = 'image/png') => {
        const form = new FormData();
        form.append('profile', JSON.stringify(data));
        form.append('avatar', new Blob([bytes], { type }), 'avatar.png');
        return form;
    };

    const noAvatar = await fetch(url, {
        method: 'POST',
        headers: { ...headers(accountId), 'Content-Type': 'application/json' },
        body: JSON.stringify(profileData),
    });
    assert.equal(noAvatar.status, 201);
    assert.equal((await fetch(`${url}/${saved.id}/avatar`, { headers: headers(accountId) })).status, 404);

    const created = await fetch(url, { method: 'POST', headers: headers(accountId), body: multipart(png) });
    assert.equal(created.status, 201);
    const response = await created.json();
    assert.equal(response.profile.avatarImage, undefined);
    assert.deepEqual(Buffer.from(saved.avatarImage.data), png);
    assert.equal(saved.avatarImage.contentType, 'image/png');

    const avatarUrl = `${url}/${saved.id}/avatar`;
    assert.equal((await fetch(avatarUrl)).status, 401);
    assert.equal((await fetch(avatarUrl, { headers: headers(otherAccountId) })).status, 404);
    const avatar = await fetch(avatarUrl, { headers: headers(accountId) });
    assert.equal(avatar.status, 200);
    assert.match(avatar.headers.get('content-type'), /^image\/png/);
    assert.equal(avatar.headers.get('cache-control'), 'private, no-store');
    assert.deepEqual(Buffer.from(await avatar.arrayBuffer()), png);

    assert.equal((await fetch(url, {
        method: 'POST', headers: headers(accountId), body: multipart(Buffer.from('not an image')),
    })).status, 400);
    const largestAllowed = Buffer.alloc(1024 * 1024);
    png.copy(largestAllowed);
    assert.equal((await fetch(url, {
        method: 'POST', headers: headers(accountId), body: multipart(largestAllowed),
    })).status, 201);
    assert.equal((await fetch(url, {
        method: 'POST', headers: headers(accountId), body: multipart(Buffer.alloc(1024 * 1024 + 1)),
    })).status, 413);
    assert.equal((await fetch(url, {
        method: 'POST', headers: headers(accountId), body: multipart(png, { ...profileData, auth: otherAccountId }),
    })).status, 403);
});
