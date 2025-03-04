const socketIo = require("socket.io");

let io;
const adminSockets = new Set(); 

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

        socket.on("disconnect", () => {
            adminSockets.delete(socket);
            console.log(`Client disconnected: ${socket.id}`);
        });
    });

    return io;
};

const sendNotificationToAdmins = (notification) => {
    io.emit("new_course_purchase", notification);
};

module.exports = { initializeSocket, sendNotificationToAdmins };
