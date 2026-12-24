const FIVE_MINUTES = 5 * 60 * 1000

/** Adds messages to a conversation, keeping it in order and free of repeats. */
export const merge = (old, added) =>
  [...new Map([...old, ...added].map((m) => [m.id, m])).values()].sort((a, b) => a.id - b.id)

/** Whether a message begins a new run, rather than following on from the one before it. */
export const startsRun = (previous, message) =>
  !previous || previous.senderId !== message.senderId || new Date(message.sentAt) - new Date(previous.sentAt) > FIVE_MINUTES

/** Whether the newest message of a match came from the other owner and hasn't been read. */
export const isUnread = (match, newest, ownerId) =>
  !!newest && newest.senderId !== ownerId && newest.id > match.readUpTo

export const startsDay = (previous, message) =>
  !previous || new Date(previous.sentAt).toDateString() !== new Date(message.sentAt).toDateString()
