var thisCtxState;
var thisCtxStateUser;

export default {
    beforeCreate(event) {
        const ctx = strapi.requestContext.get();
        thisCtxState = ctx?.state;
        thisCtxStateUser = thisCtxState?.user;

        // Super Admin, tanpa menggunakan id jwt token
        const isSuperAdmin =
            ctx?.state?.user?.roles &&
            Array.isArray(ctx.state.user.roles) &&
            ctx.state.user.length > 0 &&
            ctx.state.user.roles[0].name == 'Super Admin';

        if(isSuperAdmin){
            strapi.log.info("Akses oleh Super Admin")
            return;
        }
        
        // dapatkan id dari jwt token
        if(ctx?.state?.user){
            const loggedInUserId = ctx.state.user.id;
            event.params.data.userId = loggedInUserId;
        }else{
            strapi.log.info("User tidak ditemukan")
        }
    }
}