export const getReportRange = (type, selectedDate) => {
  const [year, month] = selectedDate.split("-").map(Number);

  const formatDate = (date) => {
    return date.toISOString().slice(0, 10);
  };

  if (type === "daily") {
    return {
      startDate: selectedDate,
      endDate: selectedDate,
    };
  }

  if (type === "month-to-date") {
    return {
      startDate: `${selectedDate.slice(0, 7)}-01`,
      endDate: selectedDate,
    };
  }

  if (type === "monthly") {
    return {
      startDate: formatDate(
        new Date(Date.UTC(year, month - 2, 1))
      ),
      endDate: formatDate(
        new Date(Date.UTC(year, month - 1, 0))
      ),
    };
  }

  throw new Error("Invalid report type.");
};