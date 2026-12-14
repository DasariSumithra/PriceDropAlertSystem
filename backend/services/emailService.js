
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({

    service: "gmail",

    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }

});

// Existing price alert function
const sendPriceAlert = async (
    email,
    productTitle,
    currentPrice,
    targetPrice,
    productUrl
) => {

    const mailOptions = {

        from: process.env.EMAIL_USER,
        to: email,
        subject: "🎉 Price Drop Alert!",

        html: `
            <h2>🎉 Price Dropped!</h2>

            <h3>${productTitle}</h3>

            <p><strong>Current Price:</strong> ₹${currentPrice}</p>

            <p><strong>Your Target Price:</strong> ₹${targetPrice}</p>

            <p>Your desired price has been reached.</p>

            <a href="${productUrl}">View Product</a>

            <br><br>

            <p>Thank you for using Price Drop Alert System.</p>
        `
    };

    await transporter.sendMail(mailOptions);
};

// NEW: Password reset email
const sendPasswordResetEmail = async (email, resetUrl) => {

    const mailOptions = {

        from: process.env.EMAIL_USER,

        to: email,

        subject: "Reset Your Price Drop Alert Password",

        html: `
            <h2>Password Reset Request</h2>

            <p>We received a request to reset your password.</p>

            <p>Click the link below to create a new password:</p>

            <a href="${resetUrl}"
               style="padding: 10px 20px;
                      background-color: #2563eb;
                      color: white;
                      text-decoration: none;">
                Reset Password
            </a>

            <p>This link expires in 15 minutes.</p>

            <p>If you did not request this, you can ignore this email.</p>
        `
    };

    await transporter.sendMail(mailOptions);
};

module.exports = {
    sendPriceAlert,
    sendPasswordResetEmail
};