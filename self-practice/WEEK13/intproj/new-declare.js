import { keycloak, initKeycloak } from '../keycloak/auth.js';
import { formatToBangkokTime } from '../../utils/formatTime.js';
import { handleResponseError, confirmCancel, updatedDeclare, cancelComplete, showErrorDialog } from '../dialog/dialog.js';

const API_URL = import.meta.env.VITE_APP_URL;

const title = document.querySelector("#ecors-title")
const dropdown = document.querySelector(".ecors-dropdown-plan");

const declareBtn = document.querySelector(".ecors-button-declare");
const changeBtn = document.querySelector(".ecors-button-change");
const cancelBtn = document.querySelector(".ecors-button-cancel");

const declareStatus = document.querySelector(".ecors-declared-plan");
const indicatorsAni = document.querySelector('#indicators-ani');
const indicatorStatic = document.querySelector('#indicators');

let hasDeclared = false
let currentPlanId = null
let planName = null
let formattedTime = null

// Fetch Header

const getAuth = () => ({
    "Content-Type": "application/json",
    "Accept": "application/json",
    "Authorization": `Bearer ${keycloak.token}`
})

const getStudentId = () => keycloak.idTokenParsed.preferred_username || keycloak.subject;

/**
 * @param {string} mode - 'NOT_DECLARED', 'DECLARED', 'CANCELLED'
 * @param {string} color - 'gray', 'green', 'blue', 'yellow', 'red'
 */

function updatedUI(mode, color = "gray") {
    const colorClass = `indicator-${color}`

    indicatorsAni.className = ""
    indicatorsAni.classList.add(colorClass);

    indicatorStatic.className = "";
    indicatorStatic.classList.add(colorClass);

    if (mode === 'NOT_DECLARED') {
        declareBtn.classList.remove('hidden');
        changeBtn.classList.add('hidden')
        if (cancelBtn) cancelBtn.classList.add('hidden');
    } else {
        declareBtn.classList.add('hidden');
        changeBtn.classList.remove('hidden');
        if (cancelBtn) cancelBtn.classList.remove('hidden');
    }
    mainTextChange();
}

// BUSSINESS LOGIC
function mainTextChange() {
    const selectedPlanId = Number(dropdown.value);
    const hasSelection = dropdown.value !== "";
    const selectedPlanName = dropdown.options[dropdown.selectedIndex]?.textContent || "";

    // 1. จัดการ Title
    if (title) {
        if (!hasSelection && !hasDeclared) {
            title.textContent = "DECLARE YOUR MAJOR";
            if (title.classList.contains("ecors-title-cancelled")) {
                 title.className = "ecors-title-normal"; 
            }
        } else if (hasSelection) {
            title.textContent = selectedPlanName.split(" - ")[1]?.trim() || selectedPlanName;
        }
        
        if (!hasDeclared && formattedTime && currentPlanId) {
             title.textContent = "DECLARATION CANCELLED.";
             title.className = "ecors-title-cancelled";
        }
    }

    if (!hasDeclared) {
        declareBtn.disabled = !hasSelection;
        changeBtn.disabled = true; 
        if(cancelBtn) cancelBtn.disabled = true;

    } else {
        const isNewPlan = selectedPlanId !== currentPlanId;
        changeBtn.disabled = !(hasSelection && isNewPlan);
        
        if(cancelBtn) cancelBtn.disabled = false;
    }
}

async function fetchPlans() {
    try {
        const response = await fetch(`${API_URL}/study-plans`, { headers: getAuth() });
        if (!response.ok) { handleResponseError(response); return; }

        const data = await response.json();

        data.forEach((row) => {
            const option = document.createElement("option");
            option.value = row.id;
            option.textContent = `${row.planCode} - ${row.nameEng}`;
            option.className = 'ecors-plan-row';
            dropdown.appendChild(option);
        });

        dropdown.addEventListener("change", mainTextChange);
    } catch (err) {
        console.error("Error fetching plans:", err)
    }
}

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

