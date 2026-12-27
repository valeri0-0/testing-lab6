import { APIRequestContext, expect } from '@playwright/test';

const API = 'https://testing.mtuci.tech/api/v1';

export async function resetWorkspace(request: APIRequestContext) {
    // Авторизация через API
    const login = await request.post(`${API}/auth/login`, {
        data: {
            username: process.env.STUD_NAME!,
            group: process.env.STUD_GROUP!
        }
    });

    expect(login.status()).toBe(200);

    const { access_token } = await login.json();

    // Восстановление исходного состояния
    const reset = await request.post(`${API}/workspace/reset`, {
        headers: {
            Authorization: `Bearer ${access_token}`
        },
        data: {
            confirm: true
        }
    });

    expect(reset.status()).toBe(204);
}