## How to setup
Use node version `23.6.1`
</br>
Run the command to install node packages  `npm install`
</br>
Run the command to install cypress as a dependency `npm install cypress --save-dev`
</br>
run the command to clear cache `rm -rf ~/Library/Caches/Cypress`
</br>
If you want to generate report from the test
</br>
Run    `npm run test:report`
</br>
How to run a specific spec file
</br>
e.g npx cypress run --spec "cypress/e2e/userService/getDistinctApproval.cy.js"
</br>

Error Debugging
When you get the error: `Your configFile is invalid: /Users/username/Documents/GitHub/bz_corporate_api_automation/cypress.config.js`
`It threw an error when required, check the stack trace below: Error: Cannot find module 'cypress' Require stack:`


Fix: Run `npm install cypress --save-dev` and retry