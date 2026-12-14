
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const {
    sendPasswordResetEmail
} = require("../services/emailService");

// ========================================
// REGISTER USER
// ========================================
const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Please provide name, email and password"
            });
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                message: "User already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email,
            password: hashedPassword
        });

        return res.status(201).json({
            message: "User registered successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error("Register Error:", error.message);

        return res.status(500).json({
            message: error.message
        });
    }
};

// ========================================
// LOGIN USER
// ========================================
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Please provide email and password"
            });
        }

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            {
                userId: user._id,
                role: user.role,
                tokenVersion: user.tokenVersion || 0
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        return res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error("Login Error:", error.message);

        return res.status(500).json({
            message: error.message
        });
    }
};

// ========================================
// FORGOT PASSWORD
// ========================================
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: "Please provide your email"
            });
        }

        const user = await User.findOne({
            email: email.trim()
        });

        const genericMessage = {
            message: "If an account exists with this email, a password reset link has been sent."
        };

        if (!user) {
            return res.status(200).json(genericMessage);
        }

        const resetToken = crypto
            .randomBytes(32)
            .toString("hex");

        const hashedToken = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        user.passwordResetToken = hashedToken;

        user.passwordResetExpires =
            Date.now() + 15 * 60 * 1000;

        await user.save();

        const resetUrl =
            `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

        try {
            await sendPasswordResetEmail(
                user.email,
                resetUrl
            );

        } catch (emailError) {
            user.passwordResetToken = undefined;
            user.passwordResetExpires = undefined;

            await user.save();

            throw emailError;
        }

        return res.status(200).json(genericMessage);

    } catch (error) {
        console.error("Forgot Password Error:", error.message);

        return res.status(500).json({
            message: "Unable to process your request right now"
        });
    }
};

// ========================================
// RESET PASSWORD
// ========================================
const resetPassword = async (req, res) => {
    try {
        const { token } = req.params;

        const { password, confirmPassword } = req.body;

        if (!password || !confirmPassword) {
            return res.status(400).json({
                message: "Please provide and confirm your new password"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters"
            });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({
                message: "Passwords do not match"
            });
        }

        const hashedToken = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        const user = await User.findOne({
            passwordResetToken: hashedToken,
            passwordResetExpires: {
                $gt: Date.now()
            }
        }).select(
            "+passwordResetToken +passwordResetExpires"
        );

        if (!user) {
            return res.status(400).json({
                message: "Invalid or expired password reset link"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        user.password = hashedPassword;

        // Invalidate previous login sessions
        user.tokenVersion = (user.tokenVersion || 0) + 1;

        // Clear reset token
        user.passwordResetToken = undefined;
        user.passwordResetExpires = undefined;

        await user.save();

        return res.status(200).json({
            message: "Password reset successful. Please log in with your new password."
        });

    } catch (error) {
        console.error("Reset Password Error:", error.message);

        return res.status(500).json({
            message: "Unable to reset password right now"
        });
    }
};

// ========================================
// EXPORT FUNCTIONS
// ========================================
module.exports = {
    registerUser,
    loginUser,
    forgotPassword,
    resetPassword
};