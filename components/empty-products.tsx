export function EmptyProducts() {
  return (
    <div className="empty-products" role="status">
      <span className="empty-products-mark" aria-hidden="true">◇</span>
      <h3>Aucun produit pour le moment</h3>
      <p>Restez à l’écoute, notre sélection arrive bientôt.</p>
    </div>
  );
}
