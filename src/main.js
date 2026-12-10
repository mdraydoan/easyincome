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
  if (window.location.pathname === "/admin") {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      showAuth();
      return;
    }

    const { data: profile, error } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (error || profile?.role !== "admin") {
      app.innerHTML = "<h2>Admin Access Denied</h2>";
      return;
    }
  }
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
  <button class="action" data-page="Admin">🛠 Admin Panel</button>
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

  const content = document.getElementById("pageContent");

  async function openPage(page) {
    if (page === "Deposit") {
      content.innerHTML = `
        <h3>⬇ টাকা জমা (Deposit)</h3>
        <p>সর্বনিম্ন জমা: ৳২০০</p>

        <label>পেমেন্ট মাধ্যম</label>
        <select id="paymentMethod">
          <option value="bkash">bKash</option>
          <option value="nagad">Nagad</option>
        </select>

        <p id="paymentNumber"></p>

        <form id="depositForm">
          <p>টাকার পরিমাণ</p>
          <input id="depositAmount" type="number"
            min="200" placeholder="টাকার পরিমাণ" required />

          <p>Transaction ID</p>
          <input id="transactionId" type="text"
            placeholder="Transaction ID" required />

          <button type="submit">Submit Deposit</button>
          <p id="depositMessage"></p>
        </form>
      `;

      const { data: settings, error } = await supabase
        .from("site_settings")
        .select("minimum_deposit,maximum_deposit,bkash_number,nagad_number")
        .eq("id", 1)
        .maybeSingle();

      if (error || !settings) {
        document.getElementById("paymentNumber").textContent =
          "পেমেন্ট সেটিংস পাওয়া যায়নি।";
        return;
      }

      const methodInput = document.getElementById("paymentMethod");
      const numberText = document.getElementById("paymentNumber");

      function showNumber() {
        const number = methodInput.value === "bkash"
          ? settings.bkash_number
          : settings.nagad_number;

        numberText.textContent =
          "Send Money Number: " + (number || "নম্বর এখনো দেওয়া হয়নি");
      }

      methodInput.onchange = showNumber;
      showNumber();

      document.getElementById("depositForm").onsubmit =
        async (event) => {
          event.preventDefault();

          const message = document.getElementById("depositMessage");
          const amount = Number(
            document.getElementById("depositAmount").value
          );
          const transactionId =
            document.getElementById("transactionId").value.trim();

          const minimum = Number(settings.minimum_deposit || 200);
          const maximum = Number(settings.maximum_deposit || 0);

          if (!Number.isFinite(amount) || amount < minimum) {
            message.textContent = "সর্বনিম্ন Deposit ৳২০০।";
            return;
          }

          if (maximum > 0 && amount > maximum) {
            message.textContent = "সর্বোচ্চ Deposit সীমা অতিক্রম হয়েছে।";
            return;
          }

          if (!transactionId) {
            message.textContent = "Transaction ID লিখুন।";
            return;
          }

          message.textContent = "জমা হচ্ছে...";

          const { error: insertError } = await supabase
            .from("deposits")
            .insert({
              user_id: user.id,
              amount,
              payment_method: methodInput.value,
              transaction_id: transactionId
            });

          if (insertError) {
            message.textContent = "Error: " + insertError.message;
          } else {
            message.textContent =
              "Deposit Request জমা হয়েছে। Admin যাচাই করবেন।";
            document.getElementById("depositForm").reset();
            showNumber();
          }
        };

      return;
    }
if (page === "Admin") {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

      if (profile?.role !== "admin") {
        content.textContent = "Admin access নেই।";
        return;
      }

      content.innerHTML = "<h3>🛠 Admin Panel</h3><p>Deposit Requests</p>";

      const { data: deposits, error } = await supabase
        .from("deposits")
        .select("id,user_id,amount,payment_method,transaction_id,status,created_at")
        .order("created_at", { ascending: false });

      if (error) {
        content.textContent = "Error: " + error.message;
        return;
      }

      if (!deposits || deposits.length === 0) {
        content.innerHTML += "<p>কোনো Deposit Request নেই।</p>";
        return;
      }

      deposits.forEach(deposit => {
        const item = document.createElement("div");
        const info = document.createElement("p");

        info.textContent =
          "ID: " + deposit.id +
          " | Amount: ৳" + deposit.amount +
          " | Method: " + deposit.payment_method +
          " | Transaction: " + deposit.transaction_id +
          " | Status: " + deposit.status;

        item.appendChild(info);

        if (deposit.status === "pending") {
          ["approved", "rejected"].forEach(decision => {
            const btn = document.createElement("button");
            btn.textContent = decision === "approved" ? "Approve" : "Reject";

            btn.onclick = async () => {
              btn.disabled = true;

              const { error } = await supabase.rpc(
                "admin_review_deposit",
                {
                  p_deposit_id: deposit.id,
                  p_decision: decision
                }
              );

              if (error) {
                alert("Error: " + error.message);
                btn.disabled = false;
              } else {
                alert("Request " + decision);
                await openPage("Admin");
              }
            };

            item.appendChild(btn);
          });
        }

        content.appendChild(item);
      });

      return;
}
    const pages = {
      Home: "<h3>🏠 Home</h3><p>স্বাগতম!</p>",
      Withdraw: "<h3>⬆ Withdraw</h3><p>সর্বনিম্ন উত্তোলন ৳500।</p>",
      Projects: "<h3>📦 Projects</h3><p>প্রজেক্ট শিগগিরই যুক্ত হবে।</p>",
      Referral: "<h3>👥 Referral</h3><p>রেফারেল বোনাস ৳99।</p>",
      Profile: "<h3>👤 Profile</h3><p>" + user.email + "</p>"
    };

    content.innerHTML = pages[page] || pages.Home;
  }

  document.querySelectorAll("[data-page]").forEach(button => {
    button.onclick = () => openPage(button.dataset.page);
  });
}
if (window.location.pathname === "/admin") {
    await openPage("Admin");
}

supabase.auth.onAuthStateChange((event, session) => {
  if (event === "SIGNED_IN" && session) {
    showDashboard();
  }
});

showAuth();
