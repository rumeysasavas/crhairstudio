import { createBrowserClient } from '@supabase/ssr';

let client: ReturnType<typeof createBrowserClient> | undefined;

export function createClient() {
  if (!client) {
    client = createBrowserClient(
      'https://zfoylfzwpygvayggekcu.supabase.co'!,
     'sb_publishable_5uRx9tZMeT7G5XrAV4zCcw_-6D0SpaQ'
    );
  }
  return client;
}