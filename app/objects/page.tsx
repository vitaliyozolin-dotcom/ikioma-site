import type { Metadata } from "next";
import BuildJournal from "@/components/BuildJournal";

const title = "Строящиеся дома ИКИОМА | Фотографии с объектов";
const description = "Фотоотчёты о строительстве СИП-домов. Обвязка, сборка стен, терраса и отделка. Посмотрите объект в Келози и договоритесь о просмотре.";
const url = "https://ikioma.ru/objects/";
export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { type: "website", locale: "ru_RU", url, title, description, images: ["/vela/kelosi-side.webp"] },
};
export default function Page() { return <BuildJournal/>; }
