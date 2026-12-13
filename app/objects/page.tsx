import type { Metadata } from "next";
import BuildJournal from "@/components/BuildJournal";

const title = "Строящиеся дома ИКИОМА | Фотографии с объектов";
const description = "Фотоотчёты о строительстве СИП-домов. Дневник Келози с сентября по декабрь 2026 года. Стены, терраса, остекление и водоснабжение. Посмотрите объект в Келози и договоритесь о просмотре.";
const url = "https://ikioma.ru/objects/";
export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { type: "website", locale: "ru_RU", url, title, description, images: ["/journal/november.webp"] },
};
export default function Page() { return <BuildJournal/>; }
