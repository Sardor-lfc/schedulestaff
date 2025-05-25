# AI Chat Bot Cypress Tests

This directory contains comprehensive end-to-end tests for the AI Chat Bot functionality in the ScheduleStaff application.

## Test Files

1. **`ai_chat_test.cy.ts`** - Comprehensive test suite covering all AI chat functionality
2. **`ai_chat_simplified.cy.ts`** - Simplified test suite using custom commands for easier maintenance
3. **`api_test.cy.ts`** - Basic API tests for authentication and company endpoints

## Prerequisites

Before running the tests, ensure:

1. **Backend server is running** on `http://localhost:4000`
2. **Frontend application is running** on `http://localhost:3000`
3. **MongoDB is running** and accessible
4. **OpenAI API key is configured** in the backend environment variables

## Running the Tests

### Option 1: Run AI Chat Tests in Headless Mode
```bash
npm run test:ai-chat
```

### Option 2: Open Cypress Test Runner for AI Chat Tests
```bash
npm run test:ai-chat:open
```

### Option 3: Run All Cypress Tests
```bash
npm run cypress:run
```

### Option 4: Open Cypress Test Runner for All Tests
```bash
npm run cypress:open
```

## Test Coverage

### 🤖 AI Chat Component Visibility
- ✅ Shows AI chat button when user is logged in
- ✅ Hides AI chat when user is not logged in
- ✅ Expands chat window when clicked
- ✅ Minimizes chat window when minimize button is clicked

### 💬 AI Chat Interactions
- ✅ Displays welcome message and features
- ✅ Sends messages and receives responses
- ✅ Handles empty message input validation
- ✅ Shows typing indicator during AI response
- ✅ Maintains conversation history
- ✅ Scrolls to bottom when new messages are added

### 🏖️ Leave Booking via AI
- ✅ Books leave for employees through AI chat
- ✅ Handles invalid employee names
- ✅ Handles invalid date formats
- ✅ Validates leave booking responses

### 📅 Shift Booking via AI
- ✅ Books shifts for employees through AI chat
- ✅ Handles invalid employee names for shift booking
- ✅ Validates shift booking responses

### 🔌 API Integration
- ✅ Makes correct API calls to AI endpoint
- ✅ Handles API errors gracefully
- ✅ Validates request/response structure

### ⌨️ Input Functionality
- ✅ Sends messages on Enter key press
- ✅ Clears input after sending message
- ✅ Disables input and button while loading
- ✅ Validates button states

## Custom Commands

The tests use custom Cypress commands for better maintainability:

- `cy.loginUser(username, password)` - Logs in a user
- `cy.createTestEmployee(employee)` - Creates a test employee
- `cy.openAIChat()` - Opens the AI chat window
- `cy.sendChatMessage(message)` - Sends a message in the chat
- `cy.waitForAIResponse()` - Waits for AI response

## Test Data

Tests use predefined test data:

```javascript
const testUser = {
  username: 'testuser_ai',
  password: 'testpass123',
  fullName: 'Test User AI',
  authProvider: 'local'
};

const testEmployee = {
  name: 'John Doe',
  position: 'Software Engineer',
  company: 'Test Company',
  gender: 'Male',
  email: 'john.doe@test.com'
};
```

## Test Environment Setup

### 1. Backend Requirements
- Express server running on port 4000
- MongoDB connection established
- OpenAI API key configured
- All API endpoints functional

### 2. Frontend Requirements
- React application running on port 3000
- AI Chat component properly integrated
- All data-testid attributes present

### 3. Environment Variables
```bash
# Backend (.env)
OPENAI_API_KEY=your_openai_api_key
MONGODB_URI=mongodb://localhost:27017/schedulestaff
NODE_ENV=development

# Frontend (.env)
REACT_APP_CLIENT_LOCALHOST_URL=http://localhost:4000
```

## Troubleshooting

### Common Issues

1. **Tests fail with "Element not found"**
   - Ensure frontend is running on localhost:3000
   - Check that data-testid attributes are present in components

2. **API tests fail**
   - Verify backend is running on localhost:4000
   - Check MongoDB connection
   - Ensure all required environment variables are set

3. **AI responses timeout**
   - Verify OpenAI API key is valid
   - Check network connectivity
   - Increase timeout values if needed

4. **Authentication issues**
   - Clear browser cookies and localStorage
   - Verify JWT secret is consistent
   - Check user registration/login endpoints

### Debug Mode

To run tests with debug information:
```bash
DEBUG=cypress:* npm run test:ai-chat
```

## Test Structure

Each test follows this pattern:
1. **Setup** - Clear state, register/login user, create test data
2. **Action** - Perform the action being tested
3. **Assertion** - Verify expected behavior
4. **Cleanup** - Clean up test data (handled in afterEach)

## Contributing

When adding new AI chat features:
1. Add corresponding data-testid attributes to components
2. Create tests for new functionality
3. Update this README with new test coverage
4. Ensure tests are independent and can run in any order

## Performance Considerations

- Tests use `failOnStatusCode: false` for setup requests to handle existing data
- Timeouts are set appropriately for AI response times (15-20 seconds)
- Tests clean up after themselves to prevent data pollution
- Custom commands reduce code duplication and improve maintainability 