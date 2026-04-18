module.exports = {
  input: {
    // Graph input sources for wings-api
    openapi: './openapi.yaml',        // OpenAPI spec at repo root
    codebase: './src',                // Backend codebase
    server: './routes',               // Express routes
    database: './models'              // Sequelize models
  },
  output: {
    format: ['svg', 'json', 'html'],
    directory: './docs/graphs'
  },
  graphs: {
    apiEndpoints: true,               // Generate API endpoint graph
    codeStructure: true,              // Generate code dependency graph
    dataFlow: true,                   // Generate data flow diagrams
    databaseSchema: true              // Generate DB schema visualization
  }
};
