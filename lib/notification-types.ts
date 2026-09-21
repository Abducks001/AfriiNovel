export const NOTIFICATION_TYPE_CONFIG: Record<
  string,
  { label: string; description: string; icon: string }
> = {
  NEW_CHAPTER: {
    label: "New Chapter",
    description: "A new chapter was published in a novel you follow or own.",
    icon: "book-open",
  },
  NOVEL_APPROVED: {
    label: "Novel Approved",
    description: "Your submitted novel passed review and is now live.",
    icon: "check-circle",
  },
  NOVEL_REJECTED: {
    label: "Novel Rejected",
    description: "Your submitted novel did not pass review.",
    icon: "x-circle",
  },
  PUBLISHER_APPROVED: {
    label: "Publisher Approved",
    description: "Your publisher application was approved.",
    icon: "award",
  },
  PUBLISHER_REJECTED: {
    label: "Publisher Rejected",
    description: "Your publisher application was not approved.",
    icon: "x-circle",
  },
  REVIEW_ACTIVITY: {
    label: "Review Activity",
    description: "Someone left a review or rating on your novel.",
    icon: "message-square",
  },
  SYSTEM_ANNOUNCEMENT: {
    label: "System Announcement",
    description: "Important updates from the AfriiNovel team.",
    icon: "megaphone",
  },
  NEW_REVIEW: {
    label: "New Review",
    description: "A new review was posted.",
    icon: "star",
  },
  NEW_RATING: {
    label: "New Rating",
    description: "A new rating was submitted.",
    icon: "star",
  },
  NEW_PURCHASE: {
    label: "New Purchase",
    description: "A purchase was completed.",
    icon: "shopping-bag",
  },
  NEW_MESSAGE: {
    label: "New Message",
    description: "You received a new message.",
    icon: "mail",
  },
  PLATFORM_ALERT: {
    label: "Platform Alert",
    description: "General platform notification.",
    icon: "info",
  },
};

export function getNotificationTypeConfig(type: string) {
  return NOTIFICATION_TYPE_CONFIG[type] ?? {
    label: type.replace(/_/g, " "),
    description: "Notification",
    icon: "info",
  };
}
