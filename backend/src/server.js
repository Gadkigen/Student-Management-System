import dashboardRoutes from "./routes/dashboardRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import cors from "cors";
import studentRoutes from "./routes/studentRoutes.js";
import courseRoutes from "./routes/courseRoutes.js";
import express from "express";
import dotenv from "dotenv";
import helmet from "helmet";
import { supabase } from "./config/supabase.js";

dotenv.config();

const app = express();

app.use(helmet());
app.use(express.json());
app.use(cors({
    origin: ["http://127.0.0.1:5500", 
    "http://localhost:5500"]
}));
app.use("/api/students", studentRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);

// Test backend
app.get("/", (req, res) => {
    res.json({
        message: "Gad Tech College API is running!"
    });
});

// Test Supabase database
app.get("/api/test-db", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("courses")
            .select("id, course_name");

        if (error) {
            throw error;
        }

        res.json({
            message: "Supabase connected successfully!",
            courses: data
        });

    } catch (error) {
        console.error("Database error:", error.message);

        res.status(500).json({
            message: "Database connection failed."
        });
    }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});