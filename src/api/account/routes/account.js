'use strict';

module.exports={
    type:'content-api',
    routes:[
        {
            method:"PUT",
            path:"/account/me",
            handler:"account.update",
            config:{
                policies:['global::is-authenticated']
            }
        }
    ]
}