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
    <style>
      .dash {font-family:Arial,sans-serif;padding:15px;color:#25164d}
      .header {background:linear-gradient(120deg,#5420df,#852eea);
        color:white;padding:22px;border-radius:18px}
      .welcome {background:#f0eaff;padding:15px;border-radius:14px;margin:15px 0}
      .balances {display:grid;grid-template-columns:1fr 1fr;gap:10px}
      .balance {background:#1877ee;color:white;padding:15px 10px;border-radius:14px}
      .bonus {background:#0cbd79}
      .balance h2 {font-size:22px}
      .actions {display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:18px 0}
      .action {padding:18px 5px;border:0;border-radius:13px;background:#eee6ff;color:#5420df;font-weight:bold;font-size:15px}
      .panel {padding:18px;background:white;border-radius:14px;box-shadow:0 2px 10px #ddd;margin:15px 0}
      .nav {display:flex;justify-content:space-around;background:white;padding:12px 2px;position:sticky;bottom:0;border-top:1px solid #ddd}
      .nav button {border:0;background:none;font-size:12px;color:#5420df}
    </style>

    <div class="dash">
      <div class="header">
        <h1>EasyIncome</h1>
        <p>Welcome to EasyIncome ❤️</p>
        <button id="logoutBtn">Logout</button>
      </div>

      <div class="welcome">
        <h2>স্বাগতম! 👋</h2>
        <p id="userEmail"></p>
        <p>তোমার অ্যাকাউন্ট সফলভাবে লগইন হয়েছে।</p>
      </div>

      <div class="balances">
        <div class="balance">
          Main Balance
          <h2>৳0.00</h2>
        </div>
        <div class="balance bonus">
          Bonus Balance
          <h2>৳0.00</h2>
        </div>
      </div>

      <div class="actions">
        <button class="action" data-page="Deposit">⬇ Deposit</button>
        <button class="action" data-page="Withdraw">⬆ Withdraw</button>
        <button class="action" data-page="Projects">📦 Projects</button>
        <button class="action" data-page="Referral">👥 Referral</button>
      </div>

      <div class="panel" id="pageContent">
        <h3>🏠 Home</h3>
        <p>EasyIncome-এ তোমাকে স্বাগতম!</p>
      </div>

      <div class="nav">
        <button data-page="Home">🏠<br>Home</button>
        <button data-page="Deposit">⬇<br>Deposit</button>
        <button data-page="Projects">📦<br>Projects</button>
        <button data-page="Referral">👥<br>Referral</button>
        <button data-page="Profile">👤<br>Profile</button>
      </div>
    </div>
  `;

  document.getElementById("userEmail").textContent = user.email || "";

  document.getElementById("logoutBtn").onclick = async () => {
    await supabase.auth.signOut();
    mode = "login";
    showAuth();
  };

  const pages = {
    Home: "<h3>🏠 Home</h3><p>স্বাগতম!</p>",
    Deposit: "<h3>⬇ Deposit</h3><p>সর্বনিম্ন জমা ৳200।</p>",
    Withdraw: "<h3>⬆ Withdraw</h3><p>সর্বনিম্ন উত্তোলন ৳500।</p>",
    Projects: "<h3>📦 Projects</h3><p>প্রজেক্ট শিগগিরই যুক্ত হবে।</p>",
    Referral: "<h3>👥 Referral</h3><p>রেফারেল বোনাস ৳99।</p>",
    Profile: "<h3>👤 Profile</h3><p>" + user.email + "</p>"
  };

  document.querySelectorAll("[data-page]").forEach(button => {
    button.onclick = () => {
      document.getElementById("pageContent").innerHTML =
        pages[button.dataset.page] || pages.Home;
    };
  });
}

supabase.auth.onAuthStateChange((event, session) => {
  if (event === "SIGNED_IN" && session) {
    showDashboard();
  }
});

showAuth();
