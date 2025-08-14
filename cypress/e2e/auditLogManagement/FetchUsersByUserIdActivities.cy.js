describe('Audit Log Management - Fetch Users By UserId Activities', () => {
    let authToken;
    let endpoints;
    let customeEndpoint;
    let fakeEndpoints;
    let testData;
    let fakeInvalidUserIdActivitiesInvalidURL1;
    let fakeMalfunctioninvalidUserIdActivities;
    let fakeinvalidUserAudits;
    let fakeUserEmptyIdAuditsUrl;

    before(() => {
        cy.fixture("endpoints.json").then((data) => {
            endpoints = data;
            customeEndpoint = data.fetchUsersByUserIdActivities;
            fakeEndpoints = data.fetchUsersByUserIdActivitiesInvalidURL;
            fakeInvalidUserIdActivitiesInvalidURL1 = data.fetchUsersByUserIdActivitiesInvalidURL1;
            fakeMalfunctioninvalidUserIdActivities = data.malfunctionUsersByUserIdActivitiesInvalidURL;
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

    it('should successfully fetch users activities with valid user ID', () => {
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
                const activity = response.body.data[0];
                expect(activity).to.have.property('name').that.is.a('string');
                expect(activity).to.have.property('activityTime').that.is.a('string');
                expect(activity).to.have.property('actionStatus').that.is.a('string');
                expect(activity).to.have.property('description').that.is.a('string');
                expect(activity).to.have.property('userId').that.is.a('string');
            }
        });
    });

    it('should validate activity data structure and formats', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('AuditLogManagement')}${customeEndpoint}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            }
        }).then((response) => {
            expect(response.status).to.eq(200);
            
            if (response.body.data.length > 0) {
                const activity = response.body.data[0];
                
                // Validate name format
                expect(activity.name).to.match(/^[A-Za-z\s]+$/);
                
                // Validate ISO 8601 timestamp format
                expect(activity.activityTime).to.match(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d+Z$/);
                
                // Validate action status enum values
                expect(activity.actionStatus).to.be.oneOf(['SUCCESS', 'FAILED', 'PENDING', 'ERROR']);
                
                // Validate description is not empty
                expect(activity.description).to.have.length.greaterThan(0);
                
                // Validate userId format (UUID)
                expect(activity.userId).to.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}[a-f]?$/i);
            }
        });
    });

    it('should validate activity array properties and data consistency', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('AuditLogManagement')}${customeEndpoint}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            }
        }).then((response) => {
            expect(response.status).to.eq(200);
            const activities = response.body.data;
            
            // Validate each activity record in the array
            activities.forEach((activity, index) => {
                expect(activity, `Activity at index ${index}`).to.have.all.keys([
                    'name', 'activityTime', 'actionStatus', 'description', 'userId'
                ]);
                
                // Validate timestamp is a valid date
                expect(new Date(activity.activityTime).getTime()).to.be.a('number').and.not.be.NaN;
                
                // Validate activity time is not in the future
                expect(new Date(activity.activityTime).getTime()).to.be.at.most(Date.now());
            });
        });
    });

    it('should validate specific activity types and descriptions', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('AuditLogManagement')}${customeEndpoint}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            }
        }).then((response) => {
            expect(response.status).to.eq(200);
            
            if (response.body.data.length > 0) {
                const activities = response.body.data;
                
                activities.forEach((activity) => {
                    // Validate common activity descriptions
                    const validDescriptions = [
                        'Logged in to the system',
                        'Logged out of the system',
                        'Updated profile information',
                        'Changed password',
                        'Created new record',
                        'Updated existing record',
                        'Deleted record',
                        'Accessed restricted area'
                    ];
                    
                    // Check if description matches expected patterns
                    const hasValidDescription = validDescriptions.some(desc => 
                        activity.description.includes(desc) || 
                        activity.description.match(/^(Created|Updated|Deleted|Accessed|Logged|Changed)\s+/)
                    );
                    
                    expect(hasValidDescription, `Invalid description: ${activity.description}`).to.be.true;
                });
            }
        });
    });

    it('should handle empty activities data array', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('AuditLogManagement')}${fakeEndpoints}`,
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
            expect(error).to.have.property('source').that.is.an('object');
            expect(error.source).to.have.property('pointer', '/user/%20/activities');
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
            url: `${Cypress.env('AuditLogManagement')}${fakeInvalidUserIdActivitiesInvalidURL1}`,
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
            url: `${Cypress.env('AuditLogManagement')}${fakeMalfunctioninvalidUserIdActivities}`,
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
            expect(error.source).to.have.property('pointer', '/user/3726b07a-609d-4eea-b302-c0779fe5480/activities');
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

    it('should validate activities are sorted by activity time', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('AuditLogManagement')}${customeEndpoint}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            }
        }).then((response) => {
            expect(response.status).to.eq(200);
            const activities = response.body.data;
            
            if (activities.length > 1) {
                // Check if activities are sorted by timestamp (newest first)
                for (let i = 0; i < activities.length - 1; i++) {
                    const currentTime = new Date(activities[i].activityTime).getTime();
                    const nextTime = new Date(activities[i + 1].activityTime).getTime();
                    expect(currentTime).to.be.at.least(nextTime, 'Activities should be sorted by activity time in descending order');
                }
            }
        });
    });

    it('should validate successful login activities', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('AuditLogManagement')}${customeEndpoint}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            }
        }).then((response) => {
            expect(response.status).to.eq(200);
            const activities = response.body.data;
            
            // Find login activities
            const loginActivities = activities.filter(activity => 
                activity.description.includes('Logged in to the system')
            );
            
            if (loginActivities.length > 0) {
                loginActivities.forEach((loginActivity) => {
                    expect(loginActivity.actionStatus).to.eq('SUCCESS');
                    expect(loginActivity.name).to.match(/^[A-Za-z\s]+$/);
                    expect(loginActivity.userId).to.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}[a-f]?$/i);
                });
            }
        });
    });

});