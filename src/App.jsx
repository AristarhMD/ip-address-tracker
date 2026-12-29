import { useState, useEffect, useRef } from "react";
import { initialIp, getUserRequestedIpData } from "./geoFunctions";
import * as L from "leaflet";
import "leaflet/dist/leaflet.css";

const locationIcon = new L.Icon({
  iconUrl: "/assets/icon-location.svg",
  iconSize: [36, 46],
  iconAnchor: [13, 46],
});

function App() {
  const [userIp, setUserIp] = useState(null);
  const [fetchedInfo, setFetchedInfo] = useState(null);
  const [error, setError] = useState(null);

  // Refs for map
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);

  // Initial IP address of the user
  useEffect(() => {
    async function init() {
      try {
        const dataGeo = await initialIp();

        setFetchedInfo({
          ipAddres: dataGeo.ip,
          location: dataGeo.location.city,
          timeZone: dataGeo.location.timezone,
          isp: dataGeo.isp,
        });

        // Set the map
        if (mapRef.current) {
          mapRef.current.setView(
            [dataGeo.location.lat, dataGeo.location.lng],
            15,
          );
        }

        if (!mapRef.current) {
          const map = new L.Map(mapContainerRef.current, {
            minZoom: 15,
            maxZoom: 15,
            zoomControl: false,
          }).setView([dataGeo.location.lat, dataGeo.location.lng], 15);

          new L.TileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 15,
            attribution:
              '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
          }).addTo(map);

          mapRef.current = map;
          return () => {
            map.remove();
            mapRef.current = null;
          };
        }

        // Guard for marker
        if (markerRef.current) markerRef.current.remove();
        // Set the marker
        markerRef.current = new L.Marker(
          [dataGeo.location.lat, dataGeo.location.lng],
          { icon: locationIcon },
        ).addTo(mapRef.current);

        setError(false);
      } catch (error) {
        console.error(error);
        setError(true);
      }
    }

    init();
  }, []);

  // Fetching the ip address or domain name
  useEffect(() => {
    if (userIp === null) return;
    async function getGeoInfo(userIp) {
      try {
        setError(false);

        const data = await getUserRequestedIpData(userIp);

        setFetchedInfo({
          ipAddres: data.ip,
          location: data.location.city,
          timeZone: data.location.timezone,
          isp: data.isp,
        });

        if (mapRef.current) {
          mapRef.current.setView([data.location.lat, data.location.lng], 15);
        }

        if (markerRef.current) markerRef.current.remove();
        markerRef.current = new L.Marker(
          [data.location.lat, data.location.lng],
          { icon: locationIcon },
        ).addTo(mapRef.current);
      } catch (error) {
        console.error(error);
        setError(true);
      }
    }
    getGeoInfo(userIp);
  }, [userIp]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const inputVal = e.target.address.value;
    if (inputVal.trim() === "") return;
    setUserIp(inputVal);
    e.target.address.value = "";
  };

  return (
    <main className="relative flex flex-col min-h-dvh">
      {/* Top image */}
      <div className="w-full h-75 md:h-70 shrink-0">
        <picture>
          <source
            media="(min-width: 768px )"
            srcSet="/assets/pattern-bg-desktop.png"
          />
          <img
            src="/assets/pattern-bg-mobile.png"
            alt="background image"
            className="w-full h-full object-cover"
          />
        </picture>
      </div>

      <div ref={mapContainerRef} className="flex-1 min-h-125 md:min-h-130">
        {/* Map goes here */}
      </div>

      {/* Form input an other  */}
      <section className="absolute top-9 left-1/2 -translate-x-1/2 w-[87.2%] md:w-[72.26%] xl:w-[77.15%] flex flex-col items-center gap-6 xl:gap-12">
        <div className="w-full flex flex-col items-center gap-6">
          <h1 className="preset-2 md:preset-1 text-white text-center">
            IP Address Tracker
          </h1>
          <form
            action=""
            className="group relative w-full max-w-139"
            onSubmit={handleSubmit}
          >
            <label htmlFor="address" className="sr-only">
              Search for an IP or domain
            </label>
            <input
              type="text"
              name="address"
              id="address"
              className="py-5 pl-4 pr-18.5 preset-4 text-gray-950 placeholder:text-gray-950/50 bg-white w-full rounded-[15px] cursor-pointer"
              placeholder="Search for any IP address or domain"
            />
            <button
              aria-label="Search"
              className="absolute h-full right-0 top-0 w-14.5 bg-black group-hover:bg-gray-950 flex items-center justify-center rounded-r-[15px] cursor-pointer"
              type="submit"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="11"
                height="14"
                className="stroke-white"
              >
                <path fill="none" strokeWidth="3" d="M2 1l6 6-6 6" />
              </svg>
            </button>
          </form>
        </div>

        {error && (
          <div
            className="w-full py-8 px-6 md:px-8  bg-white rounded-[15px] shadow-info"
            role="alert"
          >
            <h2 className="preset-2 md:preset-1 text-gray-950 text-center">
              Something went wrong....Please try again.
            </h2>
          </div>
        )}

        {/* Info from API */}
        {fetchedInfo && !error && (
          <div className="w-full py-8 px-6 md:px-8 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 md:gap-8 bg-white rounded-[15px] shadow-info">
            <p className="preset-3 xl:preset-2 text-gray-950 text-center md:text-left flex flex-col gap-2 md:gap-4 md:border-r md:border-black/15">
              <span className="preset-6 md:preset-5 opacity-50">
                IP Address
              </span>
              {fetchedInfo.ipAddres}
            </p>
            <p className="preset-3 xl:preset-2 text-gray-950 text-center md:text-left flex flex-col gap-2 md:gap-4 xl:border-r xl:border-black/15">
              <span className="preset-6 md:preset-5 opacity-50">Location</span>
              {fetchedInfo.location}
            </p>
            <p className="preset-3 xl:preset-2 text-gray-950 text-center md:text-left flex flex-col gap-2 md:gap-4 md:border-r md:border-black/15">
              <span className="preset-6 md:preset-5 opacity-50">Timezone</span>
              UTC {fetchedInfo.timeZone}
            </p>

            <p className="preset-3 xl:preset-2 text-gray-950 text-center md:text-left flex flex-col gap-2 md:gap-4">
              <span className="preset-6 md:preset-5 opacity-50">ISP</span>
              {fetchedInfo.isp ? fetchedInfo.isp : "-"}
            </p>
          </div>
        )}
      </section>
    </main>
  );
}

export default App;
