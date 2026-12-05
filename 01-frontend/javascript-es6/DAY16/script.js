
// =====================================
// 1. DOM ELEMENTS
// =====================================

const productGrid = document.querySelector(".product-grid");

const products = document.querySelectorAll(".product-card");

const checkboxes = document.querySelectorAll(
    ".filter-option input[type='checkbox']"
);

const sortSelect = document.querySelector("#sort");

const productCount = document.querySelector(".product-count strong");


// =====================================
// 2. FILTER PRODUCTS
// =====================================

function filterProducts() {

    // Get all checked checkboxes
    const checkedFilters = Array.from(checkboxes)
        .filter(checkbox => checkbox.checked);

    // Separate filters into categories
    const selectedBrands = checkedFilters
        .filter(item => item.closest(".filter-group")
            .querySelector("h4").textContent === "Brand")
        .map(item => item.value);

    const selectedCategories = checkedFilters
        .filter(item => item.closest(".filter-group")
            .querySelector("h4").textContent === "Category")
        .map(item => item.value);

    const selectedAvailability = checkedFilters
        .filter(item => item.closest(".filter-group")
            .querySelector("h4").textContent === "Availability")
        .map(item => item.value);

    // Check every product
    products.forEach(product => {

        const brand = product.dataset.brand;
        const category = product.dataset.category;
        const stock = product.dataset.stock;

        // Brand condition
        const brandMatch =
            selectedBrands.length === 0 ||
            selectedBrands.includes(brand);

        // Category condition
        const categoryMatch =
            selectedCategories.length === 0 ||
            selectedCategories.includes(category);

        // Availability condition
        const availabilityMatch =
            selectedAvailability.length === 0 ||
            selectedAvailability.includes(stock);

        // Combine all conditions
        const isVisible =
            brandMatch && categoryMatch && availabilityMatch;

        product.style.display = isVisible ? "" : "none";

    });

    updateProductCount();

}


// =====================================
// 3. UPDATE PRODUCT COUNT
// =====================================

function updateProductCount() {

    const visibleProducts = Array.from(products)
        .filter(product => product.style.display !== "none");

    productCount.textContent = visibleProducts.length;

}


// =====================================
// 4. SORT PRODUCTS
// =====================================

function sortProducts() {

    const sortValue = sortSelect.value;

    const productArray = Array.from(products);

    productArray.sort((a, b) => {

        const priceA = Number(a.dataset.price);
        const priceB = Number(b.dataset.price);

        const nameA = a.querySelector("h3").textContent.toLowerCase();
        const nameB = b.querySelector("h3").textContent.toLowerCase();

        switch (sortValue) {

            case "price-low":
                return priceA - priceB;

            case "price-high":
                return priceB - priceA;

            case "name":
                return nameA.localeCompare(nameB);

            case "newest":
                return Number(b.dataset.date || 0) -
                       Number(a.dataset.date || 0);

            case "oldest":
                return Number(a.dataset.date || 0) -
                       Number(b.dataset.date || 0);

            default:
                return 0;
        }

    });

    // Put sorted products back into the grid
    productArray.forEach(product => {
        productGrid.appendChild(product);
    });

}


// =====================================
// 5. EVENT LISTENERS
// =====================================

// Listen for checkbox changes
checkboxes.forEach(checkbox => {

    checkbox.addEventListener("change", filterProducts);

});

// Listen for sorting changes
sortSelect.addEventListener("change", sortProducts);


// =====================================
// 6. INITIALIZE
// =====================================

updateProductCount();
