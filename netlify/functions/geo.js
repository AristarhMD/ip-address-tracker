import { isIP } from "node:net";

function defineParam(input) {
  const raw = input.trim();

  if (isIP(raw)) return { param: "ipAddress", value: raw };

  try {
    const host = new URL(raw.includes("://") ? raw : `http://${raw}`).hostname;
    if (host.includes(".")) return { param: "domain", value: host };
  } catch {
    throw new Error("Invalid input. Not IP or domain.");
  }

  return null;
}

export default async (req) => {
  if (req.method !== "POST") {
    return Response.json(
      {
        error: "Method not allowed",
      },
      { status: 405 },
    );
  }

  try {
    const { ip } = await req.json();
    const defParam = typeof ip === "string" ? defineParam(ip) : null;

    if (!defParam) {
      return Response.json(
        {
          error: "Invalid IP or domain",
        },
        { status: 400 },
      );
    }

    const geoKey = process.env.GEO_API_KEY;
    if (!geoKey) {
      throw new Error("GEO_API_KEY is not configured");
    }

    const url = new URL("https://geo.ipify.org/api/v2/country,city");
    url.searchParams.set("apiKey", `at_${geoKey}`);
    url.searchParams.set(defParam.param, defParam.value);

    const response = await fetch(url);
    const data = await response.json();

    return Response.json(data, { status: response.status });
  } catch (error) {
    console.error("Geo function error:", error);
    return Response.json(
      {
        error: "Something went wrong",
      },
      {
        status: 500,
      },
    );
  }
};
