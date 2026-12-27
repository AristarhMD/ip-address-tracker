const geoKey = import.meta.env.VITE_GEO_KEY;

export async function initialIp() {
  try {
    const res = await fetch("https://api.ipify.org?format=json");
    const data = await res.json();
    console.log(data);
    const resGeo = await fetch(
      `https://geo.ipify.org/api/v2/country,city?apiKey=at_${geoKey}&ipAddress=${data.ip}`,
    );
    const dataGeo = await resGeo.json();
    return dataGeo;
  } catch (error) {
    console.error(error);
  }
}

export async function getUserRequestedIpData(ip) {
  try {
    const res = await fetch(
      `https://geo.ipify.org/api/v2/country,city?apiKey=at_${geoKey}&ipAddress=${ip}`,
    );
    const data = await res.json();
    return data;
  } catch (error) {
    console.error(error);
  }
}
