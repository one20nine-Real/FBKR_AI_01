const env = (import.meta as ImportMeta & { env?: Record<string, string> }).env ?? {};
const supabaseUrl = env.VITE_SUPABASE_URL;
const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

async function supabaseRequest(path: string, init?: RequestInit) {
  if (!isSupabaseConfigured) throw new Error("Supabase 환경 변수가 없습니다.");
  const response = await fetch(`${supabaseUrl}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: supabaseAnonKey!,
      Authorization: `Bearer ${supabaseAnonKey}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (!response.ok) throw new Error(`Supabase 요청 실패: ${response.status}`);
  return response;
}

export async function getMenuLikeCounts(menuNames: string[]) {
  if (!isSupabaseConfigured) return {} as Record<string, number>;
  const query = menuNames.map((name) => `"${name.replaceAll('"', '\\"')}"`).join(",");
  const response = await supabaseRequest(`menu_likes?menu_name=in.(${encodeURIComponent(query)})&select=menu_name,like_count`);
  const rows = (await response.json()) as Array<{ menu_name: string; like_count: number }>;
  return Object.fromEntries(rows.map((row) => [row.menu_name, row.like_count]));
}

export async function incrementMenuLike(menuName: string) {
  const response = await supabaseRequest("rpc/increment_menu_like", {
    method: "POST",
    body: JSON.stringify({ p_menu_name: menuName }),
  });
  return (await response.json()) as number;
}
