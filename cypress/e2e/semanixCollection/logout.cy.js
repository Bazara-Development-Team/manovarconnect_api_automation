describe("Authentication API - Logout", () => {
    let authToken;
    let refreshToken;
    let endpoints;
    before(() => {

      cy.fixture("endpoints.json").then((data) => {
        endpoints = data;
      });

      cy.fixture("testData.json").then((data) => {
        cy.loginRequest({ emailAddress: this.data.emailAddress, password: this.data.password  }
        ).then((response) => {
          expect(response.status).to.eq(200);
          authToken = response.body.data.accessToken;
          refreshToken = response.body.data.refreshToken;
          cy.log("Acces token",authToken)
          cy.log("Refresh token",refreshToken)
        });
      });
    });
  
    it("should logout successfully with valid token and refreshToken", () => {
      cy.request({
        method: "POST",
        url: `${endpoints.logout}`,
        headers: {
          Authorization: `Bearer ${authToken}`
        },
        qs:{
          refreshToken: refreshToken // query parameters
        }
      }).then((response) => {
        expect(response.status).to.eq(200);
        expect(response.body).to.have.property("responseMessage", "Logged out successfully");
        expect(response.body).to.have.property("data", "Logged out successfully");
        expect(response.body).to.have.property("status", true)
      });
    });
  
    it("should fail to logout with invalid refreshToken", () => {
      cy.request({
        method: "POST",
        url: `${endpoints.logout}`,
        headers: {
          Authorization: `refreshToken ${authToken}`
        },
        body: {
          message: "invalid-refresh-token",
          error: "INVALID_REFRESH_TOKEN"
        },
        failOnStatusCode: false
      }).then((response) => {
        cy.assertInvalidResponse(response);
      });
    });
  });