export const thDate = (d) =>
  d ? new Date(d.length === 10 ? d + "T00:00:00" : d).toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "numeric" }) : "";
export const thYear = (d) => (d ? new Date(d + "T00:00:00").getFullYear() + 543 : "");
export const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
export const cmdName = (c) => `${c.rank}${c.first_name} ${c.last_name}`;
export const sortPhotos = (ps = []) => [...ps].sort((a, b) => a.sort - b.sort);
