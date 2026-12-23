// ฟอนต์ของเกียรติบัตร (สัญญาอนุญาต SIL OFL) — ใช้ร่วมกันทั้งหน้าแก้ไขและตัวสร้าง PDF
// [ชื่อไฟล์/font-family, ชื่อที่แสดง, มีตัวหนา]
export const FONT_GROUPS = [
  ["ทางการ", [["Sarabun", "สารบรรณ", 1], ["Niramit", "นิรมิต", 1], ["Krub", "ครับ", 1], ["K2D", "เคทูดี", 1], ["BaiJamjuree", "ใบจามจุรี", 1], ["Thasadith", "ทศทิศ", 1]]],
  ["มีเชิง คลาสสิก", [["Trirong", "ไตรรงค์", 1], ["Taviraj", "ทวิราช", 1], ["Maitree", "ไมตรี", 1], ["Pridi", "ปรีดี", 1], ["Fahkwang", "ฟ้ากว้าง", 1]]],
  ["ทันสมัย", [["Prompt", "พร้อม", 1], ["Kanit", "คณิต", 1], ["Mitr", "มิตร", 1], ["ChakraPetch", "จักรเพชร", 1], ["KoHo", "ก.ฮ.", 1]]],
  ["อ่อนช้อย", [["Charm", "ชาม", 1], ["Charmonman", "ชามมนต์", 1], ["Srisakdi", "ศรีศักดิ์", 1]]],
  ["ลายมือ น่ารัก", [["Mali", "มะลิ", 1], ["Itim", "ไอติม", 0], ["Sriracha", "ศรีราชา", 0], ["Kodchasan", "คชสาร", 1]]],
  ["หัวเรื่องเด่น", [["Chonburi", "ชลบุรี", 0], ["Pattaya", "พัทยา", 0]]],
];
export const FONTS = FONT_GROUPS.flatMap(([, list]) => list.map(([id]) => id));
const NO_BOLD = new Set(FONT_GROUPS.flatMap(([, list]) => list.filter((f) => !f[2]).map(([id]) => id)));
export const hasBold = (id) => !NO_BOLD.has(id);
