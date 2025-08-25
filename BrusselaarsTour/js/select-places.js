// Geen DomContentLoaded listener sinds barba ervoor zorgt 
function initPlacesPage() {
  const API = {
    museums:
      "https://opendata.brussels.be/api/explore/v2.1/catalog/datasets/bruxelles_musees/records",
    parks:
      "https://opendata.brussels.be/api/explore/v2.1/catalog/datasets/parcs_et_jardins_publics/records",
    cultural:
      "https://opendata.brussels.be/api/explore/v2.1/catalog/datasets/bruxelles_lieux_culturels/records"
  };

  const statusEl = document.querySelector("#status");
  const resultsEl = document.querySelector("#results");
  const searchBar = document.querySelector("#search");
  const loadMoreBtn = document.querySelector("#loadMore");
  const communeSelect = document.querySelector("#commune");
  const saveListLink = document.querySelector("#saveListLink");
  const sortAscBtn = document.querySelector("#sortAsc");
  const sortDescBtn = document.querySelector("#sortDesc");
  let selectedListEl = document.querySelector("#selectedList");
  let selectedItems = JSON.parse(sessionStorage.getItem("myPlaces") || "[]");
  let allItems = [];
  let filtered = [];
  const PAGE_SIZE = 10;
  let shownCount = 0;
  let sortMode = "name-asc";

  renderSelectedList();
  updateSaveListState();

  function makeKey(item) {
    return (item.title || "").trim() + "||" + (item.address || "").trim();
  }

  function addToSelected(item) {
    const key = makeKey(item);
    if (selectedItems.some((p) => makeKey(p) === key)) return;
    selectedItems.push(item);
    sessionStorage.setItem("myPlaces", JSON.stringify(selectedItems));
    renderSelectedList();
  }

  function removeFromSelected(item) {
    selectedItems = selectedItems.filter((p) => makeKey(p) !== makeKey(item));
    sessionStorage.setItem("myPlaces", JSON.stringify(selectedItems));
    renderSelectedList();
  }

  function renderSelectedList() {
    selectedListEl.innerHTML = "";
    selectedItems.forEach((it) => {
      const li = document.createElement("li");
      li.textContent = it.title || "Untitled";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "remove-btn";
      btn.innerHTML = '<i class="ri-delete-bin-6-line"></i>';
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        removeFromSelected(it);
      });

      li.appendChild(btn);
      selectedListEl.appendChild(li);
    });
    updateSaveListState();
  }

  function updateSaveListState() {
    if (selectedItems.length > 0) {
      saveListLink.classList.remove("disabled");
      saveListLink.href = "tour.html";
    } else {
      saveListLink.classList.add("disabled");
      saveListLink.removeAttribute("href");
    }
  }

  saveListLink.addEventListener("click", () => {
    if (selectedItems.length > 0) {
      sessionStorage.setItem("mySelectedList", JSON.stringify(selectedItems));
    }
  });

  const selectedCats = JSON.parse(
    sessionStorage.getItem("selectedCategories") || "[]"
  );
  loadMoreBtn.disabled = true;

  fetchAllSelected(selectedCats)
    .then((items) => {
      allItems = [...items];
      filtered = [...items];
      shownCount = 0;

      buildCommuneFacet(allItems);
      applySort();

      statusEl.textContent = `${filtered.length} places found.`;
      resultsEl.innerHTML = "";
      renderNextChunk();

      searchBar.addEventListener("input", () => {
        clearTimeout(searchBar._t);
        searchBar._t = setTimeout(() => {
          refilter();
          shownCount = 0;
          resultsEl.innerHTML = "";
          applySort();
          statusEl.textContent = `${filtered.length} places found.`;
          renderNextChunk();
        }, 250);
      });

      sortAscBtn.addEventListener("click", (e) => {
        e.preventDefault();
        setSortMode("name-asc");
      });
      sortDescBtn.addEventListener("click", (e) => {
        e.preventDefault();
        setSortMode("name-desc");
      });

      communeSelect.addEventListener("change", () => {
        refilter();
        shownCount = 0;
        resultsEl.innerHTML = "";
        applySort();
        statusEl.textContent = `${filtered.length} places found.`;
        renderNextChunk();
      });

      loadMoreBtn.addEventListener("click", renderNextChunk);
      updateActiveSortButtons();
    })
    .catch((err) => {
      console.error("places: load failed", err);
      statusEl.textContent = "Failed to load data.";
      loadMoreBtn.disabled = true;
    });

  function setSortMode(mode) {
    sortMode = mode;
    updateActiveSortButtons();
    applySort();
    shownCount = 0;
    resultsEl.innerHTML = "";
    renderNextChunk();
  }

  function updateActiveSortButtons() {
    sortAscBtn.classList.toggle("selected", sortMode === "name-asc");
    sortDescBtn.classList.toggle("selected", sortMode === "name-desc");
  }

  function fetchAllSelected(cats) {
    const tasks = cats.map((cat) => {
      if (cat === "museums")
        return fetchDatasetPaged(API.museums, 200, "museums");
      if (cat === "parks") return fetchDatasetPaged(API.parks, 300, "parks");
      if (cat === "cultural")
        return fetchDatasetPaged(API.cultural, 200, "cultural");
      return [];
    });
    return Promise.all(tasks).then((arrs) => arrs.flat());
  }

  function fetchDatasetPaged(baseUrl, maxTotal, datasetKey) {
    const CHUNK = 100;
    const pages = Math.ceil(maxTotal / CHUNK);
    const tasks = [];
    for (let i = 0; i < pages; i++) {
      tasks.push(
        fetchDatasetPage(
          `${baseUrl}?limit=${CHUNK}&offset=${i * CHUNK}`,
          datasetKey
        )
      );
    }
    return Promise.all(tasks).then((arrs) => arrs.flat());
  }

  function fetchDatasetPage(url, datasetKey) {
    return fetch(url)
      .then((res) => res.json())
      .then((data) => buildPlacesFromApi(data.results || [], datasetKey));
  }

  function buildPlacesFromApi(results, dataset) {
    return results
      .map((r) => {
        if (dataset === "museums") {
          const commune = r.commune;
          const pc = r.code_postal || "";
          const street = r.adresse || "";
          const address = [street, [pc, commune].filter(Boolean).join(" ")]
            .filter(Boolean)
            .join(" — ");
          return {
            title: r.nom,
            address,
            lat: r.coordonnees_geographiques.lat,
            long: r.coordonnees_geographiques.lon,
            commune
          };
        }
        if (dataset === "cultural") {
          const commune = r.lieu;
          const pc = r.code_postal || "";
          const street = r.adresse || "";
          const address = [street, [pc, commune].filter(Boolean).join(" ")]
            .filter(Boolean)
            .join(" — ");
          return {
            title: r.description,
            address,
            lat: r.coordonnees_geographiques.lat,
            long: r.coordonnees_geographiques.lon,
            commune
          };
        }
        if (dataset === "parks") {
          const commune = r.municipality_fr;
          const pc = r.postalcode || "";
          const address = [commune, pc].filter(Boolean).join(" ");
          return {
            title: r.name_fr || "Unnamed park",
            address,
            lat: r.geo_point_2d.lat,
            long: r.geo_point_2d.lon,
            commune
          };
        }
        return null;
      })
      .filter(Boolean);
  }

  function renderNextChunk() {
    const next = filtered.slice(shownCount, shownCount + PAGE_SIZE);
    appendList(next, resultsEl);
    shownCount += next.length;
    loadMoreBtn.disabled = shownCount >= filtered.length;
  }

  function appendList(items, container) {
    for (const item of items) {
      const li = document.createElement("li");
      const strong = document.createElement("strong");
      strong.textContent = item.title || item.address || "Unnamed place";
      li.appendChild(strong);

      if (item.address && item.address !== strong.textContent) {
        const span = document.createElement("span");
        span.className = "meta";
        span.textContent = " — " + item.address;
        li.appendChild(span);
      }

      li.addEventListener("click", () => addToSelected(item));
      li.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          addToSelected(item);
        }
      });

      container.appendChild(li);
    }
  }

  function applySort() {
    filtered.sort((a, b) => {
      const an = (a.title || "").toLowerCase();
      const bn = (b.title || "").toLowerCase();
      return sortMode === "name-asc"
        ? an.localeCompare(bn, "fr")
        : bn.localeCompare(an, "fr");
    });
  }

  function refilter() {
    const searchBarValue = (searchBar.value || "").trim().toLowerCase();
    const byComm = (communeSelect.value || "").trim().toLowerCase();
    filtered = allItems.filter((x) => {
      const textOk = !searchBarValue || (x.title || "").toLowerCase().includes(searchBarValue);
      const comOk = !byComm || (x.commune || "").toLowerCase() === byComm;
      return textOk && comOk;
    });
  }

  function buildCommuneFacet(items) {
    const counts = {};
    for (const it of items) {
      const c = (it.commune || "").trim();
      if (c) counts[c] = (counts[c] || 0) + 1;
    }
    Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .forEach(([name, count]) => {
        const opt = document.createElement("option");
        opt.value = name;
        opt.textContent = `${name} (${count})`;
        communeSelect.appendChild(opt);
      });
  }
}
