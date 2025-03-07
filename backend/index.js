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


const app = express();

dotenv.config();

const port = process.env.PORT || 5001;

const corsOptions = {
    origin: process.env.NODE_ENV === 'production'
        ? process.env.FRONTEND_URL
        : 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    credentials: true
};

app.use(cors(corsOptions));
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
    } catch (error) {
        console.error("Failed to connect to database. Server not started.");
        process.exit(1);
    }
})();

