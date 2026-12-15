const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const results = document.getElementById("results");
const resultCount = document.getElementById("result-count");
const searchStatus = document.getElementById("search-status");
const emptyState = document.getElementById("empty-state");

searchForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const query = searchInput.value.trim();
  if (!query) return;

  results.innerHTML = "";
  resultCount.textContent = "0 images found";
  emptyState.hidden = true;
  searchStatus.textContent = "Searching Wikimedia Commons…";
  searchStatus.hidden = false;

  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(query)}&gsrnamespace=6&gsrlimit=12&prop=imageinfo&iiprop=url&iiurlwidth=640&format=json&formatversion=2&origin=*`;
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Image search failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const pages = data.query?.pages || [];

    pages.forEach((page) => {
      const imageInfo = page.imageinfo?.[0];
      if (!imageInfo) return;

      const card = document.createElement("a");
      card.className = "result-card";
      card.href = imageInfo.url;
      card.target = "_blank";
      card.rel = "noopener noreferrer";

      const image = document.createElement("img");
      image.className = "result-image";
      image.src = imageInfo.thumburl || imageInfo.url;
      image.alt = page.title.replace(/^File:/i, "").replace(/_/g, " ");
      image.loading = "lazy";

      const caption = document.createElement("p");
      caption.className = "result-caption";
      caption.textContent = page.title.replace(/^File:/i, "").replace(/_/g, " ");

      card.appendChild(image);
      card.appendChild(caption);
      results.appendChild(card);
    });

    const count = results.childElementCount;
    resultCount.textContent = `Showing ${count} image${count === 1 ? "" : "s"} for “${query}”`;
    searchStatus.hidden = count > 0;
    searchStatus.textContent = count === 0
      ? `No results for “${query}”. Try another search.`
      : "";
  } catch (error) {
    console.error("Image search failed:", error);
    searchStatus.textContent = "Something went wrong. Please try again.";
    searchStatus.hidden = false;
  }
});
