const revealTargets = document.querySelectorAll(".reveal");

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.18 }
);

revealTargets.forEach((element, index) => {
  element.style.transitionDelay = `${index * 70}ms`;
  revealObserver.observe(element);
});

const heroBackdrop = document.querySelector(".hero-backdrop");

window.addEventListener("scroll", () => {
  const offset = window.scrollY * 0.18;
  heroBackdrop.style.transform = `scale(1.1) translateY(${offset}px)`;
});

function formatReservationDate(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short"
  });
}

function renderReservations(reservations) {
  const reservationsList = document.getElementById("reservations-list");

  if (!reservations.length) {
    reservationsList.innerHTML = `
      <article class="reservation-item">
        <strong>No reservations yet.</strong>
        <p>Your submitted bookings will appear here after the backend stores them.</p>
      </article>
    `;
    return;
  }

  reservationsList.innerHTML = reservations
    .map(
      (reservation) => `
        <article class="reservation-item">
          <div class="reservation-top">
            <strong>${reservation.name}</strong>
            <span>${reservation.guests} guests</span>
          </div>
          <p>${reservation.email}</p>
          <p>${formatReservationDate(reservation.date)}</p>
          <p>${reservation.message || "No special request."}</p>
        </article>
      `
    )
    .join("");
}

async function loadReservations() {
  const response = await fetch("/api/reservations");
  const data = await response.json();
  renderReservations(data.reservations);
}

async function loadCafeData() {
  const response = await fetch("/api/cafe");
  const data = await response.json();

  document.getElementById("cafe-name").textContent = data.name;
  document.getElementById("cafe-tagline").textContent = data.tagline;
  document.getElementById("story-copy").textContent = data.story;
  document.getElementById("stats-grid").innerHTML = data.stats
    .map(
      (item) => `
        <article class="stat-card reveal is-visible">
          <strong>${item.value}</strong>
          <span>${item.label}</span>
        </article>
      `
    )
    .join("");

  document.getElementById("highlights-grid").innerHTML = data.highlights
    .map(
      (item) => `
        <article class="highlight-card reveal is-visible">
          <h3>${item.title}</h3>
          <p>${item.text}</p>
        </article>
      `
    )
    .join("");

  const menuGrid = document.getElementById("menu-grid");
  menuGrid.innerHTML = data.menu
    .map(
      (item) => `
        <article class="menu-card reveal is-visible">
          <div>
            <h3>${item.name}</h3>
            <p>${item.description}</p>
          </div>
          <span>${item.price}</span>
        </article>
      `
    )
    .join("");

  document.getElementById("gallery-grid").innerHTML = data.gallery
    .map(
      (item) => `
        <article class="gallery-card reveal is-visible" style="background-image: linear-gradient(180deg, rgba(15, 10, 8, 0.08), rgba(15, 10, 8, 0.78)), url('${item.image}')">
          <h3>${item.title}</h3>
        </article>
      `
    )
    .join("");

  document.getElementById("testimonials-grid").innerHTML = data.testimonials
    .map(
      (item) => `
        <article class="testimonial-card reveal is-visible">
          <p>"${item.quote}"</p>
          <strong>${item.name}</strong>
        </article>
      `
    )
    .join("");

  const hoursList = document.getElementById("hours-list");
  hoursList.innerHTML = data.hours
    .map(
      (slot) => `
        <div class="hours-row">
          <strong>${slot.day}</strong>
          <p>${slot.time}</p>
        </div>
      `
    )
    .join("");
}

async function submitReservation(event) {
  event.preventDefault();

  const form = event.currentTarget;
  const status = document.getElementById("form-status");
  const formData = new FormData(form);

  const payload = {
    name: formData.get("name"),
    email: formData.get("email"),
    guests: formData.get("guests"),
    date: formData.get("date"),
    message: formData.get("message")
  };

  status.textContent = "Sending reservation...";

  try {
    const response = await fetch("/api/reservations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Reservation failed.");
    }

    status.textContent = `${result.message} Table request for ${result.reservation.name} is queued.`;
    form.reset();
    await loadReservations();
  } catch (error) {
    status.textContent = error.message;
  }
}

document.getElementById("reservation-form").addEventListener("submit", submitReservation);

Promise.all([loadCafeData(), loadReservations()]).catch(() => {
  document.getElementById("form-status").textContent = "Could not load data from backend.";
});
