
window.CorreJoaoUpgrade = function(api) {
  var stats = { runs: 0, distance: 0, coins: 0 };
  var daily = { date: "", distance: 0, coins: 0, runs: 0, claimed: [] };
  var prefs = { sound: true, vibration: true, quality: "high" };

  function today() {
    var d = new Date();
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }
  try {
    stats = Object.assign(stats, JSON.parse(localStorage.getItem("correJoaoStats") || "{}"));
    daily = Object.assign(daily, JSON.parse(localStorage.getItem("correJoaoDaily") || "{}"));
    prefs = Object.assign(prefs, JSON.parse(localStorage.getItem("correJoaoPrefs") || "{}"));
  } catch (e) {}
  if (daily.date !== today()) {
    daily = { date: today(), distance: 0, coins: 0, runs: 0, claimed: [] };
  }

  function save() {
    try {
      localStorage.setItem("correJoaoStats", JSON.stringify(stats));
      localStorage.setItem("correJoaoDaily", JSON.stringify(daily));
      localStorage.setItem("correJoaoPrefs", JSON.stringify(prefs));
    } catch (e) {}
  }

  var missionsData = [
    { id: "distance", title: "Corra 1.000 metros", goal: 1000, reward: 80, key: "distance" },
    { id: "coins", title: "Colete 50 moedas", goal: 50, reward: 60, key: "coins" },
    { id: "runs", title: "Finalize 3 corridas", goal: 3, reward: 100, key: "runs" }
  ];

  function updateProfile() {
    document.getElementById("profileBest").textContent = api.best();
    document.getElementById("profileRuns").textContent = stats.runs;
    document.getElementById("profileDistance").textContent = Math.floor(stats.distance) + "m";
    document.getElementById("profileCoins").textContent = stats.coins;
  }

  function renderMissions() {
    var list = document.getElementById("missionList");
    list.innerHTML = "";
    missionsData.forEach(function(m) {
      var value = Math.min(m.goal, Number(daily[m.key]) || 0);
      var complete = value >= m.goal;
      var claimed = daily.claimed.indexOf(m.id) >= 0;
      var item = document.createElement("div");
      item.className = "mission-item";

      var top = document.createElement("div");
      top.className = "mission-top";
      var title = document.createElement("span");
      title.textContent = m.title;
      var reward = document.createElement("span");
      reward.textContent = "+" + m.reward + " moedas";
      top.append(title, reward);

      var track = document.createElement("div");
      track.className = "mission-track";
      var fill = document.createElement("i");
      fill.style.width = (value / m.goal * 100) + "%";
      track.appendChild(fill);

      var status = document.createElement("div");
      status.className = "mission-top";
      status.style.marginTop = "7px";
      var count = document.createElement("span");
      count.textContent = Math.floor(value).toLocaleString("pt-BR") + " / " + m.goal.toLocaleString("pt-BR");
      var stateText = document.createElement("span");
      stateText.textContent = claimed ? "RESGATADA" : (complete ? "CONCLUÍDA" : "EM ANDAMENTO");
      status.append(count, stateText);

      var button = document.createElement("button");
      button.textContent = claimed ? "RESGATADA" : (complete ? "RESGATAR RECOMPENSA" : "EM ANDAMENTO");
      button.disabled = !complete || claimed;
      button.onclick = function() {
        if (!complete || claimed) return;
        daily.claimed.push(m.id);
        api.reward(m.reward);
        save();
        renderMissions();
      };
      item.append(top, track, status, button);
      list.appendChild(item);
    });
  }

  function syncSettings() {
    var items = [
      ["soundToggle", prefs.sound, false],
      ["vibrationToggle", prefs.vibration, false],
      ["qualityToggle", prefs.quality === "high", true]
    ];
    items.forEach(function(item) {
      var button = document.getElementById(item[0]);
      button.textContent = item[2] ? (item[1] ? "ALTA" : "ECONOMIA") : (item[1] ? "LIGADO" : "DESLIGADO");
      button.classList.toggle("off", !item[1]);
    });
  }

  document.getElementById("missionsBtn").onclick = function() {
    renderMissions();
    document.getElementById("missionsOverlay").classList.remove("hidden");
  };
  document.getElementById("closeMissionsBtn").onclick = function() {
    document.getElementById("missionsOverlay").classList.add("hidden");
  };
  document.getElementById("settingsBtn").onclick = function() {
    syncSettings();
    document.getElementById("settingsOverlay").classList.remove("hidden");
  };
  document.getElementById("closeSettingsBtn").onclick = function() {
    document.getElementById("settingsOverlay").classList.add("hidden");
  };
  document.getElementById("profileBtn").onclick = function() {
    updateProfile();
    document.getElementById("profileOverlay").classList.remove("hidden");
  };
  document.getElementById("closeProfileBtn").onclick = function() {
    document.getElementById("profileOverlay").classList.add("hidden");
  };
  document.getElementById("soundToggle").onclick = function() {
    prefs.sound = !prefs.sound;
    api.sound(prefs.sound);
    save();
    syncSettings();
  };
  document.getElementById("vibrationToggle").onclick = function() {
    prefs.vibration = !prefs.vibration;
    api.vibration(prefs.vibration);
    save();
    syncSettings();
  };
  document.getElementById("qualityToggle").onclick = function() {
    prefs.quality = prefs.quality === "high" ? "low" : "high";
    api.quality(prefs.quality);
    save();
    syncSettings();
  };
  document.getElementById("resetProgressBtn").onclick = function() {
    if (confirm("Apagar moedas, recordes, personagens desbloqueados e estatísticas deste dispositivo?")) api.reset();
  };

  return {
    coin: function() { daily.coins++; stats.coins++; save(); },
    distance: function(meters) { daily.distance += meters; stats.distance += meters; },
    runStart: function() { stats.runs++; save(); },
    runEnd: function() { daily.runs++; save(); renderMissions(); },
    refresh: function() { updateProfile(); renderMissions(); },
    sound: function() { return prefs.sound; },
    vibration: function() { return prefs.vibration; },
    quality: function() { return prefs.quality; }
  };
};
