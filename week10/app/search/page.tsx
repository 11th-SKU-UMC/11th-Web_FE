import { Suspense } from "react";
import MovieSearchPage from "../../src/screens/movie-search-page";

export default function Page() {
  return <Suspense fallback={<main className="flex-1 p-10">검색 화면을 준비하고 있어요...</main>}><MovieSearchPage /></Suspense>;
}
