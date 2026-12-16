export const todayDate = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

export const formatDate = (date) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString(
    "en-IN",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }
  );

export const TIME_SLOTS = [
  {
    value: "morning",
    label: "Morning (fasting)",
    short: "Morning",
  },
  {
    value: "after_breakfast",
    label: "After breakfast",
    short: "Breakfast",
  },
  {
    value: "after_lunch",
    label: "After lunch",
    short: "Lunch",
  },
  {
    value: "after_dinner",
    label: "After dinner",
    short: "Dinner",
  },
];

export const slotLabel = (value) =>
  TIME_SLOTS.find((slot) => slot.value === value)?.label ||
  value;

export const initials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");