// ERROR HANDLING
async function handlePlanError(response) {
    if (response.ok) return false;

    if (response.status === 404 || response.status === 409) {
        await handleResponseError(response);
        await resetPlan();
    } else {
        handleResponseError(response);
    }
    return true;
}

// RESET PLAN
async function resetPlan() {
    hasDeclared = false
    currentPlanId = null

    dropdown.value = "";
    declareStatus.textContent = "Declaration Status: Not Declared";

    if (title) {
        title.textContent = "DECLARE YOUR MAJOR";
    }

    updatedUI('NOT_DECLARED', 'gray');
}

// POST METHOD
async function declarePlan() {
    const planId = Number(dropdown.value);
    const selectedName = dropdown.options[dropdown.selectedIndex]?.textContent;

    try {
        const response = await fetch(`${API_URL}/students/${getStudentId()}/declared-plan`, {
            method: "POST",
            headers: getAuth(),
            body: JSON.stringify({ planId })
        });

        // ERROR HANDLING
        if (await handlePlanError(response)) return;

        const result = await response.json();
        formattedTime = formatToBangkokTime(result.updatedAt || result.createdAt);
        
        planName = selectedName;
        hasDeclared = true;
        currentPlanId = result.planId;

        declareStatus.textContent = `Declared ${planName} plan on ${formattedTime}`;

        updatedUI('DECLARED', 'blue');
    } catch (err) {
        console.error(err);
        showErrorDialog("There is a problem, Please try again later.")
    }
}

// PUT METHOD
async function changePlan() {
    const newPlanId = Number(dropdown.value);
    const selectedName = dropdown.options[dropdown.selectedIndex]?.textContent;

    try {
        const response = await fetch(`${API_URL}/students/${getStudentId()}/declared-plan`, {
            method: "PUT",
            headers: getAuth(),
            body: JSON.stringify({ planId: newPlanId })
        });

        // ERROR HANDLING
        if (await handlePlanError(response)) return false;

        const result = await response.json();

        formattedTime = formatToBangkokTime(result.updatedAt || result.createdAt);
        planName = selectedName; 
        currentPlanId = result.planId;

        declareStatus.textContent = `Declared ${planName} plan on ${formattedTime}`;

        currentPlanId = result.planId;
        updatedDeclare()

        updatedUI('DECLARED', 'yellow')
    } catch (err) {
        console.error(err);
        showErrorDialog("There is a problem, Please try again later.")
    }
}

export async function cancelPlan() {
    try {
        const response = await fetch(`${API_URL}/students/${getStudentId()}/declared-plan`, {
            method: "DELETE",
            headers: getAuth(),
        });

        // ERROR HANDLING
        if (await handlePlanError(response)) return false;

        const result = await response.json();
        const updatedFormattedTime = formatToBangkokTime(result.updatedAt || result.createdAt);

        hasDeclared = false;
        formattedTime =  updatedFormattedTime;

        declareStatus.textContent = `Cancelled ${planName} plan on ${formattedTime}`;
        dropdown.value = "";
        title.textContent = "DECLARATION CANCELLED.";

        updatedUI('NOT_DECLARED', 'red');

        return true;

    } catch (err) {
        console.error(err);
        showErrorDialog("There is a problem, Please try again later.")
    }
}

// EVENT LISTENERS & INIT

declareBtn.addEventListener("click", declarePlan);
changeBtn.addEventListener("click", changePlan);

if (cancelBtn) {
    cancelBtn.addEventListener("click", () => {
        const name = planName || dropdown.options[dropdown.selectedIndex]?.textContent || "plan";
        const time = formattedTime;

        confirmCancel({
            messageHTML: `You have declared <b>${name}</b> as your plan on ${time}. Are you sure you want to cancel this declaration?`,
            onConfirm: async () => {
                const isSuccess = await cancelPlan();
                if (isSuccess) cancelComplete();
            }
        });
    });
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