// 集中讀取環境變數；缺少必要變數時在使用當下拋出清楚的錯誤。
function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`缺少環境變數 ${name}（請參考 .env.example）`);
  return value;
}

export const env = {
  get appUrl() {
    // 未設定時使用 Vercel 自動提供的正式網址（不含 https://），首次部署不必先知道網址
    const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
    const url = process.env.NEXT_PUBLIC_APP_URL || (vercelHost ? `https://${vercelHost}` : "http://localhost:3000");
    return url.replace(/\/$/, "");
  },
  get supabaseUrl() {
    return required("NEXT_PUBLIC_SUPABASE_URL");
  },
  get supabaseAnonKey() {
    return required("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  },
  get supabaseServiceRoleKey() {
    return required("SUPABASE_SERVICE_ROLE_KEY");
  },
  get encryptionKey() {
    return required("ENCRYPTION_KEY");
  },
  get anthropicModel() {
    return process.env.ANTHROPIC_MODEL || "claude-opus-5-5";
  },
  // 選填：未設定時不使用向量搜尋，改為把整份知識庫交給 AI（見 lib/knowledge.ts）
  get hasEmbeddings() {
    return !!process.env.OPENAI_API_KEY;
  },
  get stripeSecretKey() {
    return required("STRIPE_SECRET_KEY");
  },
  get stripeWebhookSecret() {
    return required("STRIPE_WEBHOOK_SECRET");
  },
  get stripePriceIdPro() {
    return required("STRIPE_PRICE_ID_PRO");
  },
  get resendApiKey() {
    return process.env.RESEND_API_KEY;
  },
  get emailFrom() {
    return process.env.EMAIL_FROM || "AI 客服通知 <onboarding@resend.dev>";
  },
};
