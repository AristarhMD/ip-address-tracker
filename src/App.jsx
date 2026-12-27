import { useState, useEffect, useRef } from "react";
import * as L from "leaflet";
import "leaflet/dist/leaflet.css";

const locationIcon = new L.Icon({
  iconUrl: "/assets/icon-location.svg",
  iconSize: [46, 56],
  iconAnchor: [23, 56],
});

function App() {
  const geoKey = import.meta.env.VITE_GEO_KEY;
  const [userIp, setUserIp] = useState(null);
  const [fetchedInfo, setFetchedInfo] = useState(null);
  // Refs for map
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);

  // Map const
  useEffect(() => {
    const map = new L.Map(mapContainerRef.current, {
      minZoom: 15,
      maxZoom: 15,
      zoomControl: false,
    }).setView([51.505, -0.09], 15);

    new L.TileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Initial IP address of the user
  useEffect(() => {
    async function getUserIp() {
      try {
        const res = await fetch("https://api.ipify.org?format=json");
        const data = await res.json();

        const resGeo = await fetch(
          `https://geo.ipify.org/api/v2/country,city?apiKey=at_${geoKey}&ipAddress=${data.ip}`,
        );
        const dataGeo = await resGeo.json();

        setFetchedInfo({
          ipAddres: dataGeo.ip,
          location: dataGeo.location.city,
          timeZone: dataGeo.location.timezone,
          isp: dataGeo.isp,
        });

        if (mapRef.current) {
          mapRef.current.setView(
            [dataGeo.location.lat, dataGeo.location.lng],
            13,
          );
        }

        if (markerRef.current) markerRef.current.remove();
        markerRef.current = new L.Marker(
          [dataGeo.location.lat, dataGeo.location.lng],
          { icon: locationIcon },
        ).addTo(mapRef.current);
      } catch (error) {
        console.error(error);
      }
    }

    getUserIp();
  }, []);

  // Fetching the ip address or domain name
  useEffect(() => {
    if (userIp === null) return;
    async function getGeoInfo() {
      try {
        const res = await fetch(
          `https://geo.ipify.org/api/v2/country,city?apiKey=at_${geoKey}&ipAddress=${userIp}`,
        );
        const data = await res.json();

        setFetchedInfo({
          ipAddres: data.ip,
          location: data.location.city,
          timeZone: data.location.timezone,
          isp: data.isp,
        });

        if (mapRef.current) {
          mapRef.current.setView([data.location.lat, data.location.lng], 13);
        }

        if (markerRef.current) markerRef.current.remove();
        markerRef.current = new L.Marker(
          [data.location.lat, data.location.lng],
          { icon: locationIcon },
        ).addTo(mapRef.current);
      } catch (error) {
        console.error(error);
      }
    }
    getGeoInfo(userIp);
  }, [userIp]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const inputVal = e.target.address.value;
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
            className="relative w-full max-w-139"
            onSubmit={handleSubmit}
          >
            <input
              type="text"
              name="address"
              id="address"
              className="py-5 pl-4 pr-18.5 preset-7 text-gray-950 placeholder:text-gray-950/50 bg-white w-full rounded-[15px] cursor-pointer"
              placeholder="Search for any IP address or domain"
            />
            <button className="absolute h-full right-0 top-0 w-14.5 bg-black flex items-center justify-center rounded-r-[15px] cursor-pointer">
              <svg xmlns="http://www.w3.org/2000/svg" width="11" height="14">
                <path
                  fill="none"
                  stroke="#FFF"
                  strokeWidth="3"
                  d="M2 1l6 6-6 6"
                />
              </svg>
            </button>
          </form>
        </div>

        {/* Info from API */}
        {fetchedInfo && (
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
            {fetchedInfo.isp && (
              <p className="preset-3 xl:preset-2 text-gray-950 text-center md:text-left flex flex-col gap-2 md:gap-4">
                <span className="preset-6 md:preset-5 opacity-50">ISP</span>
                {fetchedInfo.isp}
              </p>
            )}
          </div>
        )}
      </section>
    </main>
  );
}

export default App;
