// ================== Classes ==================
class Trip {
  constructor(renterName, date, km) {
    this.renterName = renterName;
    this.date = date; // string / Date
    this.km = km;
  }
}

class Car {
  constructor(companyName, modelName) {
    this.companyName = companyName;
    this.modelName = modelName;

    this.isAvailable = true; // ברירת מחדל
    this.totalKm = 0;
    this.trips = [];
  }

  getCarName() {
    return `${this.companyName} ${this.modelName}`;
  }

  recalcTotalKm() {
    let sum = 0;
    for (let i = 0; i < this.trips.length; i++) {
      sum += this.trips[i].km;
    }
    this.totalKm = sum;
  }

  addTrip(trip) {
    if (!(trip instanceof Trip)) return false;

    this.trips.push(trip);

    // עדכון ק"מ כולל בכל הוספה
    this.totalKm += trip.km;
    // (אפשר גם: this.recalcTotalKm();)

    return true;
  }
}

class CompanyFleet {
  constructor(rentalCompanyName) {
    this.rentalCompanyName = rentalCompanyName;
    this.cars = [];
  }

  addCar(car) {
    if (!(car instanceof Car)) return false;
    this.cars.push(car);
    return true;
  }

  getCarWithHighestKm() {
    if (this.cars.length === 0) return null;

    let best = this.cars[0];
    for (let i = 1; i < this.cars.length; i++) {
      if (this.cars[i].totalKm > best.totalKm) best = this.cars[i];
    }
    return best;
  }

  printAvailableCarsToArray() {
    const arr = [];
    for (let i = 0; i < this.cars.length; i++) {
      if (this.cars[i].isAvailable === true) arr.push(this.cars[i]);
    }
    return arr;
  }

  findCarByName(carName) {
    for (let i = 0; i < this.cars.length; i++) {
      if (this.cars[i].getCarName() === carName) return this.cars[i];
    }
    return null;
  }

  addTripToCarByName(carName, trip) {
    const car = this.findCarByName(carName);
    if (!car) return { ok: false, msg: `לא נמצא רכב בשם "${carName}"` };

    const added = car.addTrip(trip);
    if (!added) return { ok: false, msg: "Trip לא תקין" };

    return { ok: true, msg: `נסיעה נוספה לרכב: ${carName}` };
  }

  setCarStatus(carName, isAvailable) {
    const car = this.findCarByName(carName);
    if (!car) return { ok: false, msg: `לא נמצא רכב בשם "${carName}"` };

    car.isAvailable = isAvailable;
    return { ok: true, msg: `עודכן סטטוס לרכב: ${carName}` };
  }
}

// ================== UI Helpers ==================
const $ = (id) => document.getElementById(id);

const output = $("output");
const toastEl = $("toast");

function toast(msg, type = "info") {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  toastEl.style.borderColor =
    type === "bad"
      ? "rgba(255,77,109,.45)"
      : type === "good"
      ? "rgba(54,211,153,.45)"
      : "rgba(255,255,255,.12)";

  setTimeout(() => toastEl.classList.remove("show"), 1900);
}

function addLine(html) {
  const div = document.createElement("div");
  div.className = "line";
  div.innerHTML = html;
  output.prepend(div);
}

function clearOut() {
  output.innerHTML = "";
}

// ================== App State ==================
let fleet = null;

// ================== Actions ==================
$("createCompanyBtn").addEventListener("click", () => {
  const name = $("companyName").value.trim();
  if (name === "") {
    toast("נא להזין שם חברה", "bad");
    return;
  }
  fleet = new CompanyFleet(name);
  $("companyStatus").textContent = `נוצרה חברה: ${name}`;
  toast("החברה נוצרה בהצלחה", "good");
  clearOut();
});

$("addCarBtn").addEventListener("click", () => {
  if (!fleet) {
    toast("קודם צור חברה", "bad");
    return;
  }

  const brand = $("carBrand").value.trim();
  const model = $("carModel").value.trim();

  if (brand === "" || model === "") {
    toast("נא למלא מותג ודגם", "bad");
    return;
  }

  const car = new Car(brand, model);
  fleet.addCar(car);

  addLine(
    `✅ נוסף רכב: <b>${car.getCarName()}</b> | ק״מ: ${
      car.totalKm
    } <span class="badge good">פנוי</span>`
  );
  toast("רכב נוסף", "good");

  $("carBrand").value = "";
  $("carModel").value = "";
});

