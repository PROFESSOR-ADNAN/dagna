export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Dagna Online Judge & Contest Platform API (ዳኛ)',
    version: '1.0.0',
    description:
      'Production-grade High-Concurreny Online Judge and ICPC/Codeforces Contest Platform with Ethiopian FinTech (Chapa, AfroMessage) and Linux cgroups v2 sandbox evaluation.',
    contact: {
      name: 'Adnan (Lead Engineer)',
      url: 'https://github.com/PROFESSOR-ADNAN/dagna',
      email: 'iam.professor.adnan@gmail.com',
    },
    license: {
      name: 'MIT',
      url: 'https://opensource.org/licenses/MIT',
    },
  },
  servers: [
    {
      url: 'https://dagna-api.onrender.com/api/v1',
      description: 'Production Render Cloud API',
    },
    {
      url: 'http://localhost:5000/api/v1',
      description: 'Local Development Server',
    },
  ],
  paths: {
    '/status/health': {
      get: {
        summary: 'Platform & Judge Fleet Health Metrics',
        description: 'Returns real-time status of MongoDB, Upstash Redis, Judge queue depth, and memory RSS.',
        responses: {
          200: {
            description: 'System health report',
          },
        },
      },
    },
    '/auth/register': {
      post: {
        summary: 'Register a new contestant account',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['handle', 'displayName', 'email', 'password'],
                properties: {
                  handle: { type: 'string', example: 'tourist' },
                  displayName: { type: 'string', example: 'Gennady Korotkevich' },
                  email: { type: 'string', example: 'gennady@dagna.dev' },
                  password: { type: 'string', example: 'Grandmaster2026!' },
                  phone: { type: 'string', example: '+251911223344' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Account registered successfully' },
        },
      },
    },
    '/auth/demo-login': {
      post: {
        summary: '1-Click Recruiter Demo Persona Switcher',
        description: 'Instant login with full privilege tokens for Admin, Setter, or Contestant without typing credentials.',
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  persona: { type: 'string', enum: ['admin', 'setter', 'contestant'], example: 'admin' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Authenticated demo persona JWT token pair' },
        },
      },
    },
    '/problems': {
      get: {
        summary: 'List public problems with cursor pagination',
        parameters: [
          { name: 'tag', in: 'query', schema: { type: 'string' } },
          { name: 'difficulty', in: 'query', schema: { type: 'integer' } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'Paginated list of problems' },
        },
      },
    },
    '/problems/{slug}': {
      get: {
        summary: 'Get problem details by slug',
        parameters: [
          { name: 'slug', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'Problem statement, samples, limits, and editorial' },
        },
      },
    },
    '/submissions/run-custom': {
      post: {
        summary: 'Ephemeral Sandbox Custom Input Execution',
        description: 'Executes source code in an isolated sandbox with custom stdin and returns stdout/stderr/metrics.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['language', 'source'],
                properties: {
                  problemId: { type: 'string' },
                  language: { type: 'string', enum: ['cpp', 'python', 'javascript', 'rust'] },
                  source: { type: 'string' },
                  stdin: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Sandbox execution output and metrics' },
        },
      },
    },
    '/contests': {
      get: {
        summary: 'List active and past contests',
        responses: {
          200: { description: 'List of contests' },
        },
      },
    },
    '/contests/{id}/standings': {
      get: {
        summary: 'Get ICPC/Codeforces scoreboard standings',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'Contest standings with problem acceptance states and penalties' },
        },
      },
    },
    '/contests/{id}/plagiarism': {
      get: {
        summary: 'Winnowing-based Plagiarism Detection Matrix',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
          { name: 'threshold', in: 'query', schema: { type: 'number', default: 0.65 } },
        ],
        responses: {
          200: { description: 'Pairwise code similarity matrix and flagged pairs' },
        },
      },
    },
    '/payments/chapa/initialize': {
      post: {
        summary: 'Initialize Chapa FinTech payment for contest pass or pro upgrade',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['amount', 'purpose'],
                properties: {
                  amount: { type: 'number', example: 150 },
                  purpose: { type: 'string', example: 'National ICPC Contest Pass' },
                  contestId: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Chapa checkout URL and txRef' },
        },
      },
    },
  },
};

export function renderSwaggerHtml(specUrl: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Dagna API Documentation (ዳኛ)</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5.11.0/swagger-ui.css" />
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>⚖️</text></svg>">
  <style>
    body { margin: 0; background: #0b0f19; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    .topbar { display: none; }
    .swagger-ui { color: #f1f5f9; }
    .swagger-ui .info .title { color: #38bdf8; }
    .swagger-ui .info p, .swagger-ui .info li { color: #94a3b8; }
    .swagger-ui .scheme-container { background: #111827; box-shadow: none; border-bottom: 1px solid #1f2937; }
    .swagger-ui .opblock { border-radius: 8px; box-shadow: none; }
  </style>
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5.11.0/swagger-ui-bundle.js" charset="UTF-8"></script>
  <script src="https://unpkg.com/swagger-ui-dist@5.11.0/swagger-ui-standalone-preset.js" charset="UTF-8"></script>
  <script>
    window.onload = () => {
      window.ui = SwaggerUIBundle({
        url: '${specUrl}',
        dom_id: '#swagger-ui',
        deepLinking: true,
        presets: [
          SwaggerUIBundle.presets.apis,
          SwaggerUIStandalonePreset
        ],
        layout: "BaseLayout"
      });
    };
  </script>
</body>
</html>`;
}
