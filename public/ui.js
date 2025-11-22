// Floating labels for autofilled fields
document.querySelectorAll(".input-group input").forEach((input) => {
  if (input.value.trim() !== "") {
    input.classList.add("has-text");
  }
  input.addEventListener("input", () => {
    if (input.value.trim() !== "") input.classList.add("has-text");
    else input.classList.remove("has-text");
  });
});

// Password toggle
function togglePassword(id, icon) {
  const field = document.getElementById(id);
  
  if (field.type === "password") {
    field.type = "text";
    icon.textContent = "👁️‍🗨️"; // slashed eye
  } else {
    field.type = "password";
    icon.textContent = "👁"; // normal eye
  }
}

// Shake animation on invalid submit
document.querySelectorAll(".auth-form").forEach((form) => {
  form.addEventListener("submit", (e) => {
    const inputs = form.querySelectorAll("input");
    for (let i = 0; i < inputs.length; i++) {
      if (!inputs[i].checkValidity()) {
        e.preventDefault();
        form.classList.remove("error-shake");
        void form.offsetWidth; // reset animation
        form.classList.add("error-shake");
        return;
      }
    }
  });
});

// 3D tilt effect
document.querySelectorAll(".tilt-card").forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `rotateX(${y * -6}deg) rotateY(${x * 6}deg)`;
  });

  card.addEventListener("mouseleave", () => {
    card.style.transform = "rotateX(0) rotateY(0)";
  });
});
