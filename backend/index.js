const express = require('express')
const dotenv = require('dotenv')
const cors = require('cors')
const path = require('path')
const cookieParser = require('cookie-parser');
const connectDB = require('./connections/dbConnection')
const userroute = require('./routes/userRoutes')
const adminroute = require('./routes/adminRoutes')
const http = require('http')
const { initializeSocket } = require('./connections/socketConnection')
const { paymentStatus } = require('./controllers/paymentController')


const app = express();

dotenv.config();

const port = process.env.PORT || 5001;

app.post(
    '/api/users/razorpay-webhook',
    express.raw({ type: 'application/json' }),
    paymentStatus
);

const allowedOrigins = [
    'https://creepysnaturalcareacademy.com', // Production frontend
    'http://localhost:5173' // Dev frontend (Vite)
];

const corsOptions = {
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    credentials: true
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(cookieParser());

app.use((req, res, next) => {
    console.log(req.method, req.path, req.body);
    next();
});

app.use('/api/users', userroute);
app.use('/api/admin', adminroute);

app._router.stack.forEach((r) => {
    if (r.route && r.route.path) {
        console.log(`Registered route: ${r.route.path}`);
    }
});


const server = http.createServer(app);
const io = initializeSocket(server, corsOptions);
app.set("io", io);


(async () => {
    try {
        await connectDB();
        console.log("Database connected, starting server...");
        server.listen(port, "0.0.0.0", () => {
            console.log(`Server running on port ${port}`);
        });
        server.timeout = 600000;
        server.keepAliveTimeout = 600000;
        server.headersTimeout = 600000;

        console.log('Server timeouts set to 10 minutes');


        console.log('Server timeouts set to 30 minutes for large uploads');
    } catch (error) {
        console.error("Failed to connect to database. Server not started.");
        process.exit(1);
    }
})();

