// ---------- AUTH & PROFILE ----------
function isLoggedIn() {
  return localStorage.getItem("authToken") !== null;
}

function logout() {
  localStorage.removeItem("authToken");
  updateProfileUI();
  window.location.href = "login.html";
}

// Elements
const profileBtn = document.getElementById("profileBtn");
const dropdown = document.getElementById("dropdown");
const loginLink = document.getElementById("loginLink");
const registerLink = document.getElementById("registerLink");
const logoutLink = document.getElementById("logoutLink");

// Show/hide profile links
function updateProfileUI() {
  if (!profileBtn || !dropdown) return;

  if (isLoggedIn()) {
    profileBtn.style.display = "inline-block";
    logoutLink.style.display = "block";
    loginLink.style.display = "none";
    registerLink.style.display = "none";
  } else {
    profileBtn.style.display = "inline-block"; // always show profile icon
    logoutLink.style.display = "none";
    loginLink.style.display = "block";
    registerLink.style.display = "block";
  }

  dropdown.classList.remove("open"); // close dropdown
}

// Initial UI update
document.addEventListener("DOMContentLoaded", () => {
  updateProfileUI();
});

// Toggle dropdown when clicking profile icon
profileBtn?.addEventListener("click", (e) => {
  e.stopPropagation();
  dropdown?.classList.toggle("open");
});

// Close dropdown when clicking outside
document.addEventListener("click", () => {
  dropdown?.classList.remove("open");
});

// ---------- LOGIN FORM ----------
const loginForm = document.getElementById("loginForm");
loginForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value;
  const password = document.getElementById("loginPassword").value;

  try {
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) { alert(data.message); return; }

    localStorage.setItem("authToken", data.token);
    updateProfileUI();
    window.location.href = "index.html";
  } catch (err) {
    alert("Login failed");
    console.error(err);
  }
});

// ---------- REGISTER FORM ----------
const registerForm = document.getElementById("registerForm");
registerForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("registerEmail").value;
  const password = document.getElementById("registerPassword").value;

  try {
    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) { alert(data.message); return; }

    alert("Registration successful! Please log in.");
    window.location.href = "login.html";
  } catch (err) {
    alert("Registration failed");
    console.error(err);
  }
});

// ---------- Animate product rows on scroll ----------
(function () {
  const sections = document.querySelectorAll('.product-section');

  const rowObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const row = entry.target.querySelector('.products-row');
      if (entry.isIntersecting) {
        if (row) row.classList.add('row-show');
        entry.target.classList.add('show', 'zoom-in');
      } else {
        if (row) row.classList.remove('row-show');
        entry.target.classList.remove('show');
      }
    });
  }, { threshold: 0.45 });

  sections.forEach(sec => {
    sec.classList.add('zoom-init');
    rowObserver.observe(sec);
  });
})();

// ---------- Side menu (hamburger) + scroll-to-section ----------
const menuBtn = document.getElementById("menuButton");
const sideNav = document.getElementById("sideNav");
if (menuBtn) {
  menuBtn.addEventListener("click", (e) => { e.stopPropagation(); sideNav.classList.toggle("open"); });
}
document.querySelectorAll('.side-nav a').forEach(link => {
  link.addEventListener('click', () => {
    const id = link.getAttribute('data-target');
    const section = document.getElementById(id);
    if (section) {
      sideNav.classList.remove('open');
      setTimeout(() => section.scrollIntoView({ behavior: 'smooth' }), 120);
    }
  });
});
document.addEventListener('click', (e) => {
  if (!sideNav.contains(e.target) && !menuBtn.contains(e.target)) sideNav.classList.remove('open');
});

