const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const app = express();
const PORT = 3000;

// Middleware to process data
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve frontend files automatically from the 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// In-Memory Database Simulation (Resets when server restarts)
// Replace these dummy numbers with virtual numbers purchased from your SMS provider
let phoneNumbers = [
    { id: "1", number: "+15550192834", country: "USA", label: "+1 (555) 019-2834" },
    { id: "2", number: "+447700900077", country: "UK", label: "+44 7700 900077" },
    { id: "3", number: "+15550149921", country: "Canada", label: "+1 (555) 014-9921" }
];

let messages = [
    { id: 101, numberId: "1", from: "System", text: "Welcome to your temporary USA number! Waiting for SMS...", time: "Just Now" }
];

// --- API ENDPOINTS FOR THE FRONTEND ---

// 1. Get list of available phone numbers
app.get('/api/numbers', (req, res) => {
    res.json(phoneNumbers);
});

// 2. Get messages belonging to a specific phone number
app.get('/api/messages/:numberId', (req, res) => {
    const numId = req.params.numberId;
    const filteredMessages = messages.filter(msg => msg.numberId === numId);
    // Return newest messages first
    res.json(filteredMessages.reverse());
});


// --- WEBHOOK ENDPOINT FOR TELECOM PROVIDERS ---

// 3. Receive Incoming live SMS (Point Twilio / Vonage Webhooks to this URL)
// Example for standard Twilio webhook payload shape
app.post('/webhook/sms', (req, res) => {
    const fromNumber = req.body.From || "Unknown Sender";
    const bodyText = req.body.Body || "";
    const toNumRaw = req.body.To || ""; // The virtual number that received it

    // Find which number in our database matches the target recipient
    const matchedNumber = phoneNumbers.find(p => p.number === toNumRaw.replace(/\s+/g, ''));

    if (matchedNumber) {
        const newMsg = {
            id: Date.now(),
            numberId: matchedNumber.id,
            from: fromNumber,
            text: bodyText,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        messages.push(newMsg);
        console.log(`[SMS Received] To: ${toNumRaw} | From: ${fromNumber} | Msg: ${bodyText}`);
    }

    // Always respond with 200 HTTP success code to the provider
    res.status(200).send('<Response></Response>'); 
});

// Start Server
app.listen(PORT, () => {
    console.log(`===================================================`);
    console.log(` Temp Number Server running at http://localhost:${PORT}`);
    console.log(` Connect live webhooks to http://your-domain.com/webhook/sms`);
    console.log(`===================================================`);
});