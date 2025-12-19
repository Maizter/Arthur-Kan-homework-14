class Trip {
  constructor(renterName, date, km) {
    this.renterName = renterName;
    this.date = date;
    this.km = km;
  }
}

class Car {
  constructor(companyName, modelName) {
    this.companyName = companyName;
    this.modelName = modelName;

    this.isAvailable = true;
    this.totalKm = 0;
    this.trips = [];
  }

  recalcTotalKm() {
    let sum = 0;
    for (let i = 0; i < this.trips.length; i++) {
      sum += this.trips[i].km;
    }
    this.totalKm = sum;
  }

  addTrip(trip) {
    if (!(trip instanceof Trip)) {
      console.log("שגיאה: חייבים להוסיף אובייקט מסוג Trip");
      return;
    }

    this.trips.push(trip);

    this.totalKm += trip.km;
  }

  getCarName() {
    return `${this.companyName} ${this.modelName}`;
  }
}

class CompanyFleet {
  constructor(rentalCompanyName) {
    this.rentalCompanyName = rentalCompanyName;
    this.cars = [];
  }

  addCar(car) {
    if (!(car instanceof Car)) {
      console.log("שגיאה: חייבים להוסיף אובייקט מסוג Car");
      return;
    }
    this.cars.push(car);
  }

  getCarWithHighestKm() {
    if (this.cars.length === 0) return null;

    let best = this.cars[0];
    for (let i = 1; i < this.cars.length; i++) {
      if (this.cars[i].totalKm > best.totalKm) {
        best = this.cars[i];
      }
    }
    return best;
  }

  printAvailableCars() {
    console.log("רכבים פנויים להשכרה:");
    let found = false;

    for (let i = 0; i < this.cars.length; i++) {
      if (this.cars[i].isAvailable === true) {
        found = true;
        console.log(
          `- ${this.cars[i].getCarName()} | ${this.cars[i].totalKm} ק"מ`
        );
      }
    }

    if (!found) console.log("אין רכבים פנויים כרגע.");
  }

  addTripToCarByName(carName, trip) {
    if (!(trip instanceof Trip)) {
      console.log("שגיאה: trip חייב להיות מסוג Trip");
      return;
    }

    for (let i = 0; i < this.cars.length; i++) {
      if (this.cars[i].getCarName() === carName) {
        this.cars[i].addTrip(trip);
        console.log(`נסיעה נוספה לרכב: ${carName}`);
        return;
      }
    }

    console.log(`שגיאה: לא נמצא רכב בשם "${carName}"`);
  }
}

const fleet = new CompanyFleet("Arthur Rent");

const car1 = new Car("Toyota", "Corolla");
const car2 = new Car("Hyundai", "Elantra");
const car3 = new Car("Kia", "Picanto");

fleet.addCar(car1);
fleet.addCar(car2);
fleet.addCar(car3);

const t1 = new Trip("Dan", "2025-12-10", 120);
const t2 = new Trip("Maya", "2025-12-11", 60);
const t3 = new Trip("Noam", "2025-12-12", 300);

fleet.addTripToCarByName("Toyota Corolla", t1);
fleet.addTripToCarByName("Toyota Corolla", t2);
fleet.addTripToCarByName("Hyundai Elantra", t3);

car2.isAvailable = false;

fleet.printAvailableCars();

const best = fleet.getCarWithHighestKm();
if (best) {
  console.log("הרכב עם הקילומטראז' הגבוה ביותר:");
  console.log(`${best.getCarName()} | ${best.totalKm} ק"מ`);
}