// ---------- Parallax + zoom-in reveal ----------
(function () {
  const parallaxSections = Array.from(document.querySelectorAll('.product-section.parallax'));
  if (!parallaxSections.length) return;

  let ticking = false;
  function onScroll() {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        parallaxSections.forEach((sec, idx) => {
          const rect = sec.getBoundingClientRect();
          const percent = (rect.top + rect.height / 2) / (window.innerHeight + rect.height);
          const speed = 15 + idx * 6;
          const offset = (percent - 0.5) * speed;
          sec.style.setProperty('--parallax-y', `${offset}px`);
        });
        ticking = false;
      });
      ticking = true;
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

// ---------- Minimal Bullet Progress Bar ----------
(function () {
  const bullets = document.querySelectorAll("#bulletProgress .bullet");
  const sectionIds = ["smartphones","laptops","smartwatches","headphones","tablets","cameras"];
  const sections = sectionIds.map(id => document.getElementById(id));

  function updateBullets() {
    let closest = 0;
    let minDist = Infinity;
    sections.forEach((sec, i) => {
      const rect = sec.getBoundingClientRect();
      const dist = Math.abs(rect.top - window.innerHeight * 0.35);
      if (dist < minDist) { minDist = dist; closest = i; }
    });
    bullets.forEach((b, i) => b.classList.toggle("active", i === closest));
  }

  window.addEventListener("scroll", updateBullets);
  updateBullets();

  bullets.forEach((b, idx) => {
    b.addEventListener("click", () => sections[idx].scrollIntoView({ behavior: "smooth" }));
  });
})();

// ---------- Show/hide bullets around hero ----------
(function () {
  const bulletBar = document.getElementById("bulletProgress");
  const triggerDown = document.getElementById("bulletTrigger");
  const triggerUp = document.getElementById("heroTrigger");

  const observerDown = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) bulletBar.classList.add("visible");
  }, { threshold: 1.0 });

  const observerUp = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) bulletBar.classList.remove("visible");
  }, { threshold: 1.0 });

  observerDown.observe(triggerDown);
  observerUp.observe(triggerUp);
})();

// ---------- Apply parallax transform to ::before ----------
(function () {
  const style = document.createElement('style');
  style.innerHTML = `.product-section::before { transform: translateY(var(--parallax-y, 0px)) scale(1.02); }`;
  document.head.appendChild(style);
})();

// ---------- Card float on mouse move ----------
(function () {
  const rows = document.querySelectorAll('.products-row');
  rows.forEach(row => {
    row.addEventListener('mousemove', (e) => {
      Array.from(row.querySelectorAll('.product-card')).forEach(card => {
        const cardRect = card.getBoundingClientRect();
        const dx = (e.clientX - (cardRect.left + cardRect.width/2)) / 40;
        const dy = (e.clientY - (cardRect.top + cardRect.height/2)) / 80;
        card.style.transform = `translateY(${ -8 + dy }px) translateX(${ -dx }px) scale(1.01)`;
      });
    });
    row.addEventListener('mouseleave', () => {
      row.querySelectorAll('.product-card').forEach(card => card.style.transform = '');
    });
  });
})();

// ---------- Scroll indicator ----------
(function () {
  const indicator = document.getElementById('scrollIndicator');
  function check() {
    if (!indicator) return;
    indicator.style.display = window.scrollY > 40 ? 'none' : 'block';
  }
  window.addEventListener('scroll', check, { passive: true });
  check();
})();

// ---------- Ensure rows animate after DOM load ----------
window.addEventListener('load', () => {
  setTimeout(() => {
    document.querySelectorAll('.product-section').forEach(sec => {
      const row = sec.querySelector('.products-row');
      const rect = sec.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.75 && row) row.classList.add('row-show');
    });
  }, 200);
});

// ---------- PRODUCT CARD CLICK ----------
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".product-card").forEach(card => {
    card.addEventListener("click", (e) => {
      e.preventDefault();

      // Make sure each card has a data-product attribute
      const productName = card.dataset.product;
      if (!productName) {
        console.error("Product name not set on card!");
        return;
      }

      const token = localStorage.getItem("authToken"); // ensure key matches login
      if (!token) {
        alert("Please login to place an order.");
        window.location.href = "login.html";
        return;
      }

      // Save product in session storage and redirect
      sessionStorage.setItem("selectedProduct", productName);
      window.location.href = "order-confirmation.html";
    });
  });
});