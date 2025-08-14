describe("Asset Management Ventor - Post Create Vendor", () => {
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
});