import { memo, useRef } from 'react'

function ProductCard({ product, isInCart, onToggleCart, isUpdating }) {
  const renderCount = useRef(0)
  renderCount.current += 1

  return (
    <article className="product-card">
      <div className="product-card__media">
        <img src={product.thumbnail} alt={product.title} loading="lazy" />
        <span className="product-card__badge">${product.price}</span>
      </div>
      <div className="product-card__body">
        <div className="product-card__meta">
          <p className="product-card__category">{product.category}</p>
          <p className="product-card__renders">renders {renderCount.current}</p>
        </div>
        <h3>{product.title}</h3>
        <p className="product-card__description">{product.description}</p>
        <div className="product-card__footer">
          <div>
            <strong>{product.rating.toFixed(1)}</strong>
            <span>{product.stock} in stock</span>
          </div>
          <button
            type="button"
            data-variant={isInCart ? 'remove' : 'add'}
            onClick={() => onToggleCart(product.id)}
            disabled={isUpdating}
          >
            {isUpdating ? 'Updating...' : isInCart ? 'Remove from Cart' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </article>
  )
}

export default memo(ProductCard)
