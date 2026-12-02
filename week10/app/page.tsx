import { Suspense } from "react";
import MovieListPage from "../src/screens/movie-list-page";

export default function Page() {
  return <Suspense fallback={<main className="flex-1 p-10">영화를 불러오는 중이에요...</main>}><MovieListPage /></Suspense>;
}
