const courseSelect = document.getElementById("select-course");

async function loadCourses() {
    try {
        const response = await fetch("http://localhost:5000/api/courses");

        if (!response.ok) {
            throw new Error("Could not load courses");
        }

        const courses = await response.json();

        courseSelect.innerHTML = `
            <option value="">Select a course</option>
        `;

        courses.forEach(course => {
            const option = document.createElement("option");

            option.value = course.course_name;
            option.textContent = course.course_name;

            courseSelect.appendChild(option);
        });

    } catch (error) {
        console.error("Course loading error:", error);
        courseSelect.innerHTML = `
            <option value="">Unable to load courses</option>
        `;
    }
}

loadCourses();

const registrationForm = document.getElementById("registration-form");

registrationForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(registrationForm);

    const studentData = {
        fullName: formData.get("fullName"),
        email: formData.get("email"),
        phone: formData.get("phone"),
        password: formData.get("password"),
        course: formData.get("course")
    };

    try {
        const response = await fetch(
            "http://localhost:5000/api/students/register",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(studentData)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        alert(result.message);
        registrationForm.reset();

    } catch (error) {
        alert(error.message || "Registration failed. Please try again.");
        console.error(error);
    }
});