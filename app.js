document.addEventListener("DOMContentLoaded", () => {
  document.title = SITE_CONFIG.CASINO_NAME;
  document.querySelectorAll(".brand-name").forEach(el => el.textContent = SITE_CONFIG.CASINO_NAME);
  document.querySelectorAll(".currency-label").forEach(el => el.textContent = SITE_CONFIG.CURRENCY_SYMBOL);

  const savedUser = localStorage.getItem("player_username");
  if (savedUser) loadLobby(savedUser);
});

async function loginPlayer() {
  const username = document.getElementById("usernameInput").value.trim();
  const password = document.getElementById("passwordInput").value.trim();
  const err = document.getElementById("loginError");

  if (!username || !password) {
    err.textContent = "Enter both username and password.";
    err.classList.remove("hidden");
    return;
  }

  const res = await fetch("/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  });
  const data = await res.json();

  if (!res.ok) {
    err.textContent = data.error || "Login failed";
    err.classList.remove("hidden");
    return;
  }

  localStorage.setItem("player_username", data.user.username);
  loadLobby(data.user.username);
}

async function loadLobby(username) {
  const res = await fetch(`/api/state?username=${encodeURIComponent(username)}`);
  if (!res.ok) return logout();

  const data = await res.json();
  document.getElementById("loginView").classList.add("hidden");
  document.getElementById("lobbyView").classList.remove("hidden");

  document.getElementById("displayUser").textContent = `@${data.user.username}`;
  document.getElementById("userBalance").textContent = data.user.balance;

  const grid = document.getElementById("gamesGrid");
  grid.innerHTML = data.games
    .filter(g => g.enabled)
    .map(game => `
      <div class="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-amber-400/60 transition flex flex-col justify-between">
        <div>
          <div class="text-3xl mb-3">${game.icon}</div>
          <h4 class="text-lg font-bold">${game.name}</h4>
          <p class="text-slate-400 text-xs mt-1">${game.desc}</p>
        </div>
        <button onclick="alert('Launching ${game.name}...')"
          class="mt-5 w-full bg-slate-800 hover:bg-amber-500 hover:text-slate-950 font-semibold py-2 rounded-lg text-sm transition">
          Play Now
        </button>
      </div>
    `).join("");
}

function logout() {
  localStorage.removeItem("player_username");
  location.reload();
}
