/*
StAuth10244: I Jashanjot Kaur, 000915010 certify that this material is my original work.
No other person's work has been used without due acknowledgement.
I have not made my work available to anyone else.
*/

let map;
let markers = [];
let userMarkerId = null;
let starting_point = "";
let arrival_point = "";
let directionsService, directionsRenderer;
let tobtn;

function generateId() {
  return 'm_' + Math.random().toString(36).slice(2,9);
}
function initMap() {
  geocoder = new google.maps.Geocoder();
  infoWindow = new google.maps.InfoWindow();
  directionsService = new google.maps.DirectionsService();
  directionsRenderer = new google.maps.DirectionsRenderer({ suppressMarkers: false });
  
  // Initialize map
  map = new google.maps.Map(document.getElementById("map"), {
    center: { lat: 43.2387, lng: -79.8881 },
    zoom: 12,
    mapId: "f2b4c470d87e08a51cccc042"
  });
  directionsRenderer.setMap(map);
  // All park locations
  const locations = [
    { name: "Bayfront Park", position: { lat: 43.2731, lng: -79.8771 }, type: "park" },
    { name: "Royal Botanical Gardens", position: { lat: 43.2892, lng: -79.9061 }, type: "garden" },
    { name: "Dundurn Castle Park", position: { lat: 43.2725, lng: -79.8841 }, type: "historic" },
    { name: "Art Gallery Garden", position: { lat: 43.2563, lng: -79.8716 }, type: "garden" },
    { name: "Hamilton Waterfront Trail", position: { lat: 43.2739, lng: -79.8705 }, type: "trail" },
    { name: "Sam Lawrence Park", position: { lat: 43.2434, lng: -79.8610 }, type: "park" },
    { name: "Albion Falls Park", position: { lat: 43.1953, lng: -79.8193 }, type: "waterfall" },
    { name: "Webster’s Falls", position: { lat: 43.2715, lng: -79.9807 }, type: "waterfall" },
    { name: "Gage Park", position: { lat: 43.2415, lng: -79.8317 }, type: "park" },
    { name: "Confederation Beach Park", position: { lat: 43.2701, lng: -79.7676 }, type: "trail" }
  ];

  // Create markers for initial locations
  locations.forEach((loc) => {
  createAppMarker({
    id: generateId(),
    position: loc.position,
    name: loc.name,
    type: loc.type,
    description: "",
    isUser: false
  });
});

//adding marker by clicking on map 
google.maps.event.addListener(map, "click", function (event) {
  console.log("clicked");
    const clickedLocation = {
    lat: event.latLng.lat(),
    lng: event.latLng.lng()
  };
  createAppMarker({
    id:generateId(),
    position: clickedLocation,
    name: "Custom Marker",
    type: "user",
    description: "Placed by clicking the map",
    isUser: true
  });
  
});
};

// Filter markers by category
function filterMarkers(category) {
  markers.forEach((marker ) => {
    if (category === "all" || marker.type === category) {
      marker.setMap(map);
    } else {
      marker.setMap(null);  
    }
  });
}
//function for creating marker
function createAppMarker({ id=null, position, name, type, description='' , isUser=true }) {
  id = id || generateId();
  // icon selection: user marker uses a different color/icon
  const defaultIcon = 'http://maps.google.com/mapfiles/ms/icons/red-dot.png';
  const userIcon = 'http://maps.google.com/mapfiles/ms/icons/blue-dot.png';
  const newMarker = new google.maps.Marker({
    position,
    map,
    title: name,
    icon: isUser ? userIcon : defaultIcon,
    id,
    type
  });
  markers.push(newMarker);

  // infowindow content created 
  function getInfoContent(addressText = '') {
    return `
      <div style="min-width:200px">
        <h6 style="margin:0 0 .25rem 0">${name}</h6>
        <p class="small mb-1"><strong>Category:</strong> ${type}</p>
        ${ description ? `<p class="small mb-1">${description}</p>` : '' }
        ${ addressText ? `<p class="small text-muted mb-1"><em>${addressText}</em></p>` : '' }
        <div class="d-flex gap-1">
          <button id="dir-to" onclick='setDestination(${JSON.stringify(position)})' class="btn btn-sm btn-outline-secondary">Directions to here</button>

        </div>
      </div>
    `;
  }

  // click handler: geocode for address if needed then open infowindow
  google.maps.event.addListener(newMarker, "click", () => {
    geocoder.geocode({ location: position }, (results, status) => {
      const address = (status === 'OK' && results[0]) ? results[0].formatted_address : '';
      infoWindow.setContent(getInfoContent(address));
      infoWindow.open(map, newMarker);
    });
  });
};

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('btnAddMarker').addEventListener('click', async (e) => {
    const name = document.getElementById('inputName').value.trim();
    const category = document.getElementById('inputCategory').value;
    const address = document.getElementById('inputAddress').value.trim();
    const description = document.getElementById('inputDescription').value.trim();

    if (!name) {
      alert('Please provide a name for the marker.');
      return;
    }

    if (!address) {
      alert('Please provide an address to geocode (or click on map to add manually is not implemented).');
      return;
    }

    // geocode address then create marker
    geocoder.geocode({ address }, (results, status) => {
      if (status === 'OK' && results[0]) {
        const loc = results[0].geometry.location;
        const id = generateId();
        createAppMarker({
          id,
          position: { lat: loc.lat(), lng: loc.lng() },
          name,
          type: category,
          description
        });
        // center map to new marker
        map.panTo({ lat: loc.lat(), lng: loc.lng() });
        // clear form inputs
        document.getElementById('addMarkerForm').reset();
      } else {
        alert('Geocoding failed for that address: ' + status);
      }
    });
  });
  
  document.getElementById('btnClearDirections').addEventListener('click', () => {
    directionsRenderer.set('directions', null);
  });
});


function setDestination(p) {
  
  arrival_point = p;
  console.log("Destination set:", p);
  // optional: auto-render route when both points exist
  if(!starting_point){
    alert("User location is not defined. Click on MY location to get user current location");
  }
  if (starting_point && arrival_point) {
    renderRoute(
      new google.maps.LatLng(starting_point.lat, starting_point.lng),
      new google.maps.LatLng(arrival_point.lat, arrival_point.lng)
    );
  }
}

function placeUserLocation() {
  if (!navigator.geolocation) {
    alert('Geolocation is not supported by your browser.');
    return;
  }

 navigator.geolocation.getCurrentPosition((position) => {
  const coords = { lat: position.coords.latitude, lng: position.coords.longitude };
  map.setCenter(coords);
  map.setZoom(12);
  const id = generateId();
  userMarkerId = id;
  createAppMarker({
    id,
    position: coords,
    name: 'My Location',
    type: 'user',
    description: 'Your current location',
    isUser: true
  });
  starting_point = {lat:coords.lat,lng:coords.lng};
  
}, 
(err) => {
  alert('Could not get your location: ' + err.message);
}, 
{ enableHighAccuracy: true });

}


/* Render route between two LatLngs */
function renderRoute(originLatLng, destLatLng) {
  directionsService.route({
    origin: originLatLng,
    destination: destLatLng,
    travelMode: google.maps.TravelMode.DRIVING
  }, (result, status) => {
    if (status === 'OK') {
      directionsRenderer.setDirections(result);
      // fit map to route
      if (result.routes && result.routes[0] && result.routes[0].bounds) {
        map.fitBounds(result.routes[0].bounds);
      }
      
    } else {
      alert('Directions request failed: ' + status);
    }
  });
   directionsRenderer.set('directions', null);
}


