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
