describe("Audit Log Service - Health Check", () => {
    let authToken;
    let endpoints;
    let customeEndpoint;
    let testData;
    let fakeAuditLogHealth;

    before(() => {
        cy.fixture("endpoints.json").then((data) => {
            customeEndpoint = data.getAuditLogHealth;
            fakeAuditLogHealth = data.invalidGetAuditLogHealth;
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

    it("should successfully fetch health auditlog", () => {
        cy.request({
            method: "GET",
            url: `${Cypress.env("AuditLogManagement")}${customeEndpoint}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            },
            failOnStatusCode: false // Add this to debug the endpoint issue
        }).then((response) => {
            cy.log(`Actual URL: ${Cypress.env("AuditLogManagement")}${customeEndpoint}`);

            // Verify HTTP status
            expect(response.status).to.eq(200);

            // Verify response structure
            expect(response.body).to.have.property("status", "auditLogManagement Healthy");

            // Validate timestamp is a valid date
            const timestamp = new Date(response.body.timestamp);
            expect(timestamp).to.be.a("date");
            expect(isNaN(timestamp.getTime())).to.be.false;
        });
    });

    it('should handle invalid URL with 404 status', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('AuditLogManagement')}${fakeAuditLogHealth}`,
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
