let floors = {};

// ---------------- INIT ----------------
function init() {
  const hotel = document.getElementById("hotel");
  hotel.innerHTML = "";
  floors = {};

  for (let f = 10; f >= 1; f--) {
    const roomCount = f === 10 ? 7 : 10;
    floors[f] = [];

    const floorDiv = document.createElement("div");
    floorDiv.className = "floor";

    const lift = document.createElement("div");
    lift.className = "lift";
    lift.innerText = "Lift";
    floorDiv.appendChild(lift);

    for (let i = 1; i <= roomCount; i++) {
      const roomNo = f * 100 + i;
      floors[f].push({ roomNo, pos: i, booked: false });

      const div = document.createElement("div");
      div.className = "room free";
      div.id = "r" + roomNo;
      div.innerText = roomNo;
      floorDiv.appendChild(div);
    }

    hotel.appendChild(floorDiv);
  }
}
init();

// ---------------- HELPERS ----------------
function horizontal(group) {
  return group[group.length - 1].pos - group[0].pos;
}

function vertical(group) {
  const fl = group.map(r => Math.floor(r.roomNo / 100));
  return (Math.max(...fl) - Math.min(...fl)) * 2;
}

// ---------------- BOOK ----------------
function book() {
  const n = Number(document.getElementById("count").value);
  if (n < 1 || n > 5) return alert("Max 5 rooms");

  let best = null;
  let bestTime = Infinity;

  // STEP 1: SAME FLOOR ONLY
  for (let f in floors) {
    const free = floors[f].filter(r => !r.booked);
    if (free.length >= n) {
      free.sort((a, b) => a.pos - b.pos);
      for (let i = 0; i <= free.length - n; i++) {
        const group = free.slice(i, i + n);
        const time = horizontal(group);
        if (time < bestTime) {
          bestTime = time;
          best = group;
        }
      }
    }
  }

  // STOP if found
  if (best) return finalize(best, bestTime);

  // STEP 2: NEAREST FLOOR
  for (let f in floors) {
    const free = floors[f].filter(r => !r.booked);
    if (free.length >= n) {
      free.sort((a, b) => a.pos - b.pos);
      for (let i = 0; i <= free.length - n; i++) {
        const group = free.slice(i, i + n);
        const time = horizontal(group) + Math.abs(f - 1) * 2;
        if (time < bestTime) {
          bestTime = time;
          best = group;
        }
      }
    }
  }

  if (best) return finalize(best, bestTime);

  // STEP 3: CROSS FLOOR
  const all = [];
  for (let f in floors)
    floors[f].forEach(r => !r.booked && all.push(r));

  if (all.length < n) return alert("Not enough rooms");

  for (let i = 0; i <= all.length - n; i++) {
    const group = all.slice(i, i + n);
    const time = horizontal(group) + vertical(group);
    if (time < bestTime) {
      bestTime = time;
      best = group;
    }
  }

  finalize(best, bestTime);
}

// ---------------- FINALIZE ----------------
function finalize(group, time) {
  group.forEach(r => {
    r.booked = true;
    const el = document.getElementById("r" + r.roomNo);
    el.className = "room selected";
  });

  document.getElementById("output").innerText =
    "Booked: " + group.map(r => r.roomNo).join(", ") +
    " | Travel Time: " + time + " min";
}

// ---------------- RANDOM ----------------
function randomFill() {
  resetHotel();
  for (let f in floors) {
    floors[f].forEach(r => {
      if (Math.random() < 0.3) {
        r.booked = true;
        document.getElementById("r" + r.roomNo).className = "room booked";
      }
    });
  }
}

// ---------------- RESET ----------------
function resetHotel() {
  for (let f in floors) {
    floors[f].forEach(r => {
      r.booked = false;
      document.getElementById("r" + r.roomNo).className = "room free";
    });
  }
  document.getElementById("output").innerText = "";
}
