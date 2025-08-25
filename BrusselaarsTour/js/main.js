// Geen DomContentLoaded listener sinds barba ervoor zorgt 
function initCategoriesPage() {

  const categoryButtons = document.querySelectorAll(".button-23");
  const findBtn = document.querySelector(".section-four .home__buttons .right .button");

  categoryButtons.forEach((button) => {
    button.onclick = () => {
      button.classList.toggle("selected");
    };
  });

  findBtn.addEventListener("click", function (e) {
    const selected = getSelectedCategories();
    if (selected.length === 0) {
      e.preventDefault();
      return;
    }
    sessionStorage.setItem("selectedCategories", JSON.stringify(selected));
    console.log("Saved to sessionStorage:", selected);
  });

  function getSelectedCategories() {
    const selectedButtons = document.querySelectorAll(".button-23.selected");
    const selected = [];
    selectedButtons.forEach((btn) => {
      selected.push(btn.dataset.id);
    });
    return selected;
  }
}
