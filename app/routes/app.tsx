import type { Route } from "./+types/home";
import { Main } from "../main/main";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Fit30" },
    { name: "description", content: "Welcome to Fit30!" },
  ];
}

export default function App() {
  return <Main />
}
