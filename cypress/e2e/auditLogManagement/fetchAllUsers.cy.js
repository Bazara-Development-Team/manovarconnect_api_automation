describe("Audit Log Service - Fetch All Users", () => {
    let authToken;
    let endpoints;
    let customeEndpoint;
    let testData;
    let fakeAllUsers

    before(() => {
        cy.fixture("endpoints.json").then((data) => {
            endpoints = data;
            customeEndpoint = data.fetchAllUsersPath;
            fakeAllUsers = data.invalideFetchAllUsersPath;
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

    it('should successfully fetch all users with correct response structure', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('AuditLogManagement')}${customeEndpoint}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            }
        }).then((response) => {
            expect(response.status).to.eq(200);
            expect(response.body).to.have.property('data').that.is.an('array');
            expect(response.body).to.have.property('pagination').that.is.an('object');
        });
    });

    it('should validate user data structure and types', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('AuditLogManagement')}${customeEndpoint}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            }
        }).then((response) => {
            const user = response.body.data[0];
            expect(user).to.have.property('userId').that.is.a('string').and.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
            expect(user).to.have.property('userName').that.is.a('string');
            expect(user).to.have.property('userEmail').that.is.a('string').and.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
            expect(user).to.have.property('lastActionTime').that.is.a('string').and.match(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d+Z$/);
            expect(user).to.have.property('ipAdress').that.is.a('string');
            expect(user).to.have.property('location').that.is.a('string');
        });
    });

    it('should validate pagination structure and types', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('AuditLogManagement')}${customeEndpoint}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            }
        }).then((response) => {
            const pagination = response.body.pagination;
            expect(pagination).to.have.property('totalItems').that.is.a('number');
            expect(pagination).to.have.property('itemsPerPage').that.is.a('number');
            expect(pagination).to.have.property('currentPage').that.is.a('number');
            expect(pagination).to.have.property('totalPages').that.is.a('number');

            // Validate pagination logic
            expect(pagination.currentPage).to.be.at.least(1);
            expect(pagination.totalPages).to.be.at.least(1);
            expect(pagination.itemsPerPage).to.be.at.least(1);
            expect(pagination.totalItems).to.be.at.least(0);
        });
    });

    it('should handle unauthorized access with proper error response', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('AuditLogManagement')}${customeEndpoint}`,
            headers: {
                Authorization: 'Bearer invalid_token'
            },
            failOnStatusCode: false
        }).then((response) => {
            // Verify HTTP status
            expect(response.status).to.eq(401);

            // Verify error structure
            expect(response.body).to.have.property('errors').that.is.an('array');
            const error = response.body.errors[0];

            // Validate error object properties
            expect(error).to.have.property('status', '401');
            expect(error).to.have.property('source').that.deep.equals({
                pointer: '/request/authorization'
            });
            expect(error).to.have.property('title', 'UNAUTHORIZED');
            expect(error).to.have.property('detail', 'Authentication is required and has failed or has not been provided.');
            expect(error).to.have.property('code', 'Unauthorized');
            expect(error).to.have.property('targetElement', '*');

            // Validate meta object
            expect(error).to.have.property('meta').that.is.an('object');
            expect(error.meta).to.have.property('trace').that.is.a('string');
            expect(error.meta).to.have.property('timestamp').that.is.a('string');
            expect(error.meta.timestamp).to.match(/^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}:\d{2}$/);
        });
    });

    it('should handle invalid URL with 404 status', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('AuditLogManagement')}${fakeAllUsers}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            },
            failOnStatusCode: false
        }).then((response) => {
            expect(response.status).to.eq(404);
            expect(response.body).to.be.empty;
        });
    });
});