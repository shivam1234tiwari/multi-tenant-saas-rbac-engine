const requiredEnv = [
    "PORT",
    "DB_HOST",
    "DB_PORT",
    "DB_NAME",
    "DB_USER",
    "DB_PASSWORD",
    "JWT_SECRET",
    "REDIS_URL",
    "RAZORPAY_KEY_ID",
    "RAZORPAY_KEY_SECRET",
    "RAZORPAY_WEBHOOK_SECRET"
];

const validateEnv = () => {
    const missingEnv = requiredEnv.filter(
        (key) => !process.env[key]
    );

    if (missingEnv.length > 0) {
        console.error(
            "Missing environment variables:",
            missingEnv.join(", ")
        );

        process.exit(1);
    }

    console.log(
        "Environment variables validated successfully!"
    );
};

module.exports = validateEnv;
