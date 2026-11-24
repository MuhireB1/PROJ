// Store the nav button//
const navBtn = document.querySelector("#nav-button");
const navLinks = document.querySelector("#navigation");

//NAVIGATION//
// Toggle the nav button//
navBtn.addEventListener("click", () => {
    navBtn.classList.toggle("show");
    navLinks.classList.toggle("show");
});
