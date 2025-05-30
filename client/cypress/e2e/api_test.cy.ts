describe('API Tests', () => {
  const testUser = {
    username: 'testuser',
    password: 'testpass123',
    fullName: 'Test User',
    authProvider: 'local'
  };

  const testCompany = {
    companyName: 'Test Company',
    companyCity: 'Test City',
    companyCountry: 'Test Country',
    companyDate: '2024-03-20',
    companyCategory: 'Technology'
  };

  // Test authentication flow
  it('should register a new user', () => {
    cy.request({
      method: 'POST',
      url: 'http://localhost:4000/register',
      body: testUser
    }).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body).to.have.property('username', testUser.username);
      expect(response.body).to.have.property('fullName', testUser.fullName);
    });
  });

  it('should login with registered user', () => {
    cy.request({
      method: 'POST',
      url: 'http://localhost:4000/login',
      body: {
        username: testUser.username,
        password: testUser.password
      }
    }).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body).to.have.property('username', testUser.username);
    });
  });

  // Test company endpoints
  it('should fetch all companies', () => {
    cy.request('GET', 'http://localhost:4000/companyshow').then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body).to.be.an('array');
    });
  });

  // Test basic API endpoint
  it('should test the basic endpoint', () => {
    cy.request('GET', 'http://localhost:4000/test').then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body).to.eq('Hello World');
    });
  });
});

export {};