$("addTripBtn").addEventListener("click", () => {
  if (!fleet) {
    toast("קודם צור חברה", "bad");
    return;
  }

  const carName = $("tripCarName").value.trim();
  const renter = $("renterName").value.trim();
  const date = $("tripDate").value;
  const km = Number($("tripKm").value);

  if (
    carName === "" ||
    renter === "" ||
    date === "" ||
    !Number.isFinite(km) ||
    km <= 0
  ) {
    toast("נא למלא שם רכב, שם משכיר, תאריך וק״מ תקין", "bad");
    return;
  }

  const trip = new Trip(renter, date, km);
  const res = fleet.addTripToCarByName(carName, trip);

  if (!res.ok) {
    toast(res.msg, "bad");
    return;
  }

  const car = fleet.findCarByName(carName);
  addLine(
    `🧾 נוספה נסיעה לרכב <b>${carName}</b><br/>
     משכיר: ${renter} | תאריך: ${date} | ק״מ: ${km}<br/>
     סה״כ ק״מ לרכב: <b>${car.totalKm}</b>`
  );
  toast("נסיעה נוספה", "good");

  $("renterName").value = "";
  $("tripDate").value = "";
  $("tripKm").value = "";
});

$("setStatusBtn").addEventListener("click", () => {
  if (!fleet) {
    toast("קודם צור חברה", "bad");
    return;
  }

  const carName = $("statusCarName").value.trim();
  const val = $("statusSelect").value; // available / rented
  const isAvail = val === "available";

  if (carName === "") {
    toast("נא להזין שם רכב", "bad");
    return;
  }

  const res = fleet.setCarStatus(carName, isAvail);
  if (!res.ok) {
    toast(res.msg, "bad");
    return;
  }

  addLine(
    `🔁 עודכן סטטוס: <b>${carName}</b> ${
      isAvail
        ? `<span class="badge good">פנוי</span>`
        : `<span class="badge bad">מושכר</span>`
    }`
  );
  toast("סטטוס עודכן", "good");
});

$("printAvailableBtn").addEventListener("click", () => {
  if (!fleet) {
    toast("קודם צור חברה", "bad");
    return;
  }

  const available = fleet.printAvailableCarsToArray();

  if (available.length === 0) {
    addLine(`ℹ️ אין רכבים פנויים כרגע.`);
    toast("אין פנויים", "bad");
    return;
  }

  let html = `🚗 <b>רכבים פנויים (${available.length})</b><br/>`;
  for (let i = 0; i < available.length; i++) {
    html += `- ${available[i].getCarName()} | ק״מ: ${
      available[i].totalKm
    }<br/>`;
  }
  addLine(html);
  toast("הוצגו רכבים פנויים", "good");
});

$("bestCarBtn").addEventListener("click", () => {
  if (!fleet) {
    toast("קודם צור חברה", "bad");
    return;
  }

  const best = fleet.getCarWithHighestKm();
  if (!best) {
    toast("אין רכבים עדיין", "bad");
    return;
  }

  addLine(
    `🏆 <b>הרכב עם הכי הרבה ק״מ</b><br/>
     ${best.getCarName()} | סה״כ: <b>${best.totalKm}</b> ק״מ`
  );
  toast("נמצא רכב מוביל", "good");
});

$("renderAllBtn").addEventListener("click", () => {
  if (!fleet) {
    toast("קודם צור חברה", "bad");
    return;
  }

  if (fleet.cars.length === 0) {
    addLine("ℹ️ אין רכבים במערכת עדיין.");
    toast("אין רכבים", "bad");
    return;
  }

  let html = `📋 <b>כל הרכבים (${fleet.cars.length})</b><br/>`;
  for (let i = 0; i < fleet.cars.length; i++) {
    const c = fleet.cars[i];
    html += `- ${c.getCarName()} | ק״מ: ${c.totalKm} ${
      c.isAvailable
        ? `<span class="badge good">פנוי</span>`
        : `<span class="badge bad">מושכר</span>`
    } | נסיעות: ${c.trips.length}<br/>`;
  }
  addLine(html);
  toast("הוצגו כל הרכבים", "good");
});

$("clearOutBtn").addEventListener("click", () => {
  clearOut();
  toast("נוקה הפלט", "good");
});

// קצת דוגמת ברירת מחדל לנוחות (אפשר למחוק)
(function seed() {
  $("companyName").value = "Arthur Rent";
  $("carBrand").value = "Toyota";
  $("carModel").value = "Corolla";
})();
