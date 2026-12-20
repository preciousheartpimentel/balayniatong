/* ---------------------------------------------------------------
   1. Supabase Dashboard → Project Settings → API
   2. Paste the "Project URL" and the "anon public" key below.
   (The anon key is meant to be public — Row Level Security in
    supabase/schema.sql is what protects your data. NEVER paste the
    service_role key here.)
---------------------------------------------------------------- */
window.BNA_CONFIG = {
  SUPABASE_URL: 'https://eltdfwafpouazluabcwb.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_xd61qqqdqRJcdQQevpuNfw_-KPL0iiC',

  STORE_NAME: 'Balay ni Atong',
  LOW_STOCK_THRESHOLD: 3,     // items at or below this show "Few left" / "Low" in the inventory
  CURRENCY: 'PHP'
};
