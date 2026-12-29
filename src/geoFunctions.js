async function getGeoData(ip) {
  const res = await fetch("/.netlify/functions/geo", {
    method: "POST",
    headers: {
      "Content-Type": "applications/json",
    },
    body: JSON.stringify({ ip }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Geo API request failed");
  }

  return data;
}

export async function initialIp() {
  const res = await fetch("https://api.ipify.org?format=json");

  if (!res.ok) {
    throw new Error(data.error || "Unable to get user IP");
  }

  const data = await res.json();

  return getGeoData(data.ip);
}

export async function getUserRequestedIpData(ip) {
  return getGeoData(ip);
}
