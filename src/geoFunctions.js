async function getGeoData(ip) {
  const res = await fetch("/.netlify/functions/geo", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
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

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Unable to get user IP");
  }

  return getGeoData(data.ip);
}

export async function getUserRequestedIpData(ip) {
  return getGeoData(ip);
}
