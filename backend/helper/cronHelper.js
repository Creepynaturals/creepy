// In a separate file, e.g., `jobs/cleanupStalePayments.js`
const Purchase = require('../models/purchaseModel'); // Adjust path
const cron = require('node-cron'); // npm install node-cron

const cleanupStalePayments = async () => {
    console.log('Running stale payment cleanup job...');
    const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000); // 30 minutes

    try {
        const result = await Purchase.updateMany(
            {
                "payment.status": "Pending",
                "createdAt": { $lt: thirtyMinutesAgo } // Older than 30 minutes
            },
            {
                $set: {
                    "payment.status": "Abandoned",
                    "payment.failureReason": "Payment attempt abandoned or expired (automatic cleanup)"
                }
            }
        );
        console.log(`Cleaned up ${result.modifiedCount} stale pending payments.`);
    } catch (error) {
        console.error("Error during stale payment cleanup:", error);
    }
};

cron.schedule('0 * * * *', cleanupStalePayments); 
module.exports = cleanupStalePayments; 