describe("Asset Management Ventor - Get All Vendor", () => {
    let authToken;
    let endpoints;
    let customeEndpoint;
    let testData;
    let fakeAllUsers

    before(() => {
        cy.fixture("endpoints.json").then((data) => {
            endpoints = data;
            customeEndpoint = data.assetManagementGetAllVendors;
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

    it('should successfully fetch all vendors with correct response structure', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('assetsManagement')}${customeEndpoint}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            }
        }).then((response) => {
            expect(response.status).to.eq(200);
            expect(response.body).to.have.property('data').that.is.an('object');
            expect(response.body.data).to.have.property('items').that.is.an('array');
            
            if (response.body.data.items.length > 0) {
                const vendor = response.body.data.items[0];
                expect(vendor).to.have.property('id').that.is.a('string');
                expect(vendor).to.have.property('name').that.is.a('string');
                expect(vendor).to.have.property('description').that.is.a('string');
                expect(vendor).to.have.property('email').that.is.a('string');
                expect(vendor).to.have.property('phoneNumber').that.is.a('string');
                expect(vendor).to.have.property('phoneExtension').that.is.a('string');
                expect(vendor).to.have.property('address').that.is.a('string');
                expect(vendor).to.have.property('renewalStatus').that.is.a('string');
                expect(vendor).to.have.property('status').that.is.a('string');
                expect(vendor).to.have.property('assetTypes').that.is.an('array');
                expect(vendor).to.have.property('categories').that.is.an('array');
                expect(vendor).to.have.property('contacts').that.is.an('array');
            }
        });
    });

    it('should validate vendor data structure and formats', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('assetsManagement')}${customeEndpoint}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            }
        }).then((response) => {
            expect(response.status).to.eq(200);
            
            if (response.body.data.items.length > 0) {
                const vendor = response.body.data.items[0];
                
                // Validate UUID format for vendor ID
                expect(vendor.id).to.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
                
                // Validate email format
                expect(vendor.email).to.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
                
                // Validate phone number format
                expect(vendor.phoneNumber).to.match(/^\d+$/);
                
                // Validate status enum values
                expect(vendor.status).to.be.oneOf(['Active', 'Inactive', 'Pending']);
                expect(vendor.renewalStatus).to.be.oneOf(['Active', 'Inactive', 'Expired', 'Pending']);
                
                // Validate asset types array
                expect(vendor.assetTypes).to.be.an('array');
                vendor.assetTypes.forEach(assetType => {
                    expect(assetType).to.be.oneOf(['Cloud', 'Hardware', 'Software', 'Network']);
                });
            }
        });
    });

    it('should validate vendor categories structure', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('assetsManagement')}${customeEndpoint}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            }
        }).then((response) => {
            expect(response.status).to.eq(200);
            
            if (response.body.data.items.length > 0) {
                const vendor = response.body.data.items[0];
                
                if (vendor.categories.length > 0) {
                    const category = vendor.categories[0];
                    expect(category).to.have.property('id').that.is.a('string');
                    expect(category).to.have.property('name').that.is.a('string');
                    expect(category).to.have.property('assetClass').that.is.a('string');
                    
                    // Validate category ID format (UUID)
                    expect(category.id).to.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
                    
                    // Validate asset class enum
                    expect(category.assetClass).to.be.oneOf(['Cloud', 'Hardware', 'Software', 'Network']);
                }
            }
        });
    });

    it('should validate vendor contacts structure', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('assetsManagement')}${customeEndpoint}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            }
        }).then((response) => {
            expect(response.status).to.eq(200);
            
            if (response.body.data.items.length > 0) {
                const vendor = response.body.data.items[0];
                
                if (vendor.contacts.length > 0) {
                    const contact = vendor.contacts[0];
                    expect(contact).to.have.property('id').that.is.a('string');
                    expect(contact).to.have.property('name').that.is.a('string');
                    expect(contact).to.have.property('email').that.is.a('string');
                    expect(contact).to.have.property('phoneNumber').that.is.a('string');
                    expect(contact).to.have.property('phoneExtension').that.is.a('string');
                    expect(contact).to.have.property('isActive').that.is.a('boolean');
                    expect(contact).to.have.property('notes').that.is.a('string');
                    
                    // Validate contact ID format (UUID)
                    expect(contact.id).to.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
                    
                    // Validate contact email format
                    expect(contact.email).to.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
                    
                    // Validate contact phone number format
                    expect(contact.phoneNumber).to.match(/^\d+$/);
                }
            }
        });
    });

    it('should validate vendor array properties and data consistency', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('assetsManagement')}${customeEndpoint}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            }
        }).then((response) => {
            expect(response.status).to.eq(200);
            const vendors = response.body.data.items;
            
            // Validate each vendor record in the array
            vendors.forEach((vendor, index) => {
                expect(vendor, `Vendor at index ${index}`).to.have.all.keys([
                    'id', 'name', 'description', 'email', 'phoneNumber', 
                    'phoneExtension', 'address', 'renewalStatus', 'status', 
                    'assetTypes', 'categories', 'contacts', 'createdAt',
                     'createdBy', 'createdByName', 'lastModifiedAt', 'lastModifiedBy', 'lastModifiedByName'
                ]);
                
                // Validate required fields are not empty
                expect(vendor.name).to.have.length.greaterThan(0);
                expect(vendor.email).to.have.length.greaterThan(0);
                expect(vendor.address).to.have.length.greaterThan(0);
            });
        });
    });

    it('should handle empty vendors data array', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('assetsManagement')}${fakeAllUsers}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            },
            failOnStatusCode: false
        }).then((response) => {
            if (response.status === 200) {
                expect(response.body).to.have.property('data').that.is.an('object');
                expect(response.body.data).to.have.property('items').that.is.an('array');
            }
        });
    });

    it('should handle unauthorized access properly', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('assetsManagement')}${customeEndpoint}`,
            headers: {
                Authorization: 'Bearer invalid_token'
            },
            failOnStatusCode: false
        }).then((response) => {
            expect(response.status).to.eq(401);
        });
    });

    it('should handle missing authorization header', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('assetsManagement')}${customeEndpoint}`,
            failOnStatusCode: false
        }).then((response) => {
            expect(response.status).to.eq(401);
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
            expect(response.status).to.eq(415);
        });
    });

    it('should validate specific vendor data values', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('assetsManagement')}${customeEndpoint}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            }
        }).then((response) => {
            expect(response.status).to.eq(200);
            
            if (response.body.data.items.length > 0) {
                const vendors = response.body.data.items;
                
                // Look for the specific vendor from the response body
                const specificVendor = vendors.find(vendor => vendor.name === 'MacbookProbook1');
                
                if (specificVendor) {
                    expect(specificVendor.description).to.eq('Validating all vendor product');
                    expect(specificVendor.email).to.eq('muhammed.abub@bazaratech.com');
                    expect(specificVendor.phoneNumber).to.eq('08065671606');
                    expect(specificVendor.phoneExtension).to.eq('234');
                    expect(specificVendor.address).to.eq('Lagos');
                    expect(specificVendor.renewalStatus).to.eq('Active');
                    expect(specificVendor.status).to.eq('Active');
                    expect(specificVendor.assetTypes).to.include('Cloud');
                }
            }
        });
    });

    it('should validate vendor contact specific data', () => {
        cy.request({
            method: 'GET',
            url: `${Cypress.env('assetsManagement')}${customeEndpoint}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            }
        }).then((response) => {
            expect(response.status).to.eq(200);
            
            if (response.body.data.items.length > 0) {
                const vendors = response.body.data.items;
                
                vendors.forEach(vendor => {
                    if (vendor.contacts.length > 0) {
                        vendor.contacts.forEach(contact => {
                            // Validate contact has required fields
                            expect(contact.name).to.have.length.greaterThan(0);
                            expect(contact.email).to.have.length.greaterThan(0);
                            expect(contact.phoneNumber).to.have.length.greaterThan(0);
                            
                            // Validate boolean field
                            expect(contact.isActive).to.be.a('boolean');
                        });
                    }
                });
            }
        });
    });

});