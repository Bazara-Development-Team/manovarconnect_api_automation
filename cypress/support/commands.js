Cypress.Commands.add("loginRequest", (body) => {
    return cy.request({
      method: "POST",
      url: "/login",
      failOnStatusCode: false,
      body
    });
  });

  
  Cypress.Commands.add("assertInvalidResponse", (response) => {
    expect(response.status).to.be.oneOf([400, 401, 422, 500]);
    expect(response.body).to.have.property("status"); // Check if statusCode exists
      expect(response.body).to.have.property("message"); // Check if message exists
      expect(response.body).to.have.property("error"); // Check if errors exists
      expect(response.body).to.have.property("details");//Check if details exists

  });
  
  Cypress.Commands.add("loadTestDataAndLogin", (customEndpoint) => {
    if (!customEndpoint) {
      throw new Error("customEndpoint is required");
    }
  
    return cy.fixture("testData.json").then((data) => {
      const username = data.username;
      const password = data.password;
      const fixtureData=data;

      return cy.loginRequest({ username, password }).then((response) => {
        expect(response.status).to.eq(200);
        const authToken = response.body.authToken.token;
        return { authToken, customEndpoint,fixtureData };
      });
    });
  });

  Cypress.Commands.add("getUserIdFromToken", (accessToken) => {
    cy.fixture('endpoints.json').then((endpoints) => {
    const validateTokenURL = endpoints.validateTokenURL; // Getting the URL from the fixture
    return cy
      .request({
        method: "GET",
        url: `${validateTokenURL}?token=${accessToken}`,
        failOnStatusCode: false
      })
      .then((response) => {
        expect(response.status).to.eq(200);
        expect(response.body).to.have.property("status", true);
        const userId = response.body.data.userId;
        cy.log(`Extracted userId: ${userId}`);
        return cy.wrap(userId);
      });
    })
  });

  Cypress.Commands.add("getOtpCode", (otpPurpose,userId) => {
    cy.fixture('endpoints.json').then((endpoints) => {
      const otpUrl = endpoints.getOTP; // Getting the URL from the fixture
  
      return cy.request({
        method: "GET",
        url: `${otpUrl}/${userId}?otpPurpose=${otpPurpose}`, // Use the URL from the fixture
        failOnStatusCode: false,
      }).then((res) => {
        expect(res.status).to.eq(200);
        expect(res.body.status).to.be.true;
        return res.body.data.otpCode;
      });
    });
  });
