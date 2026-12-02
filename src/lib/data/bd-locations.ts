export type Division =
  | "Dhaka"
  | "Chattogram"
  | "Rajshahi"
  | "Khulna"
  | "Barishal"
  | "Sylhet"
  | "Rangpur"
  | "Mymensingh";

export interface District {
  /** English name. This is what the database stores. */
  key: string;
  bn: string;
  division: Division;
}

export const DIVISIONS: { key: Division; bn: string }[] = [
  { key: "Dhaka", bn: "ঢাকা" },
  { key: "Chattogram", bn: "চট্টগ্রাম" },
  { key: "Rajshahi", bn: "রাজশাহী" },
  { key: "Khulna", bn: "খুলনা" },
  { key: "Barishal", bn: "বরিশাল" },
  { key: "Sylhet", bn: "সিলেট" },
  { key: "Rangpur", bn: "রংপুর" },
  { key: "Mymensingh", bn: "ময়মনসিংহ" },
];

export const DISTRICTS: District[] = [
  // Dhaka (13)
  { key: "Dhaka", bn: "ঢাকা", division: "Dhaka" },
  { key: "Faridpur", bn: "ফরিদপুর", division: "Dhaka" },
  { key: "Gazipur", bn: "গাজীপুর", division: "Dhaka" },
  { key: "Gopalganj", bn: "গোপালগঞ্জ", division: "Dhaka" },
  { key: "Kishoreganj", bn: "কিশোরগঞ্জ", division: "Dhaka" },
  { key: "Madaripur", bn: "মাদারীপুর", division: "Dhaka" },
  { key: "Manikganj", bn: "মানিকগঞ্জ", division: "Dhaka" },
  { key: "Munshiganj", bn: "মুন্সিগঞ্জ", division: "Dhaka" },
  { key: "Narayanganj", bn: "নারায়ণগঞ্জ", division: "Dhaka" },
  { key: "Narsingdi", bn: "নরসিংদী", division: "Dhaka" },
  { key: "Rajbari", bn: "রাজবাড়ী", division: "Dhaka" },
  { key: "Shariatpur", bn: "শরীয়তপুর", division: "Dhaka" },
  { key: "Tangail", bn: "টাঙ্গাইল", division: "Dhaka" },
  // Chattogram (11)
  { key: "Bandarban", bn: "বান্দরবান", division: "Chattogram" },
  { key: "Brahmanbaria", bn: "ব্রাহ্মণবাড়িয়া", division: "Chattogram" },
  { key: "Chandpur", bn: "চাঁদপুর", division: "Chattogram" },
  { key: "Chattogram", bn: "চট্টগ্রাম", division: "Chattogram" },
  { key: "Cox's Bazar", bn: "কক্সবাজার", division: "Chattogram" },
  { key: "Cumilla", bn: "কুমিল্লা", division: "Chattogram" },
  { key: "Feni", bn: "ফেনী", division: "Chattogram" },
  { key: "Khagrachhari", bn: "খাগড়াছড়ি", division: "Chattogram" },
  { key: "Lakshmipur", bn: "লক্ষ্মীপুর", division: "Chattogram" },
  { key: "Noakhali", bn: "নোয়াখালী", division: "Chattogram" },
  { key: "Rangamati", bn: "রাঙ্গামাটি", division: "Chattogram" },
  // Rajshahi (8)
  { key: "Bogura", bn: "বগুড়া", division: "Rajshahi" },
  { key: "Chapai Nawabganj", bn: "চাঁপাইনবাবগঞ্জ", division: "Rajshahi" },
  { key: "Joypurhat", bn: "জয়পুরহাট", division: "Rajshahi" },
  { key: "Naogaon", bn: "নওগাঁ", division: "Rajshahi" },
  { key: "Natore", bn: "নাটোর", division: "Rajshahi" },
  { key: "Pabna", bn: "পাবনা", division: "Rajshahi" },
  { key: "Rajshahi", bn: "রাজশাহী", division: "Rajshahi" },
  { key: "Sirajganj", bn: "সিরাজগঞ্জ", division: "Rajshahi" },
  // Khulna (10)
  { key: "Bagerhat", bn: "বাগেরহাট", division: "Khulna" },
  { key: "Chuadanga", bn: "চুয়াডাঙ্গা", division: "Khulna" },
  { key: "Jashore", bn: "যশোর", division: "Khulna" },
  { key: "Jhenaidah", bn: "ঝিনাইদহ", division: "Khulna" },
  { key: "Khulna", bn: "খুলনা", division: "Khulna" },
  { key: "Kushtia", bn: "কুষ্টিয়া", division: "Khulna" },
  { key: "Magura", bn: "মাগুরা", division: "Khulna" },
  { key: "Meherpur", bn: "মেহেরপুর", division: "Khulna" },
  { key: "Narail", bn: "নড়াইল", division: "Khulna" },
  { key: "Satkhira", bn: "সাতক্ষীরা", division: "Khulna" },
  // Barishal (6)
  { key: "Barguna", bn: "বরগুনা", division: "Barishal" },
  { key: "Barishal", bn: "বরিশাল", division: "Barishal" },
  { key: "Bhola", bn: "ভোলা", division: "Barishal" },
  { key: "Jhalokati", bn: "ঝালকাঠি", division: "Barishal" },
  { key: "Patuakhali", bn: "পটুয়াখালী", division: "Barishal" },
  { key: "Pirojpur", bn: "পিরোজপুর", division: "Barishal" },
  // Sylhet (4)
  { key: "Habiganj", bn: "হবিগঞ্জ", division: "Sylhet" },
  { key: "Moulvibazar", bn: "মৌলভীবাজার", division: "Sylhet" },
  { key: "Sunamganj", bn: "সুনামগঞ্জ", division: "Sylhet" },
  { key: "Sylhet", bn: "সিলেট", division: "Sylhet" },
  // Rangpur (8)
  { key: "Dinajpur", bn: "দিনাজপুর", division: "Rangpur" },
  { key: "Gaibandha", bn: "গাইবান্ধা", division: "Rangpur" },
  { key: "Kurigram", bn: "কুড়িগ্রাম", division: "Rangpur" },
  { key: "Lalmonirhat", bn: "লালমনিরহাট", division: "Rangpur" },
  { key: "Nilphamari", bn: "নীলফামারী", division: "Rangpur" },
  { key: "Panchagarh", bn: "পঞ্চগড়", division: "Rangpur" },
  { key: "Rangpur", bn: "রংপুর", division: "Rangpur" },
  { key: "Thakurgaon", bn: "ঠাকুরগাঁও", division: "Rangpur" },
  // Mymensingh (4)
  { key: "Jamalpur", bn: "জামালপুর", division: "Mymensingh" },
  { key: "Mymensingh", bn: "ময়মনসিংহ", division: "Mymensingh" },
  { key: "Netrokona", bn: "নেত্রকোণা", division: "Mymensingh" },
  { key: "Sherpur", bn: "শেরপুর", division: "Mymensingh" },
];

export function districtsOf(division: Division): District[] {
  return DISTRICTS.filter((d) => d.division === division);
}

export function findDistrict(key: string): District | undefined {
  return DISTRICTS.find((d) => d.key === key);
}

/** Display name of a stored district key in the given language. */
export function districtName(key: string, locale: "bn" | "en"): string {
  const district = findDistrict(key);
  if (!district) return key;
  return locale === "bn" ? district.bn : district.key;
}
