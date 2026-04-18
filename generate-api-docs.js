#!/usr/bin/env node

const yaml = require('js-yaml');
const fs = require('fs');
const path = require('path');

console.log('📖 Generating API documentation from OpenAPI spec...\n');

try {
  // Parse openapi.yaml
  const spec = yaml.load(fs.readFileSync('./openapi.yaml', 'utf8'));

  // Create docs/02-API-Documentation if it doesn't exist
  const apiDocDir = path.join('./docs/02-API-Documentation');
  if (!fs.existsSync(apiDocDir)) {
    fs.mkdirSync(apiDocDir, { recursive: true });
  }

  // Group endpoints by tag
  const endpointsByTag = {};

  // Iterate through paths and group by tags
  Object.entries(spec.paths).forEach(([path, methods]) => {
    Object.entries(methods).forEach(([method, details]) => {
      if (!details.tags || details.tags.length === 0) return;

      details.tags.forEach(tag => {
        if (!endpointsByTag[tag]) {
          endpointsByTag[tag] = [];
        }

        endpointsByTag[tag].push({
          path,
          method: method.toUpperCase(),
          summary: details.summary || '',
          description: details.description || '',
          parameters: details.parameters || [],
          requestBody: details.requestBody,
          responses: details.responses || {}
        });
      });
    });
  });

  // Get tag descriptions from spec.tags
  const tagDescriptions = {};
  if (spec.tags) {
    spec.tags.forEach(tag => {
      tagDescriptions[tag.name] = tag.description || '';
    });
  }

  // Generate markdown files for each tag
  Object.entries(endpointsByTag).forEach(([tag, endpoints]) => {
    const filename = `endpoints-${tag.toLowerCase().replace(/\s+/g, '-')}.md`;
    const filepath = path.join(apiDocDir, filename);

    const tagDescription = tagDescriptions[tag] || '';
    const lines = [
      `# ${tag}`,
      '',
      tagDescription,
      ''
    ];

    endpoints.forEach(endpoint => {
      lines.push(`## ${endpoint.method} ${endpoint.path}`);
      lines.push('');

      if (endpoint.summary) {
        lines.push(`**Summary:** ${endpoint.summary}`);
        lines.push('');
      }

      if (endpoint.description) {
        lines.push(`${endpoint.description}`);
        lines.push('');
      }

      if (endpoint.parameters && endpoint.parameters.length > 0) {
        lines.push('### Parameters');
        lines.push('');
        endpoint.parameters.forEach(param => {
          const required = param.required ? '(required)' : '(optional)';
          lines.push(`- **${param.name}** ${required} - ${param.description || 'No description'}`);
        });
        lines.push('');
      }

      if (endpoint.requestBody) {
        lines.push('### Request Body');
        lines.push('');
        lines.push('```json');
        lines.push('{}');
        lines.push('```');
        lines.push('');
      }

      if (endpoint.responses && Object.keys(endpoint.responses).length > 0) {
        lines.push('### Responses');
        lines.push('');
        Object.entries(endpoint.responses).forEach(([status, response]) => {
          lines.push(`- **${status}**: ${response.description || 'No description'}`);
        });
        lines.push('');
      }

      lines.push('---');
      lines.push('');
    });

    const content = lines.join('\n');
    fs.writeFileSync(filepath, content);
    console.log(`✅ Generated ${filename}`);
  });

  // Create API overview file if it doesn't exist
  const overviewPath = path.join(apiDocDir, 'API-Overview.md');
  if (!fs.existsSync(overviewPath)) {
    const overview = `# API Overview

## Base URL

\`\`\`
${spec.servers && spec.servers[0] ? spec.servers[0].url : 'http://localhost:3000'}
\`\`\`

## Version

\`\`\`
${spec.info.version}
\`\`\`

## Introduction

${spec.info.description || 'API Documentation'}

## Available Endpoints

| Category | Description |
|----------|-------------|
${Object.entries(endpointsByTag).map(([tag, _]) => {
  const desc = tagDescriptions[tag] || 'No description';
  return `| [${tag}](./endpoints-${tag.toLowerCase().replace(/\s+/g, '-')}.md) | ${desc} |`;
}).join('\n')}

## Authentication

See [[Authentication]] for more information on API authentication mechanisms.

## Error Handling

See [[Error-Codes]] for a complete list of error responses.

---

*Last generated: ${new Date().toISOString()}*
`;
    fs.writeFileSync(overviewPath, overview);
    console.log(`✅ Generated API-Overview.md`);
  }

  console.log(`\n📚 API documentation generated successfully!`);
  console.log(`📁 Files created in: ${path.resolve(apiDocDir)}`);

} catch (error) {
  console.error('❌ Error generating API documentation:', error.message);
  process.exit(1);
}
