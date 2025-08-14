describe('Audit Log Management - Fetch Modules', () => {
    let authToken;
    let endpoints;
    let customeEndpoint;
    let fakeEndpoints;
    let testData;

    before(() => {
        cy.fixture("endpoints.json").then((data) => {
            endpoints = data;
            customeEndpoint = data.fetchAllModules;
            fakeEndpoints = data.invalidModulePath;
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
        });
    });

    it('should handle malformed authorization header', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('AuditLogManagement')}${customeEndpoint}`,
            headers: {
                Authorization: 'malformed_header'
            },
            failOnStatusCode: false
        }).then((response) => {
            expect(response.status).to.eq(401);
        });
    });

    it('should handle missing authorization header', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('AuditLogManagement')}${customeEndpoint}`,
            failOnStatusCode: false
        }).then((response) => {
            expect(response.status).to.eq(401);
        });
    });

    it('should handle invalid URL with 404 status', () => {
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
});