const socketIo = require("socket.io");

let io;
const adminSockets = new Set();
const userSockets = new Set();

const initializeSocket = (server, corsOptions) => {
    io = socketIo(server, {
        cors: corsOptions,
    });

    io.on("connection", (socket) => {
        console.log("New client connected:", socket.id);

        socket.on("admin_connected", () => {
            adminSockets.add(socket);
            console.log(`Admin connected: ${socket.id}`);
        });

        socket.on("user_connected", () => {
            userSockets.add(socket);
            console.log(`User connected: ${socket.id}`);
        });

        socket.on("disconnect", () => {
            adminSockets.delete(socket);
            console.log(`Client disconnected: ${socket.id}`);
        });
    });

    return io;
};

const sendNotificationToAdmins = (eventType, notification) => {
    console.log(eventType, "type");

    adminSockets.forEach((socket) => {
        if (eventType === "Course Purchase") {
            socket.emit("new_course_purchase", notification);
        } else if (eventType === "new_user") {
            socket.emit("new_user_registered", notification);
        } else if (eventType === "new_review") {
            socket.emit("new_review", notification);
        } else if (eventType === 'enquiry') {
            socket.emit('enquiry', notification)
        }
        else {
            console.warn("Unknown event type:", eventType);
        }
    });
};

const sendNotificationToClients = (eventType, notification) => {
    if (eventType === "new_course") {
        io.emit("new_course_added", notification);
    } else {
        console.warn("Unknown event type:", eventType);
    }
};

module.exports = { initializeSocket, sendNotificationToAdmins, sendNotificationToClients };
