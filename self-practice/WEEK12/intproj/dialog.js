export async function handleResponseError(response) {
      let errorMsg = "There is a problem. Please try again later.";

      try {
            const resClone = response.clone(); 
            const fetchErrMsg = await resClone.json();
            if (fetchErrMsg.message && response.status !== 500) {
                  errorMsg = fetchErrMsg.message;
            }
      } catch (err) {
            console.error("Cannot parse error response", err);
      }

      showErrorDialog(errorMsg);
}