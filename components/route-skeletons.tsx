export function ProductPageSkeleton() {
  return (
    <main className="view active" aria-label="Chargement du produit">
      <section className="section product-section">
        <div className="container">
          <div className="h-4 w-36 animate-pulse bg-stone-200" />
          <div className="mt-7 grid gap-8 lg:grid-cols-2">
            <div className="aspect-square animate-pulse bg-stone-200" />
            <div className="space-y-5 py-2">
              <div className="h-4 w-24 animate-pulse bg-stone-200" />
              <div className="h-10 w-3/4 animate-pulse bg-stone-200" />
              <div className="h-7 w-32 animate-pulse bg-stone-200" />
              <div className="h-20 w-full animate-pulse bg-stone-200" />
              <div className="h-10 w-40 animate-pulse bg-stone-200" />
              <div className="h-12 w-full animate-pulse bg-stone-200" />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export function RelatedProductsSkeleton() {
  return (
    <section className="section related-section" aria-label="Chargement des produits similaires">
      <div className="container">
        <div className="mb-8 h-8 w-56 animate-pulse bg-stone-200" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div className="space-y-3" key={index}>
              <div className="aspect-square animate-pulse bg-stone-200" />
              <div className="h-4 w-3/4 animate-pulse bg-stone-200" />
              <div className="h-4 w-1/2 animate-pulse bg-stone-200" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ShopPageSkeleton() {
  return (
    <main className="view active" aria-label="Chargement de la boutique">
      <div className="h-48 animate-pulse bg-emerald-950" />
      <section className="section shop-section">
        <div className="container">
          <div className="mb-8 h-10 w-full animate-pulse bg-stone-200" />
          <div className="grid grid-cols-2 gap-px lg:grid-cols-4">
            {Array.from({ length: 8 }, (_, index) => (
              <div className="space-y-3 bg-white p-3" key={index}>
                <div className="aspect-square animate-pulse bg-stone-200" />
                <div className="h-4 w-3/4 animate-pulse bg-stone-200" />
                <div className="h-4 w-1/2 animate-pulse bg-stone-200" />
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

export function AdminPageSkeleton() {
  return (
    <main className="mx-auto min-h-dvh max-w-[90rem] px-4 py-10 sm:px-8 lg:px-12 lg:py-16" aria-label="Chargement de l’administration">
      <div className="mb-8 h-10 w-56 animate-pulse bg-stone-200" />
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => <div className="h-28 animate-pulse bg-stone-200" key={index} />)}
      </div>
      <div className="h-80 animate-pulse bg-stone-200" />
    </main>
  );
}
