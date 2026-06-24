'use strict';

module.exports = (plugin) => {
  // Add custom route
  plugin.routes['content-api'].routes.push({
    method: 'POST',
    path: '/auth/google-mobile',
    handler: 'auth.googleMobile',
    config: {
      auth: false, // public route
      prefix: '',  // prevent /users-permissions prefix
      description: 'Custom Google Sign-Up and Sign-In for Mobile Apps',
      tag: {
        plugin: 'users-permissions',
        name: 'Auth',
      },
    },
  });

  // Wrap the auth controller factory to add custom handler
  const originalAuthControllerFactory = plugin.controllers.auth;
  
  plugin.controllers.auth = (contexts) => {
    // Contexts contains strapi: contexts.strapi
    const originalController = originalAuthControllerFactory(contexts);
    const { strapi } = contexts;

    originalController.googleMobile = async (ctx) => {
      const { idToken, accessToken } = ctx.request.body || {};

      if (!idToken && !accessToken) {
        return ctx.badRequest('idToken or accessToken is required');
      }

      try {
        let email;
        let name;

        // Verify Google token
        if (idToken) {
          const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${idToken}`);
          if (!response.ok) {
            return ctx.badRequest('Invalid Google ID Token');
          }
          const data = await response.json();
          email = data.email;
          name = data.name || data.email.split('@')[0];
        } else {
          const response = await fetch(`https://www.googleapis.com/oauth2/v3/userinfo?access_token=${accessToken}`);
          if (!response.ok) {
            return ctx.badRequest('Invalid Google Access Token');
          }
          const data = await response.json();
          email = data.email;
          name = data.name || data.email.split('@')[0];
        }

        if (!email) {
          return ctx.badRequest('Could not retrieve email from Google token');
        }

        // Check if user already exists
        let user = await strapi.documents('plugin::users-permissions.user').findFirst({
          filters: { email: email.toLowerCase() },
        });

        if (user) {
          if (user.blocked) {
            return ctx.forbidden('Your account has been blocked.');
          }
        } else {
          // Create user if not exists
          const authenticatedRole = await strapi.documents('plugin::users-permissions.role').findFirst({
            filters: { type: 'authenticated' },
          });

          if (!authenticatedRole) {
            throw new Error('Default role for authenticated users not found.');
          }

          const baseUsername = email.split('@')[0];
          const randomString = Math.random().toString(36).substring(2, 7);
          const username = `${baseUsername}_${randomString}`;

          user = await strapi.documents('plugin::users-permissions.user').create({
            data: {
              username,
              email: email.toLowerCase(),
              name: name,
              provider: 'google',
              confirmed: true,
              blocked: false,
              role: authenticatedRole.documentId || authenticatedRole.id,
            },
          });
        }

        // Issue JWT
        const jwt = strapi.plugin('users-permissions').service('jwt').issue({
          id: user.id || user.documentId,
        });

        ctx.send({
          jwt,
          user: {
            id: user.id || user.documentId,
            documentId: user.documentId,
            username: user.username,
            email: user.email,
            name: user.name,
            confirmed: user.confirmed,
            blocked: user.blocked,
          },
        });

      } catch (error) {
        strapi.log.error(error);
        return ctx.badRequest(error.message || 'An error occurred during Google authentication');
      }
    };

    return originalController;
  };

  return plugin;
};
