describe("Authentication API - Login", () => {
let emailAddress;

    before(() => {
      cy.fixture('testData.json').as('data');  // Alias the fixture data
    });
  
    it("should login successfully and return token", function () { 
      cy.loginRequest({ emailAddress: this.data.emailAddress, password: this.data.password  }
       ).then((response) => {
        expect(response.status).to.eq(200);
       // expect(response.body).to.have.property("responseMessage", "Login successful");
        expect(response.body).to.have.nested.property("data.accessToken").and.to.be.a("string");
        expect(response.body).to.have.nested.property("data.refreshToken").and.to.be.a("string");
        expect(response.body).to.have.nested.property("data.expiresIn").and.to.be.a("string");
        //expect(response.body).to.have.nested.property("data.isAuthenticated", "true");
        const token = response.body.data.accessToken;
        Cypress.env("authToken", token);
      });
    });
  
    const invalidLoginTestData = [
      { emailAddress: "abu@gmail.com", password: "helld", description: "Invalid credentials", expectedStatus: "401", expectedTitle: "Internal Server Error", expectedDetail: "Invalid credentials", expectedCode: "AUTH_001", expectedTimestampFormat: "MM/DD/YYYY HH:mm:ss" },
      { emailAddress: "", password: "helloworld", description: "Empty email address", expectedStatus: "422", expectedTitle: "VALIDATION_FAILED", expectedDetail: "'Email Address' must not be empty.", expectedCode: "VAL_001", expectedTimestampFormat: "YYYY-MM-DDTHh:mm:ss.SSSZ" },
      { emailAddress: "invalidEmail", password: "helloworld", description: "Invalid email format", expectedStatus: "422", expectedTitle: "VALIDATION_FAILED", expectedDetail: "'Email Address' is not a valid email address.", expectedCode: "VAL_001", expectedTimestampFormat: "YYYY-MM-DDTHh:mm:ss.SSSZ" }
    ];
    
    invalidLoginTestData.forEach(({ emailAddress, password, description, expectedStatus, expectedTitle, expectedDetail, expectedCode, expectedTimestampFormat }) => {
      it(description, function () {
        cy.loginRequest({ emailAddress, password }).then((response) => {
          expect(response.status).to.eq(parseInt(expectedStatus));
          expect(response.body).to.have.property('errors').and.to.be.an('array');
          expect(response.body.errors[0]).to.deep.include({
            status: expectedStatus,
            source: { pointer: '/login' },
            title: expectedTitle,
            detail: expectedDetail,
            code: expectedCode,
            targetElement: expectedStatus === '422' ? 'EmailAddress' : '*'
          });
          expect(response.body.errors[0].meta).to.have.property('trace').and.to.be.a('string');
          const timestampPattern = expectedTimestampFormat === "MM/DD/YYYY HH:mm:ss" 
            ? /\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}:\d{2}/
            : /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}.\d+Z/;
          expect(response.body.errors[0].meta).to.have.property('timestamp').and.to.match(timestampPattern);
        });
      });
    });
  });
