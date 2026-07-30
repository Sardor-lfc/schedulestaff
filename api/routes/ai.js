const express = require('express');
const OpenAI = require('openai');
const EmployeeModel = require('../models/employee');
const LeaveModel = require('../models/leave');
const { authenticateToken } = require('../middleware/auth');
const { createUserScopedRecord } = require('../middleware/userScoping');
const { escapeRegex } = require('../utils/escapeRegex');
const { aiLimiter } = require('../middleware/rateLimit');

const router = express.Router();

// Simple in-memory rate limiting to prevent excessive API calls
const rateLimitMap = new Map();
const RATE_LIMIT_WINDOW = 60000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 10; // 10 requests per minute per user

function checkRateLimit(userId) {
  const now = Date.now();
  const userRequests = rateLimitMap.get(userId) || [];

  // Remove old requests outside the window
  const recentRequests = userRequests.filter(time => now - time < RATE_LIMIT_WINDOW);

  if (recentRequests.length >= MAX_REQUESTS_PER_WINDOW) {
    return false; // Rate limit exceeded
  }

  recentRequests.push(now);
  rateLimitMap.set(userId, recentRequests);
  return true;
}

// Apply authentication to all routes
router.use(authenticateToken);

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// AI Chat endpoint. aiLimiter counts per address, checkRateLimit below per user.
router.post('/chat', aiLimiter, async (req, res) => {
  const { messages } = req.body;

  // Check rate limit first
  if (!checkRateLimit(req.user.id)) {
    return res.status(429).json({
      error: 'Too many requests. Please wait a minute before sending more messages.'
    });
  }

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Invalid request: messages array is required' });
  }

  // we only send the last 5 turns on, but the whole array gets walked first
  if (messages.length > 50) {
    return res.status(400).json({ error: 'Too many messages in one request' });
  }
  if (messages.some((msg) => typeof msg?.content === 'string' && msg.content.length > 4000)) {
    return res.status(400).json({ error: 'That message is too long' });
  }

  // only accept user messages from the client. if we trusted role here a
  // caller could inject a fake system or assistant turn and bypass our prompt
  const invalidMessage = messages.find(
    (msg) =>
      msg.role !== 'user' ||
      !msg.content ||
      typeof msg.content !== 'string' ||
      msg.content.trim() === ''
  );
  if (invalidMessage) {
    return res.status(400).json({ error: 'Messages must have role "user" and non-empty content' });
  }

  // Check if OpenAI API key is configured
  if (!process.env.OPENAI_API_KEY) {
    console.error('OPENAI_API_KEY is not configured');
    return res.status(500).json({ error: 'AI service is not configured. Please contact administrator.' });
  }

  try {
    // count only. these are staff details and logs end up in third party tools.
    console.log('AI Chat Request - Number of messages:', messages.length);

    // Limit conversation history to prevent excessive token usage
    const recentMessages = messages.slice(-5); // Only keep last 5 messages

    // Define system prompt
    const systemPrompt = `You are an AI assistant for an employee management system. You can help with:
    - Scheduling employee shifts
    - Booking time off (leave/vacation)
    - Managing employee details
    - Answering HR questions

    IMPORTANT: When a user asks to book leave/vacation for an employee, you MUST respond with the exact format below.

    For booking leave, use this EXACT format:
    BOOK_LEAVE(employeeName|startDate|endDate|type|description)

    Examples:
    - User: "Put Tom Cruise on leave for 12 days"
      Response: "I'll book leave for Tom Cruise. BOOK_LEAVE(Tom Cruise|2025-10-21|2025-11-01|vacation|12 days leave)"

    - User: "Book 5 days vacation for John from next Monday"
      Response: "I'll book vacation for John. BOOK_LEAVE(John|2025-10-27|2025-10-31|vacation|5 days vacation)"

    For booking shifts, use this EXACT format:
    BOOK_SHIFT(employeeName|date|startTime|endTime|email)

    RULES:
    1. Always use today's date as reference: ${new Date().toISOString().split('T')[0]}
    2. Calculate start and end dates based on the number of days requested
    3. Use format YYYY-MM-DD for all dates
    4. If no specific dates given, start from tomorrow
    5. Always include the BOOK_LEAVE() or BOOK_SHIFT() command in your response
    6. Be conversational but always include the command

    Always respond in a professional and helpful manner.`;

    // Use gpt-4o-mini for faster and cheaper responses, or gpt-4 for better quality
    const chatCompletion = await openai.chat.completions.create({
      model: 'gpt-4o-mini', // Changed from 'gpt-4' to 'gpt-4o-mini' for better availability
      messages: [
        { role: 'system', content: systemPrompt },
        ...recentMessages // Use limited message history
      ],
      temperature: 0.7,
      max_tokens: 300, // Reduced from 500 to save costs
    });

    const response = chatCompletion.choices[0].message.content;

    // Log token usage for cost monitoring
    console.log('Token usage:', {
      prompt_tokens: chatCompletion.usage?.prompt_tokens || 0,
      completion_tokens: chatCompletion.usage?.completion_tokens || 0,
      total_tokens: chatCompletion.usage?.total_tokens || 0,
      estimated_cost: ((chatCompletion.usage?.total_tokens || 0) / 1000000 * 0.15).toFixed(6) + ' USD'
    });

    // Parse the response for actionable commands
    if (response.includes('BOOK_LEAVE')) {
      try {
        // Extract details and create leave request
        const match = response.match(/BOOK_LEAVE\((.*?)\)/);
        if (!match) {
          return res.json({ message: response });
        }

        const parts = match[1].split('|');
        const employeeName = parts[0]?.trim();
        const startDate = parts[1]?.trim();
        const endDate = parts[2]?.trim();
        const type = parts[3]?.trim() || 'vacation';
        const description = parts[4]?.trim() || '';

        if (!employeeName || !startDate || !endDate) {
          return res.json({ message: 'Missing required information for booking leave. Please provide employee name, start date, and end date.' });
        }

        // Find the employee by name (user-scoped) - handle partial matches.
        // the name comes out of the model's reply, so escape it. "(a+)+$" in there
        // would leave the database chewing on it.
        const namePattern = escapeRegex(employeeName).replace(/\s+/g, '\\s+');
        const employee = await EmployeeModel.findOne({
          name: { $regex: new RegExp(namePattern, 'i') },
          userId: req.user.id
        });

        if (!employee) {
          // Try to list available employees to help the user
          const availableEmployees = await EmployeeModel.find({ userId: req.user.id }).select('name').limit(5);
          const employeeList = availableEmployees.map(e => e.name).join(', ');
          return res.json({
            message: `Employee "${employeeName}" not found. Available employees: ${employeeList}. Please use the exact name.`
          });
        }

        console.log(`Booking leave for employee: ${employee.name} (${employee._id})`);

        // Calculate used days
        const start = new Date(startDate);
        const end = new Date(endDate);
        const usedDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

        // each booking is its own leave row. the leave summary endpoint sums
        // approved leaves to compute total used days, so we dont need to
        // mutate any existing record here
        const leave = await createUserScopedRecord(LeaveModel, req.user.id, {
          employeeId: employee._id,
          startDate: start,
          endDate: end,
          type: type || 'vacation',
          description: description || '',
          usedDays,
          status: 'pending'
        });

        return res.json({
          message: `Leave booked successfully for ${employeeName} from ${startDate} to ${endDate}. ${usedDays} days requested.`,
          leave
        });
      } catch (error) {
        console.error('Leave booking error:', error);
        return res.json({ message: 'Error booking leave. Please try again with a valid date format (YYYY-MM-DD).' });
      }
    }

    if (response.includes('BOOK_SHIFT')) {
      try {
        const [employeeName, date, startTime, endTime, email] = response
          .match(/BOOK_SHIFT\((.*?)\)/)[1]
          .split('|');

        const employee = await EmployeeModel.findOne({
          name: { $regex: new RegExp(escapeRegex(employeeName), 'i') },
          userId: req.user.id
        });

        if (!employee) {
          return res.json({
            message: `Employee ${employeeName} not found. Please check the name and try again.`
          });
        }

        // Create shift event
        const shiftEvent = {
          title: employeeName,
          time: startTime,
          timeEnd: endTime,
          day: new Date(date).valueOf(),
          date: date,
          id: Date.now(),
          email: email || employee.email,
          company: employee.company
        };

        // Store in localStorage through frontend
        return res.json({
          message: `Shift booked successfully for ${employeeName} on ${date} from ${startTime} to ${endTime}.`,
          shiftEvent
        });
      } catch (error) {
        console.error('Shift booking error:', error);
        return res.json({
          message: 'Error booking shift. Please try again with the correct format.'
        });
      }
    }

    res.json({ message: response });
  } catch (error) {
    // keep the detail in the log. error.message names our api keys and billing state.
    console.error('AI Error:', error);
    if (error.response) {
      console.error('OpenAI API Error:', error.response.status, error.response.data);
    }

    let errorMessage = 'The assistant is unavailable right now. Please try again.';
    let status = 502;

    if (error.response?.status === 429) {
      errorMessage = 'The assistant is busy right now. Please try again in a moment.';
      status = 429;
    }

    res.status(status).json({ error: errorMessage });
  }
});

module.exports = router;