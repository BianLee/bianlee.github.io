// Stands in for the parts of Supabase's library that the game doesn't use, live updates and file storage, which are nearly half of it.
// supabase-js makes one of each as it starts. When the game needs one for real, such as storage for players' photos,
// take its --alias out of the build line in package.json.
export class RealtimeClient { async setAuth() {} }
export class StorageClient {}
export class StorageApiError extends Error {}
