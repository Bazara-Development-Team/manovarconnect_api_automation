describe("Asset Management - Get Health", () => {
    let authToken;
    let endpoints;
    let customeEndpoint;
    let testData;
    let fakeAllUsers

    before(() => {
        cy.fixture("endpoints.json").then((data) => {
            endpoints = data;
            customeEndpoint = data.assetManagementGetHealth;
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

    it('should successfully get health status with correct response structure', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('assetsManagement')}${customeEndpoint}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            }
        }).then((response) => {
            expect(response.status).to.eq(200);
            expect(response.body).to.have.property('status').that.is.a('string');
            expect(response.body.status).to.eq('AssetsManagement is Healthy');
        });
    });

    it('should validate health status message format', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('assetsManagement')}${customeEndpoint}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            }
        }).then((response) => {
            expect(response.status).to.eq(200);
            expect(response.body.status).to.match(/^[A-Za-z\s]+is\sHealthy$/);
            expect(response.body.status).to.include('AssetsManagement');
            expect(response.body.status).to.include('Healthy');
        });
    });

    it('should return health status without authentication', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('assetsManagement')}${customeEndpoint}`
        }).then((response) => {
            expect(response.status).to.eq(200);
            expect(response.body).to.have.property('status').that.is.a('string');
            expect(response.body.status).to.eq('AssetsManagement is Healthy');
        });
    });

    it('should handle invalid HTTP method', () => {
        cy.request({
            method: 'POST',
            url: `${Cypress.env('assetsManagement')}${customeEndpoint}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            },
            failOnStatusCode: false
        }).then((response) => {
            expect(response.status).to.eq(405);
        });
    });

    it('should validate response time for health check', () => {
        const startTime = Date.now();
        cy.request({
            method: 'GET',
            url: `${Cypress.env('assetsManagement')}${customeEndpoint}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            }
        }).then((response) => {
            const endTime = Date.now();
            const responseTime = endTime - startTime;
            
            expect(response.status).to.eq(200);
            expect(responseTime).to.be.lessThan(5000); // Health check should respond within 5 seconds
            expect(response.body.status).to.eq('AssetsManagement is Healthy');
        });
    });

    it('should validate health status contains only expected properties', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('assetsManagement')}${customeEndpoint}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            }
        }).then((response) => {
            expect(response.status).to.eq(200);
            expect(response.body).to.have.all.keys(['status', 'timestamp']);
        });
    });

    // it('should handle multiple consecutive health check requests', () => {
    //     const requests = [];
        
    //     for (let i = 0; i < 3; i++) {
    //         requests.push(
    //             cy.request({
    //                 method: 'GET',
    //                 url: `${Cypress.env('assetsManagement')}${customeEndpoint}`,
    //                 headers: {
    //                     Authorization: `Bearer ${authToken}`
    //                 }
    //             })
    //         );
    //     }

    //     Promise.all(requests).then((responses) => {
    //         responses.forEach((response) => {
    //             expect(response.status).to.eq(200);
    //             //expect(response.body.status).to.eq('AssetsManagement is Healthy');
    //         });
    //     });
    // });

    it('should validate content type header', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('assetsManagement')}${customeEndpoint}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            }
        }).then((response) => {
            expect(response.status).to.eq(200);
            expect(response.headers).to.have.property('content-type');
            expect(response.headers['content-type']).to.include('application/json');
            expect(response.body.status).to.eq('AssetsManagement is Healthy');
        });
    });

});