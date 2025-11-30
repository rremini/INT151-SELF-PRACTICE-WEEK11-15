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
