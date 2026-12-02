import { Suspense } from "react";
import MovieDetailPage from "../../../src/screens/movie-detail-page";

export default function Page() {
  return <Suspense fallback={<main className="flex-1 p-10">영화 정보를 불러오는 중이에요...</main>}><MovieDetailPage /></Suspense>;
}
