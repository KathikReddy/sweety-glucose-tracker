export function exportReport(report) {
  if (!report?.readings?.length) return;

  const rows = [
    ["Sweety - Glucose Report"],
    ["Report type", report.type],
    ["Start date", report.dateRange.startDate],
    ["End date", report.dateRange.endDate],
    [],
    ["Highest (mg/dL)", report.summary.highest],
    ["Lowest (mg/dL)", report.summary.lowest],
    ["Average (mg/dL)", report.summary.average],
    ["Total readings", report.summary.count],
    [],
    ["Date", "Time slot", "Glucose (mg/dL)"],
    ...report.readings.map((reading) => [
      reading.reading_date,
      reading.slot_label || reading.time_slot,
      reading.value,
    ]),
  ];

  const csv = rows
    .map((row) =>
      row
        .map(
          (value) =>
            `"${String(value ?? "").replaceAll('"', '""')}"`
        )
        .join(",")
    )
    .join("\r\n");

  const blob = new Blob(["\uFEFF", csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `sweety-${report.type}-${report.selectedDate}.csv`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}