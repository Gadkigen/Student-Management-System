import express from "express";
import { supabaseAuth } from "../config/supabaseAuth.js";

const router = express.Router();

router.post("/login", async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: "Enter your email and password."
        });
    }

    try {
        const { data, error } =
            await supabaseAuth.auth.signInWithPassword({
                email,
                password
            });

        if (error) {
            return res.status(401).json({
                message: "Incorrect email or password."
            });
        }

        res.json({
            message: "Login successful.",
            accessToken: data.session.access_token,
            refreshToken: data.session.refresh_token,
            user: {
                id: data.user.id,
                email: data.user.email
            }
        });

    } catch (error) {
        console.error("Login error:", error.message);

        res.status(500).json({
            message: "Login could not be completed."
        });
    }
});

export default router;