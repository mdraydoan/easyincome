import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  "https://wlebfqvlwpfftybprfjp.supabase.co",
  "sb_publishable_wrlcicEeY-1OBH2cKyzdDw_Np5JGB74"
);

const app = document.getElementById("app");

const style = document.createElement("style");
style.textContent = `
*{box-sizing:border-box}
body{margin:0;background:#101827;color:#fff;font-family:Arial,sans-serif}
#app{max-width:440px;margin:35px auto;padding:20px}
.card{background:#1d293b;padding:25px;border-radius:18px}
h1{color:#55dfa0;text-align:center}
h2{text-align:center}
input,button{width:100%;padding:14px;margin:8px 0;border-radius:9px;font-size:16px}
input{background:#101827;color:white;border:1px solid #526078}
button{background:#19a66a;color:white;border:0;font-weight:bold}
.switch{background:transparent;border:1px solid #526078}
.msg{color:#ffd477;text-align:center;overflow-wrap:anywhere}
.small{text-align:center;color:#bdc8d8;font-size:14px}
`;
document.head.appendChild(style);

let mode = "login";

function showAuth() {
  app.innerHTML = `
    <div class="card">
      <h1>EasyIncome</h1>
      <h2>${mode === "login" ? "Login" : "Create Account"}</h2>
      <form id="authForm">
        ${mode === "signup" ? `
          <input name="name" placeholder="আপনার নাম" required>
        ` : ""}
        <input name="email" type="email" placeholder="Gmail / Email" required>
        <input name="password" type="password" placeholder="Password (কমপক্ষে ৬ অক্ষর)" minlength="6" required>
        <button type="submit">${mode === "login" ? "Login" : "Register"}</button>
      </form>
      <button class="switch" id="switchBtn">
        ${mode === "login" ? "নতুন অ্যাকাউন্ট তৈরি করুন" : "আগে অ্যাকাউন্ট আছে? Login"}
      </button>
      <p class="msg" id="message"></p>
      <p class="small">Welcome to EasyIncome</p>
    </div>
  `;

  document.getElementById("switchBtn").onclick = () => {
    mode = mode === "login" ? "signup" : "login";
    showAuth();
  };

  document.getElementById("authForm").onsubmit = async (e) => {
    e.preventDefault();
    const form = new FormData(e.target);
    const email = form.get("email");
    const password = form.get("password");
    const message = document.getElementById("message");

    message.textContent = "অপেক্ষা করুন...";

    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: form.get("name") }
          }
        });
        if (error) throw error;

        message.textContent = data.session
          ? "অ্যাকাউন্ট তৈরি হয়েছে!"
          : "অ্যাকাউন্ট তৈরি হয়েছে। Gmail-এর Inbox খুলে Email confirmation সম্পন্ন করো।";
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password
        });
        if (error) throw error;
        await showDashboard();
      }
    } catch (error) {
      message.textContent = error.message;
    }
  };
}

async function showDashboard() {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    showAuth();
    return;
  }

  app.innerHTML = `
    <div class="card">
      <h1>EasyIncome</h1>
      <h2>Welcome!</h2>
      <p class="small" id="userEmail"></p>
      <p class="small">তোমার অ্যাকাউন্ট সফলভাবে লগইন হয়েছে।</p>
      <button id="logoutBtn">Logout</button>
    </div>
  `;

  document.getElementById("userEmail").textContent = user.email || "";
  document.getElementById("logoutBtn").onclick = async () => {
    await supabase.auth.signOut();
    mode = "login";
    showAuth();
  };
}

supabase.auth.onAuthStateChange((event, session) => {
  if (event === "SIGNED_IN" && session) {
    showDashboard();
  }
});

showAuth();
