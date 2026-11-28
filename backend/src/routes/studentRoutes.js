import express from "express";
import { supabase } from "../config/supabase.js";

const router = express.Router();

router.post("/register", async (req, res) => {
    const {
        fullName,
        email,
        phone,
        password,
        course
    } = req.body;

    if (!fullName || !email || !phone || !password || !course) {
        return res.status(400).json({
            message: "Please fill in all required fields."
        });
    }

    let newUser = null;

    try {
        // Find selected course
        const { data: courseData, error: courseError } =
            await supabase
                .from("courses")
                .select("id, course_name")
                .eq("course_name", course)
                .single();

        if (courseError || !courseData) {
            return res.status(400).json({
                message: "Selected course was not found."
            });
        }

        // Create student account securely
        const { data: authData, error: authError } =
            await supabase.auth.admin.createUser({
                email,
                password,
                email_confirm: false
            });


        if (authError) {
            if (
                authError.code === "user_already_exists"
        ||

        authError.message.toLowerCase().includes("already been registered")
            ) {
                return res.status(409).json({
                    message: "This email is already registered. Please log in instead."
                });
            }

            throw authError;
        }
        
        newUser = authData.user;

        if (!newUser || !newUser.id) {
            throw new Error("Supabase did not return a valid student ID.");
        }

        // Save student details
        const { error: studentError } = await supabase
            .from("students")
            .insert({
                id: newUser.id,
                full_name: fullName,
                email,
                phone
            });

        if (studentError) throw studentError;

        // Create enrollment
        const { error: enrollmentError } = await supabase
            .from("enrollments")
            .insert({
                student_id: newUser.id,
                course_id: courseData.id,
                status: "pending"
            });

        if (enrollmentError) throw enrollmentError;

        res.status(201).json({
            message: "Registration successful. Please proceed to payment.",
            studentId: newUser.id
        });

    } catch (error) {
        console.error("Registration error:", error.message);

        // Remove incomplete account if registration failed
        if (newUser) {
            await supabase.auth.admin.deleteUser(newUser.id);
        }

        res.status(500).json({
            message: "Registration could not be completed. Please try again."
        });
    }
});

export default router;