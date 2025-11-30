// -------------------------------------------------------
// ในส่วนนี้คือไฟล์บางส่วนที่ผมเรียกใช้ Format Time เอาให้มาดูเป็นตัวอย่างครับ ตอนทำ Intregrated Project ซึ่งอันนี้เป็นส่วนที่หลังจาก Clean Code เรียบร้อยแล้วครับ
// คำอธิบายจะอยู่ใน progression 14
// -------------------------------------------------------

import { formatToBangkokTime } from '../../utils/formatTime.js'; // เมื่อเรียกใช้ จะเรียกใช้ผ่าน Utils > formatTime.js ของ Frontend

async function loadDeclaredPlan() {
    try {
        const [resDeclare, resStdPlans] = await Promise.all([
            fetch(`${API_URL}/students/${getStudentId()}/declared-plan`, { headers: getAuth() }),
            fetch(`${API_URL}/study-plans`, { headers: getAuth() })
        ]);

        if (!resDeclare.ok) return;
        if (!resStdPlans.ok) { handleResponseError(resStdPlans); return; }

        const resultDeclare = await resDeclare.json();
        const allPlans = await resStdPlans.json();

        if (!resultDeclare || !resultDeclare.planId) {
            updatedUI('NOT_DECLARED', 'gray');
            return;
        }

        const plans = allPlans.find(plan => plan.id === resultDeclare.planId);

        // -------------------------------------------------------
        // \/\/\/\/ จุดนี้คือสิ่งที่ผมเรียกใช้ \/\/\/\/
        // -------------------------------------------------------
        const updatedformattedTime = formatToBangkokTime(resultDeclare.updatedAt || resultDeclare.createdAt);

        currentPlanId = resultDeclare.planId;
        planName = `${plans.planCode} - ${plans.nameEng}`;
        formattedTime = updatedformattedTime;

        // Cancelled
        if (resultDeclare.status === "CANCELLED") {
            hasDeclared = false;
            declareStatus.innerHTML = `Cancelled <b>${planName}</b> Plan on ${formattedTime}`;

            dropdown.value = "";
            title.textContent = "DECLARATION CANCELLED.";
            title.className = "ecors-title-cancelled"; 

            updatedUI('NOT_DECLARED', 'red');
        
        // Declared
        } else {
            hasDeclared = true;
            declareStatus.innerHTML = `Declared <b>${planName}</b> Plan on ${formattedTime}`;
            
            dropdown.value = String(plans.id);
            title.textContent = plans.nameEng;
 

             // Set Dropdown & Title
            updatedUI('DECLARED', 'green');
        }
    } catch (err) {
        console.error("Error loading declared plan:", err);
        showErrorDialog(err.message || "Error loading plan");
    }
}

async function main() {
    await initKeycloak();
    await fetchPlans();
    await loadDeclaredPlan();
}

try {
    main();
} catch (error) {
    console.error("An unhandled error occurred in main execution:", error);
    showErrorDialog("There is a problem. Please try again later.")
}