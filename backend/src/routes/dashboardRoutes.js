import express from "express";
import { supabase } from "../config/supabase.js";
import { supabaseAuth } from "../config/supabaseAuth.js";

const router = express.Router();

router.get("/", async (req, res) => {
    try {
        const token = req.headers.authorization?.replace("Bearer ", "");

        if (!token) {
            return res.status(401).json({
                message: "Please log in first."
            });
        }

        const { data: authData, error: authError } =
            await supabaseAuth.auth.getUser(token);

        if (authError || !authData.user) {
            return res.status(401).json({
                message: "Your session is invalid. Please log in again."
            });
        }

        const userId = authData.user.id;

        const { data: student, error: studentError } = await supabase
            .from("students")
            .select("full_name, email")
            .eq("id", userId)
            .single();

        if (studentError) throw studentError;

        const { data: enrollment, error: enrollmentError } =
            await supabase
                .from("enrollments")
                .select("id, course_id, status")
                .eq("student_id", userId)
                .order("created_at", { ascending: false })
                .limit(1)
                .maybeSingle();

        if (enrollmentError) throw enrollmentError;

        let courseName = "No course selected";
        let paymentStatus = "No payment record";
        let whatsappAllowed = false;

        if (enrollment) {
            const { data: course } = await supabase
                .from("courses")
                .select("course_name")
                .eq("id", enrollment.course_id)
                .single();

            if (course) courseName = course.course_name;

            const { data: payment } = await supabase
                .from("payments")
                .select("status")
                .eq("enrollment_id", enrollment.id)
                .eq("status", "paid")
                .limit(1)
                .maybeSingle();

            if (payment) {
                paymentStatus = "Paid";
                whatsappAllowed = true;
            } else {
                paymentStatus = "Pending";
            }
        }

        res.json({
            student,
            courseName,
            paymentStatus,
            whatsappAllowed
        });

    } catch (error) {
        console.error("Dashboard error:", error.message);

        res.status(500).json({
            message: "Could not load dashboard information."
        });
    }
});

export default router;