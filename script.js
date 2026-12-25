const whatsappNumber = "2349074643712";
let favorites = JSON.parse(localStorage.getItem("olusegun_favs") || "[]");
let showOnlyFavorites = false;
let compareIds = [];

function loadSmartImage(img, prefix, angle) {
  const candidates = [
    `./images/${prefix}-${angle} .jpg.jpg`,
    `./images/${prefix}-${angle}.jpg.jpg`,
    `./images/${prefix}-${angle} .jpg`,
    `./images/${prefix}-${angle}.jpg`,
    `./images/${prefix}-front .jpg.jpg`,
    `./images/${prefix}-front.jpg.jpg`,
    `./images/${prefix}-front .jpg`
  ];
  let index = 0;
  img.onerror = function() {
    index++;
    if (index < candidates.length) {
      img.src = candidates[index];
    } else {
      img.onerror = null;
    }
  };
  img.src = candidates[0];
}

function switchCarAngle(btn, imgId, prefix, angle) {
  const img = document.getElementById(imgId);
  loadSmartImage(img, prefix, angle);
  const buttons = btn.parentElement.querySelectorAll("button");
  buttons.forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
}

function filterCars() {
  const brand = document.getElementById("brand-filter").value;
  const priceRange = document.getElementById("price-filter").value;
  const rawTerm = document.getElementById("search-input").value.trim();
  const term = rawTerm.toLowerCase();
  const cards = document.querySelectorAll(".car-card");
  let visibleCount = 0;

  cards.forEach(card => {
    const id = parseInt(card.getAttribute("data-id"), 10);
    const cardBrand = card.getAttribute("data-brand");
    const cardName = card.getAttribute("data-name");
    const cardPrice = parseInt(card.getAttribute("data-price"), 10);

    const matchesBrand = (brand === "All" || cardBrand === brand);
    const matchesTerm = cardName.includes(term);
    const matchesFav = (!showOnlyFavorites || favorites.includes(id));

    let matchesPrice = true;
    if (priceRange === "under25") matchesPrice = cardPrice < 25000000;
    else if (priceRange === "25to50") matchesPrice = cardPrice >= 25000000 && cardPrice <= 50000000;
    else if (priceRange === "over50") matchesPrice = cardPrice > 50000000;

    if (matchesBrand && matchesTerm && matchesPrice && matchesFav) {
      card.style.display = "flex";
      visibleCount++;
    } else {
      card.style.display = "none";
    }
  });

  // Show automatic sourcing prompt when zero cars match search
  const noResultsBox = document.getElementById("no-results-box");
  if (visibleCount === 0) {
    noResultsBox.style.display = "block";
    const searchedText = rawTerm ? `"${rawTerm}"` : "that exact filter";
    document.getElementById("no-results-title").textContent = `Looking for ${searchedText}? We Can Source It!`;
    const waMsg = encodeURIComponent(`Hello Olusegun Motors, I searched your website for ${rawTerm || "a specific car"} and didn't see it listed. Can you source it for me?`);
    document.getElementById("no-results-wa").href = `https://wa.me/${whatsappNumber}?text=${waMsg}`;
  } else {
    noResultsBox.style.display = "none";
  }
}

// CUSTOM CAR SOURCING FORM -> WHATSAPP
function sendSourcingWhatsApp(e) {
  e.preventDefault();
  const name = document.getElementById("req-name").value;
  const car = document.getElementById("req-car").value;
  const cond = document.getElementById("req-cond").value;
  const budget = document.getElementById("req-budget").value;

  const msg = encodeURIComponent(
    `Hello Olusegun Motors, I would like to request/pre-order a vehicle that isn't listed on your website:\n\n` +
    `• Name: ${name}\n` +
    `• Car Needed: ${car}\n` +
    `• Condition: ${cond}\n` +
    `• Target Budget: ${budget}\n\n` +
    `Please let me know availability and pricing.`
  );
  window.open(`https://wa.me/${whatsappNumber}?text=${msg}`, "_blank");
}

function toggleFavorite(btn, id) {
  if (favorites.includes(id)) {
    favorites = favorites.filter(item => item !== id);
    btn.classList.remove("saved");
  } else {
    favorites.push(id);
    btn.classList.add("saved");
  }
  localStorage.setItem("olusegun_favs", JSON.stringify(favorites));
  updateFavCount();
  if (showOnlyFavorites) filterCars();
}

function updateFavCount() {
  document.getElementById("fav-count").textContent = favorites.length;
}

function toggleFavFilter() {
  showOnlyFavorites = !showOnlyFavorites;
  document.getElementById("fav-filter-btn").classList.toggle("active", showOnlyFavorites);
  filterCars();
}

function toggleCompare(checkbox, id) {
  if (checkbox.checked) {
    if (compareIds.length >= 3) {
      checkbox.checked = false;
      alert("You can compare up to 3 cars at once.");
      return;
    }
    compareIds.push(id);
  } else {
    compareIds = compareIds.filter(item => item !== id);
  }
  updateCompareBar();
}

function updateCompareBar() {
  const bar = document.getElementById("compare-bar");
  const txt = document.getElementById("compare-text");
  if (compareIds.length > 0) {
    bar.classList.add("show");
    txt.textContent = `${compareIds.length} car${compareIds.length > 1 ? 's' : ''} selected to compare`;
  } else {
    bar.classList.remove("show");
  }
}

