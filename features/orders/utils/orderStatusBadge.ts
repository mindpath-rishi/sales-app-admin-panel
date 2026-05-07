export function getOrderStatusBadgeClass(status?: string | null): string | null {
  if (!status) return null;

  switch (status) {
    case "Billed":
      return "status-badge status-badge-billed";
    case "recieved":
      return "status-badge status-badge-received";
    case "in-progress":
      return "status-badge status-badge-in-progress";
    case "cancel":
      return "status-badge status-badge-cancelled";
    default:
      return null;
  }
}

