import type { Metadata } from "next";
import BuildJournal from "@/components/BuildJournal";

const title = "Дом в Келози | Смета под ключ и фото стройки — ИКИОМА";
const description = "Смета строительства дома 8 × 12 м с террасой 3 × 8 м, скважиной и септиком. Дневник Келози с сентября по декабрь 2026 года. От обвязки свай до отделки фасада и комнат. Посмотрите объект в Келози и договоритесь о просмотре.";
const url = "https://ikioma.ru/objects/";
export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { type: "website", locale: "ru_RU", url, title, description, images: ["/journal/winter.webp"] },
};
export default function Page() { return <BuildJournal/>; }