function clearCompare() {
  compareIds = [];
  document.querySelectorAll(".compare-chk").forEach(chk => chk.checked = false);
  updateCompareBar();
}

function openCompareModal() {
  if (compareIds.length < 2) {
    alert("Please tick at least 2 cars to compare side-by-side.");
    return;
  }
  const selectedCards = compareIds.map(id => document.querySelector(`.car-card[data-id="${id}"]`));
  let tableHTML = `<table class="compare-table"><tr><th>Vehicle</th>`;
  selectedCards.forEach(c => {
    const prefix = c.getAttribute("data-prefix");
    tableHTML += `<td><img src="./images/${prefix}-front .jpg.jpg" onerror="this.src='./images/${prefix}-front.jpg'"><strong>${c.getAttribute("data-title")}</strong></td>`;
  });
  tableHTML += `</tr><tr><th>Price (₦)</th>`;
  selectedCards.forEach(c => {
    tableHTML += `<td style="color:#D97706;font-weight:800;font-size:18px;">${c.getAttribute("data-pricestr")}</td>`;
  });
  tableHTML += `</tr><tr><th>Condition</th>`;
  selectedCards.forEach(c => {
    tableHTML += `<td>${c.getAttribute("data-cond")}</td>`;
  });
  tableHTML += `</tr><tr><th>Highlights</th>`;
  selectedCards.forEach(c => {
    tableHTML += `<td>${c.getAttribute("data-highlights")}</td>`;
  });
  tableHTML += `</tr><tr><th>Action</th>`;
  selectedCards.forEach(c => {
    const title = c.getAttribute("data-title");
    const price = c.getAttribute("data-pricestr");
    const waText = encodeURIComponent(`Hello Olusegun Motors, I compared vehicles on your site and want to order the ${title} (${price}).`);
    tableHTML += `<td><a href="https://wa.me/${whatsappNumber}?text=${waText}" target="_blank" class="wa-btn">Order on WhatsApp</a></td>`;
  });
  tableHTML += `</tr></table>`;

  document.getElementById("compare-table-wrap").innerHTML = tableHTML;
  document.getElementById("compare-modal").classList.add("open");
}

function closeCompareModal() {
  document.getElementById("compare-modal").classList.remove("open");
}

function sendInspectionWhatsApp(e) {
  e.preventDefault();
  const name = document.getElementById("insp-name").value;
  const car = document.getElementById("insp-car").value;
  const date = document.getElementById("insp-date").value;
  const time = document.getElementById("insp-time").value;

  const msg = encodeURIComponent(
    `Hello Olusegun Motors, I would like to book a physical inspection at your Ipaja, Lagos showroom:\n\n` +
    `• Name: ${name}\n` +
    `• Vehicle: ${car}\n` +
    `• Preferred Date: ${date}\n` +
    `• Preferred Time: ${time}\n\n` +
    `Please confirm if this slot works.`
  );
  window.open(`https://wa.me/${whatsappNumber}?text=${msg}`, "_blank");
}

function openCarModal(card) {
  const prefix = card.getAttribute("data-prefix");
  const title = card.getAttribute("data-title");
  const priceStr = card.getAttribute("data-pricestr");
  const cond = card.getAttribute("data-cond");
  const highlights = card.getAttribute("data-highlights");

  document.getElementById("modal-title").textContent = title;
  document.getElementById("modal-price").textContent = priceStr;
  document.getElementById("modal-cond").textContent = cond;
  document.getElementById("modal-highlights").textContent = highlights;

  const mainImg = document.getElementById("modal-main-img");
  loadSmartImage(mainImg, prefix, "front");

  const anglesBox = document.getElementById("modal-angles");
  anglesBox.innerHTML = "";
  ["front", "back", "inside", "side"].forEach((angle, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = angle;
    if (i === 0) btn.classList.add("active");
    btn.onclick = () => {
      loadSmartImage(mainImg, prefix, angle);
      anglesBox.querySelectorAll("button").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
    };
    anglesBox.appendChild(btn);
  });

  const waText = encodeURIComponent(`Hello Olusegun Motors, I just inspected the ${title} (${cond}) listed at ${priceStr} on your website. I would like to book a physical inspection / order it.`);
  document.getElementById("modal-wa-btn").href = `https://wa.me/${whatsappNumber}?text=${waText}`;

  document.getElementById("car-modal").classList.add("open");
}

function closeCarModal() {
  document.getElementById("car-modal").classList.remove("open");
}

function toggleMobileMenu() {
  document.getElementById("nav-links").classList.toggle("show");
}

function closeMobileMenu() {
  document.getElementById("nav-links").classList.remove("show");
}

document.addEventListener("DOMContentLoaded", () => {
  const heroImg = document.getElementById("hero-escalade");
  const bannerImg = document.getElementById("banner-amg");
  if (heroImg) loadSmartImage(heroImg, "Escalade", "front");
  if (bannerImg) loadSmartImage(bannerImg, "AMG", "front");

  document.querySelectorAll(".car-card").forEach((card) => {
    const id = parseInt(card.getAttribute("data-id"), 10);
    const prefix = card.getAttribute("data-prefix");
    const img = card.querySelector("img");
    if (prefix && img) {
      loadSmartImage(img, prefix, "front");
    }
    if (favorites.includes(id)) {
      const favBtn = card.querySelector(".fav-btn");
      if (favBtn) favBtn.classList.add("saved");
    }
  });

  updateFavCount();
});
