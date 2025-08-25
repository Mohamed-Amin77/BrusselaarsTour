window.addEventListener("DOMContentLoaded", initTourPage);

function initTourPage() {
  const routeFromLocationBtn = document.getElementById("routeFromLocationBtn");
  const openRouteLinkBtn = document.getElementById("openRouteLinkBtn");
  const printTourBtn = document.getElementById("printTourBtn");
  const mapEl = document.getElementById("map");
  let map,
    directionsService,
    directionsRenderer,
    markers = [];
  let myLocationMarker = null;

  if (!mapEl) return;

  map = new google.maps.Map(mapEl, {
    center: { lat: 50.8467, lng: 4.3525 }, //Brussels fallback
    zoom: 13,
    mapTypeControl: false,
    fullscreenControl: true,
    streetViewControl: true
  });

  directionsService = new google.maps.DirectionsService();
  directionsRenderer = new google.maps.DirectionsRenderer({
    map,
    suppressMarkers: true
  });

  const places = readSavedPlaces();
  const bounds = new google.maps.LatLngBounds();
  markers = [];

  places.forEach((p) => {
    const pos = { lat: +p.lat, lng: +p.long };
    bounds.extend(pos);

    const marker = new google.maps.Marker({
      position: pos,
      map,
      title: p.title || "Place"
    });

    marker.addListener("click", async () => {
      const myPos = await getMyLocation();
      if (myPos) drawRoute(myPos, pos);
    });

    markers.push(marker);
  });

  if (markers.length === 1) {
    map.setCenter(markers[0].getPosition());
    map.setZoom(15);
  } else if (markers.length > 1) {
    map.fitBounds(bounds, { top: 40, right: 40, bottom: 40, left: 40 });
  }

  function showMyLocationMarker(pos) {
    if (!myLocationMarker) {
      myLocationMarker = new google.maps.Marker({
        map,
        position: pos,
        title: "My location",
        zIndex: 999,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 8,
          fillColor: "#1a73e8",
          fillOpacity: 1,
          strokeColor: "#fff",
          strokeWeight: 2
        }
      });
    }
  }

  routeFromLocationBtn.addEventListener("click", async () => {
    if (!markers.length) return;
    const myPos = await getMyLocation();
    if (!myPos) return;

    showMyLocationMarker(myPos);

    const last = markers[markers.length - 1].getPosition().toJSON();
    const waypoints = markers.slice(0, -1).map((m) => ({
      location: m.getPosition(),
      stopover: true
    }));

    directionsService.route(
      {
        origin: myPos,
        destination: last,
        waypoints,
        optimizeWaypoints: true,
        travelMode: google.maps.TravelMode.WALKING
      },
      (res, status) => {
        if (status === "OK") directionsRenderer.setDirections(res);
      }
    );
  });

  openRouteLinkBtn.addEventListener("click", () => {
    if (!places.length) return;

    const waypointStr = places
      .slice(0, -1)
      .map((p) => `${p.lat},${p.long}`)
      .join("|");

    const dest = places[places.length - 1];

    const url =
      `https://www.google.com/maps/dir/?api=1` +
      `&origin=My+Location` +
      `&destination=${dest.lat},${dest.long}` +
      (waypointStr ? `&waypoints=${encodeURIComponent(waypointStr)}` : ``) +
      `&travelmode=walking`;

    window.open(url, "_blank");
  });
  printTourBtn.addEventListener("click", () => {
    window.print();
  });
}

function readSavedPlaces() {
  try {
    const arr = JSON.parse(sessionStorage.getItem("mySelectedList") || "[]");
    return (arr || []).filter(
      (p) => Number.isFinite(+p.lat) && Number.isFinite(+p.long)
    );
  } catch {
    return [];
  }
}

function getMyLocation() {
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    );
  });
}

function drawRoute(origin, destination) {
  directionsService.route(
    {
      origin,
      destination,
      travelMode: google.maps.TravelMode.WALKING
    },
    (res, status) => {
      if (status === "OK") directionsRenderer.setDirections(res);
    }
  );
}
