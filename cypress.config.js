const { defineConfig } = require("cypress");
const fs = require("fs");

module.exports = defineConfig({
  e2e: {
    baseUrl: "https://api.dev.manovarconnect.com/access",
    defaultCommandTimeout: 90000,
    requestTimeout: 90000,
    setupNodeEvents(on, config) {
      on("task", {
        updateTestPin(data) {
          const filePath = "cypress/fixtures/testData.json";
          fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
          return null;
        }
      });
    }
  },
  env: {
    // permissionService: "https://ib-permission-service-dev-1031937752599.us-central1.run.app",
    // auditLogService: "https://ib-audit-log-dev-1031937752599.us-central1.run.app",
    // userService: "https://bz-corporate-ib-user-1031937752599.us-central1.run.app",
    "adminManagement": "https://api.dev.manovarconnect.com/admin",
    "ConfigurationManagement": "https://api.dev.manovarconnect.com/configuration",
    "accessManagement": "https://api.dev.manovarconnect.com/access",
    "AuditLogManagement": "https://api.dev.manovarconnect.com/auditlog",
    "formsManagement": "https://api.dev.manovarconnect.com/forms",
    "assetsManagement": "https://api.dev.manovarconnect.com/assets",
    "objectIdManagement": "https://api.dev.manovarconnect.com/objectIds",
    "documentManagement": "https://api.dev.manovarconnect.com/documents",

  }
});