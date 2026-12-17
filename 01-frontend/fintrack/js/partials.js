/* =========================================================
   HTML PARTIALS LOADER (ទាញ File HTML តូចៗពី partials/ មកបញ្ចូល)
   ========================================================= */

/**
 * ទាញយក និងបញ្ចូល File HTML ទាំងអស់ដែលមាន attribute [data-include]។
 * Fetch and inject all elements with a [data-include] attribute.
 */
async function loadHtmlPartials() {
    const placeholders = Array.from(document.querySelectorAll("[data-include]"));
    if (placeholders.length === 0) return;

    await Promise.all(
        placeholders.map(async (placeholder) => {
            const path = placeholder.getAttribute("data-include");
            if (!path) return;

            try {
                const response = await fetch(path);
                if (!response.ok) {
                    throw new Error(`Failed to load ${path} (${response.status})`);
                }
                const html = await response.text();
                placeholder.outerHTML = html;
            } catch (error) {
                console.error(`Error loading partial "${path}":`, error);
            }
        })
    );
}
