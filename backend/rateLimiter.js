import rateLimit from "express-rate-limit";

const loginLimiter = rateLimit({
    windowMs: 1 * 60 * 1000,

    max: 5,

    message: {
        success: false,
        message: "Too many login attempts. Please try again after 1 minute."
    },

    standardHeaders: true,
    legacyHeaders: false
});

export default loginLimiter;