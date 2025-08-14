describe('Audit Log Management - Fetch User By User Id Activities', () => {
    let authToken;
    let endpoints;
    let customeEndpoint;
    let fakeEndpoints;
    let testData;
    let fakeInvalidAuditId;
    let fakeinvalidUserIdAudits;
    let fakeinvalidUserAudits;
    let fakeUserEmptyIdAuditsUrl;

    before(() => {
        cy.fixture("endpoints.json").then((data) => {
            endpoints = data;
            customeEndpoint = data.UserIdAudits;
            fakeEndpoints = data.fakeauditId;
            fakeInvalidAuditId = data.fakeUserIdAuditsUrl;
            fakeinvalidUserIdAudits = data.invalidUserIdAudits;
            fakeinvalidUserAudits = data.invalidUserAudits;
            fakeUserEmptyIdAuditsUrl = data.EmptyUserIdAuditsUrl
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

    it('should successfully fetch user audits with valid user ID', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('AuditLogManagement')}${customeEndpoint}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            }
        }).then((response) => {
            expect(response.status).to.eq(200);
            expect(response.body).to.have.property('data').that.is.an('array');

            if (response.body.data.length > 0) {
                const audit = response.body.data[0];
                expect(audit).to.have.property('auditId').that.is.a('string');
                expect(audit).to.have.property('moduleId').that.is.a('string');
                expect(audit).to.have.property('moduleName').that.is.a('string');
                expect(audit).to.have.property('moduleCode').that.is.a('string');
                expect(audit).to.have.property('type').that.is.a('string');
                expect(audit).to.have.property('location').that.is.a('string');
                expect(audit).to.have.property('ipAdrress').that.is.a('string');
                expect(audit).to.have.property('macAddress').that.is.a('string');
                expect(audit).to.have.property('actionTimeStamp').that.is.a('string');
            }
        });
    });

    it('should validate audit data structure and formats', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('AuditLogManagement')}${customeEndpoint}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            }
        }).then((response) => {
            expect(response.status).to.eq(200);

            if (response.body.data.length > 0) {
                const audit = response.body.data[0];

                // Validate UUID format for auditId
                expect(audit.auditId).to.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);

                // Validate module information
                expect(audit.moduleId).to.be.oneOf(['GENERAL', 'USER', 'TEAM', 'SYSTEM']);
                expect(audit.moduleCode).to.be.oneOf(['GENERAL', 'USER', 'TEAM', 'SYSTEM']);
                expect(audit.moduleName).to.include('Module');

                // Validate action type
                expect(audit.type).to.match(/^(Changed|Created|Deleted|Updated)\s+/);

                // Validate location format (City,Country or Unknown,Unknown)
                expect(audit.location).to.match(/^[^,]+,[^,]+$/);

                // Validate IP address format
                expect(audit.ipAdrress).to.match(/^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/);

                // Validate MAC address format
                expect(audit.macAddress).to.match(/^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$|^[0-9A-Fa-f]{12}$/);

                // Validate ISO 8601 timestamp format
                expect(audit.actionTimeStamp).to.match(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d+Z$/);
            }
        });
    });

    it('should validate audit array properties and data consistency', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('AuditLogManagement')}${customeEndpoint}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            }
        }).then((response) => {
            expect(response.status).to.eq(200);
            const audits = response.body.data;

            // Validate each audit record in the array
            audits.forEach((audit, index) => {
                expect(audit, `Audit at index ${index}`).to.have.all.keys([
                    'auditId', 'moduleId', 'moduleName', 'moduleCode',
                    'type', 'location', 'ipAdrress', 'macAddress', 'actionTimeStamp'
                ]);

                // Validate moduleId and moduleCode consistency
                expect(audit.moduleId).to.eq(audit.moduleCode);

                // Validate timestamp is a valid date
                expect(new Date(audit.actionTimeStamp).getTime()).to.be.a('number').and.not.be.NaN;
            });
        });
    });

    it('should handle empty audit data array', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('AuditLogManagement')}${fakeUserEmptyIdAuditsUrl}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            },
            failOnStatusCode: false
        }).then((response) => {
            expect(response.status).to.eq(422);
            expect(response.body).to.have.property('errors').that.is.an('array');

            const error = response.body.errors[0];
            expect(error).to.deep.include({
                status: '422',
                title: 'VALIDATION_ERROR',
                detail: "The value ' ' is invalid.",
                code: 'VAL_ERR',
                targetElement: 'userId'
            });
            //expect(error).to.have.property('source').that.is.an('object');
            //expect(error.source).to.have.property('pointer', '/user/%20/audits');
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
            url: `${Cypress.env('AuditLogManagement')}${fakeInvalidAuditId}`,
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
            url: `${Cypress.env('AuditLogManagement')}${fakeinvalidUserIdAudits}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            },
            failOnStatusCode: false
        }).then((response) => {
            expect(response.status).to.eq(422);
            expect(response.body).to.have.property('errors').that.is.an('array');

            const error = response.body.errors[0];
            expect(error).to.deep.include({
                status: '422',
                title: 'VALIDATION_ERROR',
                detail: "The value '3726b07a-609d-4eea-b302-c0779fe5480' is not valid.",
                code: 'VAL_ERR',
                targetElement: 'userId'
            });
            expect(error).to.have.property('source').that.is.an('object');
            expect(error.source).to.have.property('pointer').that.is.a('string').and.include('/user/');
            expect(error.source.pointer).to.include('/audits');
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
        });
    });

    it('should validate audit records are sorted by timestamp', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('AuditLogManagement')}${customeEndpoint}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            }
        }).then((response) => {
            expect(response.status).to.eq(200);
            const audits = response.body.data;

            if (audits.length > 1) {
                // Check if audits are sorted by timestamp (newest first)
                for (let i = 0; i < audits.length - 1; i++) {
                    const currentTime = new Date(audits[i].actionTimeStamp).getTime();
                    const nextTime = new Date(audits[i + 1].actionTimeStamp).getTime();
                    expect(currentTime).to.be.at.least(nextTime, 'Audits should be sorted by timestamp in descending order');
                }
            }
        });
    });

});