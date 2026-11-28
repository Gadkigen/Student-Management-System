const studentEmail = document.getElementById("student-email");
const studentCourse = document.getElementById("student-course");
const paymentStatus = document.getElementById("payment-status");
const logoutButton = document.getElementById("logout-button");
const whatsappSection = document.getElementById("whatsapp-section");
const whatsappLink = document.getElementById("whatsapp-link");

const accessToken = sessionStorage.getItem("gadTechAccessToken");

async function loadDashboard() {

    if (!accessToken) {
        window.location.href = "login.html";
        return;
    }

    try {
        const response = await fetch(
            "http://localhost:5000/api/dashboard",
            {
                headers: {
                    "Authorization": `Bearer ${accessToken}`
                }
            }
        );

        const result = await response.json();

        if (response.status === 401) {
            sessionStorage.clear();
            window.location.href = "login.html";
            return;
        }

        if (!response.ok) {
            throw new Error(result.message);
        }

        studentEmail.textContent =
            "Welcome, " + result.student.full_name +
            " (" + result.student.email + ")";

        studentCourse.textContent = result.courseName;

        paymentStatus.textContent = result.paymentStatus;

        if (result.whatsappAllowed) {
            whatsappSection.hidden = false;
            whatsappLink.hidden = true;
            whatsappSection.querySelector("p").textContent =
                "Payment verified! Your class invitation will appear here.";
        }

    } catch (error) {
        console.error("Dashboard error:", error);
        studentCourse.textContent = "Unable to load information.";
    }
}

logoutButton.addEventListener("click", () => {
    sessionStorage.clear();
    window.location.href = "login.html";
});

loadDashboard();