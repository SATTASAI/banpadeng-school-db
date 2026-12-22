export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export async function api(path, method = "GET", body) {
  const raw = body instanceof Blob;
  let res;
  try { res = await fetch(path, { method, headers: body && !raw ? { "Content-Type": "application/json" } : {}, body: raw ? body : body && JSON.stringify(body) }); }
  catch { throw new Error("เชื่อมต่อไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่"); }
  if (res.headers.get("content-type")?.includes("json")) {
    const d = await res.json();
    if (!res.ok) throw Object.assign(new Error(d.error || "เกิดข้อผิดพลาด"), { status: res.status });
    return d;
  }
  if (!res.ok) throw new Error("เกิดข้อผิดพลาด กรุณาลองใหม่");
  return res.blob();
}
export const SCALE = [[5, "มากที่สุด"], [4, "มาก"], [3, "ปานกลาง"], [2, "น้อย"], [1, "น้อยที่สุด"]];
