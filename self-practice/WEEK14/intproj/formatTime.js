export const formatToBangkokTime = (inputDateTime) => {
  if (!inputDateTime) {
    return null;
  }

  const date = new Date(inputDateTime);
  const myTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  
  const options = {
    timeZone: myTimeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  };

  const formattedDateTime = date.toLocaleString('en-GB', options);
  const finalDateTime = `${formattedDateTime} (${myTimeZone})`;

  return finalDateTime;
}