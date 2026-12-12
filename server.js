cconst express = require('express');
const axios = require('axios');
const path = require('path');
const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public'))); 

const FAUCETPAY_API_KEY = process.env.FAUCETPAY_API_KEY;

// Demo Database (Memory me)
let users = {}; 

app.post('/api/claim', async (req, res) => {
    const { username, faucetpay_email } = req.body;

    if (!username || !faucetpay_email) {
        return res.status(400).json({ error: "Username and email required!" });
    }

    // Cooldown Check
    let user = users[username] || { lastClaim: 0 };
    const now = Date.now();
    if (now - user.lastClaim < 3600000) {
        return res.status(400).json({ error: "Please wait 60 minutes!" });
    }

    // FaucetPay API Call
    try {
        const response = await axios.post('https://faucetpay.io/api/v2/send', {
            idempotency_key: `claim-${username}-${now}`,
            to: faucetpay_email,
            amount: 10, // 10 Satoshi
            currency: 'BTC',
            ip_address: req.ip
        }, {
            headers: {
                'Authorization': `Bearer ${FAUCETPAY_API_KEY}`,
                'Content-Type': 'application/json'
            }
        });

        users[username] = { lastClaim: now };
        res.json({ success: true, message: "10 SAT Sent to your FaucetPay!" });

    } catch (error) {
        const msg = error.response?.data?.message || "Server Error";
        res.status(400).json({ error: msg });
    }
});

const port = process.env.PORT || 3000;
app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on port ${port}`);
});Enter
});
