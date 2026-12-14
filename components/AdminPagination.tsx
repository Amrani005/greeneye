import Link from "next/link";

export default function AdminPagination({
  basePath,
  page,
  hasMore,
}: {
  basePath: string;
  page: number;
  hasMore: boolean;
}) {
  if (page === 1 && !hasMore) return null;

  return (
    <nav className="mt-5 flex items-center justify-between text-sm" aria-label="Pagination">
      {page > 1
        ? <Link className="border border-stone-300 px-4 py-2" href={`${basePath}?page=${page - 1}`}>Précédent</Link>
        : <span />}
      <span className="text-stone-500">Page {page}</span>
      {hasMore
        ? <Link className="border border-stone-300 px-4 py-2" href={`${basePath}?page=${page + 1}`}>Suivant</Link>
        : <span />}
    </nav>
  );
}
