'use strict';

module.exports = {
    // PUT /api/account/me (update diri sendiri)
    async update(ctx) {
        const user = ctx.state.user;
        if (!user) return ctx.unauthorized("Anda harus login");

        const payload = ctx.request.body || {};

        //filter payload yang dibolehkan untuk diproses
        const allowed = ['username', 'name', 'email', 'birthDate', 'password'];
        const data = {};

        for (const key of allowed) {
            if (Object.prototype.hasOwnProperty.call(payload, key)) {
                data[key] = payload[key];
            }
        }

        // Validasi email
        if (Object.prototype.hasOwnProperty.call(data, 'email')) {
            const email = String(data.email).trim();
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                return ctx.badRequest("Email Tidak Valid");
            }
        }

        const update = await strapi.entityService.update(
            'plugin::users-permissions.user',
            user.id,
            { data }
        )

        console.log(update);

        //response selain password
        const {password, resetPasswordToken, ...safeResponse} = update;
        ctx.body = safeResponse;
    }
}