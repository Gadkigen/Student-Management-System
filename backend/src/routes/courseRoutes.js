import express from "express";
import { supabase } from "../config/supabase.js";

const router = express.Router();

router.get("/", async (req, res) => {
    const { data, error } = await supabase
        .from("courses")
        .select("id, course_name, fee_kes");

    if (error) {
        return res.status(500).json({
            message: "Could not retrieve courses"
        });
    }

    res.json(data);
});

export default router;