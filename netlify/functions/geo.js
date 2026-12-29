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

    if (typeof ip !== "string" || !ip.trim() || ip.length > 253) {
      return Response.json(
        {
          error: "Invalid IP or domain",
        },
        { error: 400 },
      );
    }

    const geoKey = process.env.GEO_API_KEY;
    if (!geoKey) {
      throw new Error("GEO_API_KEY is not configured");
    }

    const url = new URL("https://geo.ipify.org/api/v2/country,city");
    url.searchParams.set("apiKey", `at_${geoKey}`);
    url.searchParams.set("ipAddress", ip.trim());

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
