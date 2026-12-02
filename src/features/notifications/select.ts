/**
 * Columns for a notification plus what its text needs: who did it, and which request.
 * Shared by the server (page) and the browser (live toast and dropdown), so both get the same shape.
 */
export const NOTIFICATION_SELECT = `
  id, type, request_id, data, read_at, created_at,
  actor:profiles!actor_id (full_name),
  request:blood_requests!request_id (hospital_name, blood_group, district)
` as const;
