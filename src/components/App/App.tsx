import { useState, useEffect, useMemo } from "react";
import { toast } from "react-hot-toast";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import ReactPaginate from "react-paginate";
import styles from "./App.module.css";

import { movieSearch } from "../../services/movieService";
import SearchBar from "../SearchBar/SearchBar";
import MovieGrid from "../MovieGrid/MovieGrid";
import Loader from "../Loader/Loader";
import ErrorMessage from "../ErrorMessage/ErrorMessage";
import MovieModal from "../MovieModal/MovieModal";
import type { Movie } from "../../types/movie";

interface MovieSearchResult {
  results: Movie[];
  total_pages: number;
}

const App = () => {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  const { data, isLoading, isError, isSuccess } = useQuery<
    MovieSearchResult,
    Error
  >({
    queryKey: ["movies", query, page],
    queryFn: () => movieSearch({ query, page }),
    enabled: !!query,
    placeholderData: keepPreviousData,
  });

  const movies = useMemo(() => data?.results ?? [], [data]);
  const totalPages = data?.total_pages ?? 0;
  const moviesLength = movies.length;

  useEffect(() => {
    if (isSuccess && moviesLength === 0) {
      toast("No movies found for your query");
    }
  }, [isSuccess, moviesLength]);

  const handleSubmit = (submitValue: string) => {
    if (!submitValue.trim()) return;
    setQuery(submitValue);
    setPage(1);
  };

  const handlePageChange = ({ selected }: { selected: number }) => {
    setPage(selected + 1);
  };

  const handleSelect = (movie: Movie) => setSelectedMovie(movie);
  const handleClose = () => setSelectedMovie(null);

  return (
    <div className={styles.app}>
      <div className={styles.container}>
        <SearchBar onSubmit={handleSubmit} />

        {totalPages > 1 && (
          <ReactPaginate
            pageCount={totalPages}
            pageRangeDisplayed={5}
            marginPagesDisplayed={1}
            onPageChange={handlePageChange}
            forcePage={page - 1}
            containerClassName={styles.pagination}
            activeClassName={styles.active}
            nextLabel="→"
            previousLabel="←"
          />
        )}

        {isLoading && <Loader />}
        {isError && <ErrorMessage />}

        {!isLoading && !isError && (
          <MovieGrid onSelect={handleSelect} movies={movies} />
        )}

        {selectedMovie && (
          <MovieModal movie={selectedMovie} onClose={handleClose} />
        )}
      </div>
    </div>
  );
};

export default App;
