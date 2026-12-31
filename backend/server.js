import dns from 'node:dns';

// DNS configuration for MongoDB Atlas (local dev SRV workaround)
dns.setServers(['8.8.8.8', '1.1.1.1']);

import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import http from 'http';

import { connectDB } from "./config/db.js";
import Setting from "./models/setting.model.js";
import authRouter from "./routes/auth.routes.js";
import userRouter from "./routes/user.routes.js";
import propertyRouter from "./routes/property.routes.js";
import inquiryRouter from "./routes/inquiry.routes.js";
import wishlistRouter from "./routes/wishlist.routes.js";
import contactRouter from "./routes/contact.routes.js";
import adminRouter from "./routes/admin.routes.js";
import chatRouter from "./routes/chat.routes.js";

import { Server } from "socket.io";

const app = express();
const PORT = process.env.PORT || 5000;

// DB Connection
connectDB();

// Middleware
const envOrigins = (process.env.CLIENT_URLS || process.env.CLIENT_URL || "")
    .split(",")
    .map((origin) => origin.trim().replace(/^["']|["']$/g, "").replace(/\/+$/, ""))
    .filter(Boolean);

const allowedOrigins = Array.from(
    new Set(["http://localhost:5173", ...envOrigins])
);

const isOriginAllowed = (origin) => {
    if (!origin) return true;
    const normalized = origin.trim().replace(/\/+$/, "");
    return allowedOrigins.includes(normalized);
};

app.use(cors({
    origin: function (origin, callback) {
        if (isOriginAllowed(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true
}));

app.use(express.json());

// Routes
app.use("/api/auth", authRouter);
app.use("/api/user", userRouter);
app.use("/api/property", propertyRouter);
app.use("/api/inquiry", inquiryRouter);
app.use("/api/wishlist", wishlistRouter);
app.use("/api/contact", contactRouter);
app.use("/api/admin", adminRouter);
app.use("/api/chat", chatRouter);

// Public Settings Route (for maintenance mode check on frontend startup)
app.get("/api/settings/public", async (req, res) => {
    try {
        let settings = await Setting.findOne({ key: "global" }).select(
            "siteName maintenanceMode allowRegistrations"
        );

        if (!settings) {
            settings = {
                siteName: "NestGen",
                maintenanceMode: false,
                allowRegistrations: true,
            };
        }

        res.status(200).json({
            success: true,
            siteName: settings.siteName,
            maintenanceMode: Boolean(settings.maintenanceMode),
            allowRegistrations: Boolean(settings.allowRegistrations),
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch public settings",
        });
    }
});

// Public Route to subscribe for maintenance-end email alert
app.post("/api/settings/notify", async (req, res) => {
    try {
        const rawEmail = req.body?.email || "";
        const email = rawEmail.trim().toLowerCase();

        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email address.",
            });
        }

        await Setting.findOneAndUpdate(
            { key: "global" },
            { $addToSet: { notifySubscribers: email } },
            { upsert: true, new: true }
        );

        res.status(200).json({
            success: true,
            message: "Subscribed for launch alert.",
        });
    } catch (error) {
        console.error("Notify subscribe error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to save email.",
        });
    }
});

// Default Route
app.get('/', (req, res) => {
    res.send('API WORKING');
});

// Clean CORS Error Handler
app.use((err, req, res, next) => {
    if (err?.message === "Not allowed by CORS") {
        return res.status(403).json({
            success: false,
            message: "Not allowed by CORS",
        });
    }
    next(err);
});

const server = http.createServer(app);

// Socket.IO Setup
const io = new Server(server, {
    cors: {
        origin: function (origin, callback) {
            if (isOriginAllowed(origin)) {
                callback(null, true);
            } else {
                callback(new Error('Not allowed by CORS'));
            }
        },
        methods: ["GET", "POST"],
        credentials: true,
    },
});

io.on('connection', (socket) => {

    socket.on('joinChat', (chatId) => {
        socket.join(chatId);
    });

    socket.on('sendMessage', (data) => {
        io.to(data.chatId).emit('receiveMessage', data);
    });

    socket.on('disconnect', () => {
        console.log('User disconnected');
    });

});

// Start Server
server.listen(PORT, () => {
    console.log(`Server started on http://localhost:${PORT}`);
});