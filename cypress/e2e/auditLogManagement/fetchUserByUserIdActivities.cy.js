describe('Audit Log Management - Fetch User By User Id Activities', () => {
    let authToken;
    let endpoints;
    let customeEndpoint;
    let fakeEndpoints;
    let testData;
    let fakeInvalidAuditId;

    before(() => {
        cy.fixture("endpoints.json").then((data) => {
            endpoints = data;
            customeEndpoint = data.auditId;
            fakeEndpoints = data.fakeauditId;
            fakeInvalidAuditId = data.invalidAuditId;
        });

        cy.fixture("testData.json").then((data) => {
            testData = data;
            cy.loginRequest({ emailAddress: data.emailAddress, password: data.password })
                .then((response) => {
                    expect(response.status).to.eq(200);
                    authToken = response.body.data.accessToken;
                });
        });
    });

    it('should successfully fetch user activities with valid user ID', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('AuditLogManagement')}${customeEndpoint}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            }
        }).then((response) => {
            expect(response.status).to.eq(200);
            expect(response.body).to.have.property('data').that.is.an('object');

            // Validate main data structure
            const data = response.body.data;
            expect(data).to.have.property('id').that.is.a('string').and.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
            expect(data).to.have.property('action').that.is.a('string');
            expect(data).to.have.property('actionSummary').that.is.a('string');
            expect(data).to.have.property('module').that.is.a('string');
            expect(data).to.have.property('publishingService').that.is.a('string');
            expect(data).to.have.property('changesEffected').that.is.an('object');
        });
    });

    it('should validate activity data structure and types', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('AuditLogManagement')}${customeEndpoint}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            }
        }).then((response) => {
            const data = response.body.data;

            // Validate specific field values and formats
            expect(data.id).to.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
            expect(data.action).to.be.oneOf(['Changed', 'Created', 'Deleted', 'Updated']);
            expect(data.module).to.be.oneOf(['GENERAL', 'USER', 'TEAM', 'SYSTEM']);
            expect(data.publishingService).to.be.oneOf(['dotnet', 'nodejs', 'python']);

            // Validate changesEffected structure
            const changes = data.changesEffected;
            expect(changes).to.have.property('affectedModel').that.is.a('string');
            expect(changes).to.have.property('affectedModelId').that.is.a('string').and.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
            expect(changes).to.have.property('valueBefore').that.is.an('object');
        });
    });

    it('should validate valueBefore object structure', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('AuditLogManagement')}${customeEndpoint}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            }
        }).then((response) => {
            const valueBefore = response.body.data.changesEffected.valueBefore;

            // Validate valueBefore properties
            expect(valueBefore).to.have.property('TenantId').that.is.a('string').and.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
            expect(valueBefore).to.have.property('Name').that.is.a('string');
            expect(valueBefore).to.have.property('Code').that.is.a('string');
            expect(valueBefore).to.have.property('Description').that.is.a('string');
            expect(valueBefore).to.have.property('TeamEmail').that.is.a('string').and.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
        });
    });

    it('should handle unauthorized access properly', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('AuditLogManagement')}${customeEndpoint}`,
            headers: {
                Authorization: 'Bearer invalid_token'
            },
            failOnStatusCode: false
        }).then((response) => {
            expect(response.status).to.eq(401);
            expect(response.body).to.have.property('errors').that.is.an('array');
            const error = response.body.errors[0];
            expect(error).to.deep.include({
                status: '401',
                source: { pointer: '/request/authorization' },
                title: 'UNAUTHORIZED',
                detail: 'Authentication is required and has failed or has not been provided.',
                code: 'Unauthorized',
                targetElement: '*'
            });
        });
    });

    it('should handle invalid user ID with 404 status', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('AuditLogManagement')}${fakeEndpoints}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            },
            failOnStatusCode: false
        }).then((response) => {
            expect(response.status).to.eq(404);
            expect(response.body).to.be.empty;
        });
    });

    it('should handle malformed user ID format', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('AuditLogManagement')}${fakeInvalidAuditId}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            },
            failOnStatusCode: false
        }).then((response) => {
            expect(response.status).to.eq(500);
            expect(response.body).to.have.property('errors').that.is.an('array');

            const error = response.body.errors[0];
            expect(error).to.deep.include({
                status: '500',
                title: 'Internal Server Error',
                detail: 'Guid should contain 32 digits with 4 dashes (xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx).',
                code: 'Internal_ERR',
                targetElement: '*'
            });
            expect(error).to.have.property('source').that.is.an('object');
            expect(error.source).to.have.property('pointer').that.is.a('string').and.include('/audit/');
        });
    });

    it('should handle missing authorization header', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('AuditLogManagement')}${customeEndpoint}`,
            failOnStatusCode: false
        }).then((response) => {
            expect(response.status).to.eq(401);
            expect(response.body).to.have.property('errors').that.is.an('array');
        });
    });

    it('should handle invalid HTTP method', () => {
        cy.request({
            method: 'POST',
            url: `${Cypress.env('AuditLogManagement')}${customeEndpoint}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            },
            failOnStatusCode: false
        }).then((response) => {
            expect(response.status).to.eq(405);
            expect(response.body).to.be.empty;
        });
    });
});