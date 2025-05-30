describe('Application Flow Tests', () => {
  const testUser = {
    username: 'testuser',
    password: 'testpass123',
    fullName: 'Test User',
    authProvider: 'local'
  };

  const testEmployee = {
    fullName: 'John Doe',
    email: 'john@example.com',
    role: 'Developer',
    company: 'Test Company',
    gender: 'Male'
  };

  describe('Authentication Flow', () => {
    it('should register a new user', () => {
      cy.visit('http://localhost:3000/register');
      cy.get('#fullName').type(testUser.fullName);
      cy.get('#username').type(testUser.username);
      cy.get('#password').type(testUser.password);
      cy.get('button').contains('Create Account').click();
      // Wait for success modal and click continue
      cy.contains('Welcome to Shiftify!', { timeout: 10000 }).should('be.visible');
      cy.contains('Continue to Login').click();
      cy.url().should('include', '/login');
    });

    it('should login successfully', () => {
      cy.visit('http://localhost:3000/login');
      cy.get('#email').type(testUser.username);
      cy.get('#password').type(testUser.password);
      cy.get('button').contains('Sign In').click();
      cy.url({ timeout: 10000 }).should('include', '/dashboard');
    });
  });



  describe('Navigation Tests', () => {
    beforeEach(() => {
      // Login before testing
      cy.visit('http://localhost:3000/login');
      cy.get('#email').type(testUser.username);
      cy.get('#password').type(testUser.password);
      cy.get('button').contains('Sign In').click();
      cy.url({ timeout: 10000 }).should('include', '/dashboard');
    });

    it('should navigate between sections', () => {
      // Test navigation to Employees
      cy.contains('a', 'Employees').click();
      cy.url().should('include', '/employee');
      
      // Test navigation to Companies
      cy.contains('a', 'Company').click();
      cy.url().should('include', '/companyshow');
      
      // Test navigation to Shifts
      cy.contains('a', 'Shifts').click();
      cy.url().should('include', '/shifts');
      
      // Test navigation back to Dashboard
      cy.contains('a', 'Dashboard').click();
      cy.url().should('include', '/dashboard');
    });
  });

  describe('Basic Page Loading', () => {
    beforeEach(() => {
      // Login before testing
      cy.visit('http://localhost:3000/login');
      cy.get('#email').type(testUser.username);
      cy.get('#password').type(testUser.password);
      cy.get('button').contains('Sign In').click();
      cy.url({ timeout: 10000 }).should('include', '/dashboard');
    });

    it('should load dashboard page', () => {
      cy.visit('http://localhost:3000/dashboard');
      cy.get('body').should('be.visible');
      cy.url().should('include', '/dashboard');
    });

    it('should load employees page', () => {
      cy.visit('http://localhost:3000/employee');
      cy.get('body').should('be.visible');
      cy.url().should('include', '/employee');
    });

    it('should load companies page', () => {
      cy.visit('http://localhost:3000/companyshow');
      cy.get('body').should('be.visible');
      cy.url().should('include', '/companyshow');
    });

    it('should load shifts page', () => {
      cy.visit('http://localhost:3000/shifts');
      cy.get('body').should('be.visible');
      cy.url().should('include', '/shifts');
    });

    it('should load chat page', () => {
      cy.visit('http://localhost:3000/chat');
      cy.get('body').should('be.visible');
      cy.url().should('include', '/chat');
    });

    it('should load settings page', () => {
      cy.visit('http://localhost:3000/setting');
      cy.get('body').should('be.visible');
      cy.url().should('include', '/setting');
    });

    it('should load leave page', () => {
      cy.visit('http://localhost:3000/leave');
      cy.get('body').should('be.visible');
      cy.url().should('include', '/leave');
    });
  });

  describe('API Integration Tests', () => {
    beforeEach(() => {
      // Login before testing
      cy.visit('http://localhost:3000/login');
      cy.get('#email').type(testUser.username);
      cy.get('#password').type(testUser.password);
      cy.get('button').contains('Sign In').click();
      cy.url({ timeout: 10000 }).should('include', '/dashboard');
    });

    it('should verify backend connectivity', () => {
      // Test that the backend is responding
      cy.request('GET', 'http://localhost:4000/test').then((response) => {
        expect(response.status).to.eq(200);
        expect(response.body).to.eq('Hello World');
      });
    });

    it('should fetch companies data', () => {
      cy.request('GET', 'http://localhost:4000/companyshow').then((response) => {
        expect(response.status).to.eq(200);
        expect(response.body).to.be.an('array');
      });
    });

    it('should fetch employees data', () => {
      cy.request('GET', 'http://localhost:4000/employees').then((response) => {
        expect(response.status).to.eq(200);
        expect(response.body).to.be.an('array');
      });
    });
  });

  describe('User Interface Tests', () => {
    beforeEach(() => {
      // Login before testing
      cy.visit('http://localhost:3000/login');
      cy.get('#email').type(testUser.username);
      cy.get('#password').type(testUser.password);
      cy.get('button').contains('Sign In').click();
      cy.url({ timeout: 10000 }).should('include', '/dashboard');
    });

    it('should display navigation menu', () => {
      cy.get('nav').should('be.visible');
      cy.contains('Shiftify').should('be.visible');
    });


  });
});

export {}; 