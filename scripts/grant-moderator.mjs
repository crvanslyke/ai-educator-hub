import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

if (!supabaseUrl || !serviceRoleKey || !adminEmail) {
  console.error(
    "Set SUPABASE_URL or VITE_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and ADMIN_EMAIL.",
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

async function findUserByEmail(email) {
  let page = 1;
  const perPage = 100;

  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage,
    });

    if (error) {
      throw error;
    }

    const user = data.users.find((candidate) => {
      return candidate.email?.toLowerCase() === email;
    });

    if (user) {
      return user;
    }

    if (data.users.length < perPage) {
      return null;
    }

    page += 1;
  }
}

const user = await findUserByEmail(adminEmail);

if (!user) {
  console.error(
    `No Supabase auth user found for ${adminEmail}. Sign in once with that email first, then run this again.`,
  );
  process.exit(1);
}

const { error: deleteError } = await supabase
  .from("user_roles")
  .delete()
  .eq("user_id", user.id);

if (deleteError) {
  throw deleteError;
}

const { error: insertError } = await supabase.from("user_roles").insert({
  user_id: user.id,
  role: "moderator",
});

if (insertError) {
  throw insertError;
}

console.log(`${adminEmail} is now a moderator and can access /admin.`);
