const express = require('express');
const OpenAI = require('openai');
const EmployeeModel = require('../models/employee');
const LeaveModel = require('../models/leave');
const { authenticateToken } = require('../middleware/auth');
const { createUserScopedRecord } = require('../middleware/userScoping');

const router = express.Router();

// Apply authentication to all routes
router.use(authenticateToken);

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// AI Chat endpoint
router.post('/chat', async (req, res) => {
  const { messages } = req.body;

  try {
    // Define system prompt
    const systemPrompt = `You are an AI assistant for an employee management system. You can help with:
    - Scheduling employee shifts
    - Booking time off
    - Managing employee details
    - Answering HR questions

    When booking shifts, use the following format:
    BOOK_SHIFT(employeeName|date|startTime|endTime|email)

    When booking leave, use the following format:
    BOOK_LEAVE(employeeName|startDate|endDate|type|description)

    Always respond in a professional and helpful manner.`;

    const chatCompletion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages
      ],
      temperature: 0.7,
    });

    const response = chatCompletion.choices[0].message.content;

    // Parse the response for actionable commands
    if (response.includes('BOOK_LEAVE')) {
      try {
        // Extract details and create leave request
        const [employeeName, startDate, endDate, type, description] = response
          .match(/BOOK_LEAVE\((.*?)\)/)[1]
          .split('|');

        // Find the employee by name (user-scoped)
        const employee = await EmployeeModel.findOne({
          name: { $regex: new RegExp(employeeName, 'i') },
          userId: req.user.id
        });

        if (!employee) {
          return res.json({ message: `Employee ${employeeName} not found. Please check the name and try again.` });
        }

        // Calculate used days
        const start = new Date(startDate);
        const end = new Date(endDate);
        const usedDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

        // Create leave request (user-scoped)
        const leaveData = {
          employeeId: employee._id,
          startDate: start,
          endDate: end,
          type: type || 'vacation',
          description: description || '',
          usedDays
        };

        const leave = await createUserScopedRecord(LeaveModel, req.user.id, leaveData);

        // Update existing leave record or create new one (user-scoped)
        const existingLeave = await LeaveModel.findOne({
          employeeId: employee._id,
          userId: req.user.id
        });
        if (existingLeave) {
          existingLeave.usedDays += usedDays;
          await existingLeave.save();
        }

        console.log('Leave booked:', leave);

        return res.json({
          message: `Leave booked successfully for ${employeeName} from ${startDate} to ${endDate}. ${usedDays} days have been deducted from their allowance.`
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
          name: { $regex: new RegExp(employeeName, 'i') },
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
    console.error('AI Error:', error);
    res.status(500).json({ error: 'AI processing failed' });
  }
});

module.exports = router;