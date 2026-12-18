const defaultUrl = import.meta.env?.DEV
  ? "http://127.0.0.1:5000"
  : "https://resqnet-mktu.onrender.com";

const baseUrl = (import.meta.env?.VITE_API_URL || defaultUrl).replace(
  /\/+$/,
  "",
);

// Netlify preview origins are deliberately isolated from the public Flask feed.
export const preview =
  !import.meta.env?.VITE_API_URL &&
  /^(deploy-preview-\d+|[a-f0-9]{24})--resqnetapp\.netlify\.app$/.test(
    globalThis.location?.hostname || "",
  );

const reports = [];
const responders = [];

export async function apiFetch(path, options) {
  if (preview) {
    if (path === "/requests") return Response.json(reports);
    if (path === "/responders") return Response.json(responders);
    if (path !== "/request-help") return Response.json([]);
    const data = JSON.parse(options.body);
    const words = [
      "trapped",
      "injured",
      "child",
      "elderly",
      "critical",
      "medical",
      "accident",
      "severe",
    ];
    const count = words.filter((word) =>
      data.description.toLowerCase().includes(word),
    ).length;
    const id = reports.length + 1;
    const report = {
      ...data,
      id,
      timestamp: new Date().toLocaleString(),
      eta_minutes: count >= 3 ? 3 : 5,
      priority: count >= 3 ? "CRITICAL" : count ? "HIGH" : "MEDIUM",
    };
    reports.unshift(report);
    responders.unshift({
      id,
      request_id: id,
      service_name: "Preview unit " + id,
      status: "dispatched",
      current_lat: data.lat + 0.009,
      current_lng: data.lng - 0.012,
      destination_lat: data.lat,
      destination_lng: data.lng,
    });
    return Response.json(report, { status: 201 });
  }
  return fetch(baseUrl + path, options);
}
