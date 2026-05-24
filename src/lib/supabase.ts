import { createClient } from "@supabase/supabase-js";
import { Database } from "./database.types";

const SUPABASE_URL = "https://uwmboxxculcbccszbegp.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV3bWJveHhjdWxjYmNjc3piZWdwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg4MDU2MjUsImV4cCI6MjA5NDM4MTYyNX0.E2_pCxAvVLqb2HgrEas9MwmPzDCgNFtmeG4uQ3_WZZI";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY);
