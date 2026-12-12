// Pages render on the server, so pin the locale and timezone instead of using
// whatever the server happens to run in.
const dateTime = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/London",
});

export function formatDateTime(date: Date) {
  return dateTime.format(date);
}
