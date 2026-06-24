'use strict';

module.exports = async (ctx) => {
    const user = ctx.state.user;
    if(!user){
        return ctx.unauthorized('Anda harus login')
    }

    return true;
}