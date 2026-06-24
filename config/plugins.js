module.exports = ({ env }) => ({
  documentation: {
    enabled: true,
    config: {
      openapi: '3.0.0',
      info: {
        version: '1.0.0',
        title: 'Checkin Lokasi API',
        description: 'API Documentation for Checkin Lokasi App',
      },
      'x-strapi-config': {
        path: '/documentation',
        showGenerateButton: true,
        generateDocOnStart: true,
        mutateDocumentation(draft) {
          draft.paths['/auth/google-mobile'] = {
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
          };
        }
      },
    },
  },
});
