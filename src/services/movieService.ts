import axios from "axios";
import type { Movie } from "../types/movie";

const axiosInstance = axios.create({
  baseURL: "https://api.themoviedb.org/3",
  headers: {
    accept: "application/json",
    Authorization: `Bearer ${import.meta.env.VITE_TMDB_TOKEN}`,
  },
});

interface MovieSearchParams {
  query: string;
  page?: number;
}

interface TMDBResponse {
  results: Movie[];
  total_pages: number;
  total_results: number;
}

interface MovieSearchResult {
  results: Movie[];
  total_pages: number;
}

export async function movieSearch({
  query,
  page = 1,
}: MovieSearchParams): Promise<MovieSearchResult> {
  const cleanQuery = query.trim();
  if (!cleanQuery) return { results: [], total_pages: 0 };

  try {
    const response = await axiosInstance.get<TMDBResponse>("/search/movie", {
      params: {
        query: cleanQuery,
        include_adult: false,
        language: "en-US",
        page,
      },
    });

    return {
      results: response.data.results,
      total_pages: response.data.total_pages,
    };
  } catch (error) {
    console.error("TMDB request failed:", error);
    throw new Error("Failed to fetch movies");
  }
}
