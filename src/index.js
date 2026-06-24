'use strict';

module.exports = {
  /**
   * An asynchronous register function that runs before
   * your application is initialized.
   *
   * This gives you an opportunity to extend code.
   */
  register(/*{ strapi }*/) {},

  /**
   * An asynchronous bootstrap function that runs before
   * your application gets started.
   *
   * This gives you an opportunity to set up your data model,
   * run jobs, or perform some special logic.
   */
  async bootstrap({ strapi }) {
    if (strapi.plugin('documentation')) {
      const overrideService = strapi.plugin('documentation').service('override');
      console.log('--- Bootstrap initial registeredOverrides count:', overrideService.registeredOverrides.length);
      
      // Register custom override in bootstrap phase
      overrideService.registerOverride({
        paths: {
          '/auth/google-mobile': {
            post: {
              summary: 'Google Sign-Up and Sign-In',
              description: 'Authenticate a user using a Google ID Token or Access Token. If the user does not exist, a new user account is created.',
              tags: ['Users-Permissions - Auth'],
              requestBody: {
                required: true,
                content: {
                  'application/json': {
                    schema: {
                      type: 'object',
                      properties: {
                        idToken: {
                          type: 'string',
                          description: 'The Google ID Token received from Google Sign-In on mobile.'
                        },
                        accessToken: {
                          type: 'string',
                          description: 'The Google Access Token received from Google Sign-In on mobile (alternative to idToken).'
                        }
                      }
                    }
                  }
                }
              },
              responses: {
                200: {
                  description: 'Successful authentication',
                  content: {
                    'application/json': {
                      schema: {
                        type: 'object',
                        properties: {
                          jwt: {
                            type: 'string',
                            description: 'Strapi JWT token to use for authenticated requests.'
                          },
                          user: {
                            type: 'object',
                            properties: {
                              id: { type: 'integer' },
                              documentId: { type: 'string' },
                              username: { type: 'string' },
                              email: { type: 'string' },
                              name: { type: 'string' },
                              confirmed: { type: 'boolean' },
                              blocked: { type: 'boolean' }
                            }
                          }
                        }
                      }
                    }
                  }
                },
                400: {
                  description: 'Bad Request'
                }
              }
            }
          }
        }
      });
      
      console.log('--- Registering manual override in bootstrap. Count now:', overrideService.registeredOverrides.length);
      console.log('--- Registered Overrides Content:', JSON.stringify(overrideService.registeredOverrides, null, 2));
      
      // Regenerate the doc
      try {
        await strapi.plugin('documentation').service('documentation').generateFullDoc();
        console.log('--- Manual doc generation in bootstrap completed successfully! ---');
      } catch (err) {
        console.error('Manual doc generation failed:', err);
      }
    }
  },
};
