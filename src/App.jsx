import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { fetchCarts, fetchProduct, fetchProducts, updateCart } from './api'
import ProductCard from './components/ProductCard'
import { useProductFilters } from './hooks/useProductFilters'
import './App.css'

const CheckoutModal = lazy(() => import('./components/CheckoutModal'))

function App() {
  const { normalizedSearchQuery, searchQuery, setSearchQuery, sortOption, setSortOption } =
    useProductFilters()
  const [cartCount, setCartCount] = useState(0)
  const [showCheckout, setShowCheckout] = useState(false)
  const [activeProductId, setActiveProductId] = useState(null)
  const [cartSnapshot, setCartSnapshot] = useState({ id: 1, products: [] })
  const cartCountRef = useRef(cartCount)
  const cartSnapshotRef = useRef(cartSnapshot)
  const cartCountSeededRef = useRef(false)

  const productsQuery = useQuery({
    queryKey: ['products'],
    queryFn: fetchProducts,
  })

  const featuredProductQuery = useQuery({
    queryKey: ['product', 1],
    queryFn: () => fetchProduct(1),
  })

  const cartsQuery = useQuery({
    queryKey: ['carts'],
    queryFn: fetchCarts,
  })

  useEffect(() => {
    cartCountRef.current = cartCount
  }, [cartCount])

  useEffect(() => {
    cartSnapshotRef.current = cartSnapshot
  }, [cartSnapshot])

  useEffect(() => {
    if (cartCountSeededRef.current) {
      return
    }

    const initialCart = cartsQuery.data?.carts?.[0]
    const initialCartCount = initialCart?.totalQuantity

    if (typeof initialCartCount === 'number') {
      cartCountSeededRef.current = true
      setCartSnapshot({
        id: initialCart.id,
        products: initialCart.products.map((product) => ({
          id: product.id,
          quantity: product.quantity,
        })),
      })
      setCartCount(initialCartCount)
    }
  }, [cartsQuery.data])

  const cartProductIds = useMemo(
    () => new Set(cartSnapshot.products.map((product) => product.id)),
    [cartSnapshot.products],
  )

  const buildNextCartProducts = useCallback(
    (productId, action) => {
      const currentProducts = cartSnapshotRef.current.products
      const existingProduct = currentProducts.find((product) => product.id === productId)

      if (action === 'add') {
        if (existingProduct) {
          return currentProducts.map((product) =>
            product.id === productId
              ? { ...product, quantity: product.quantity + 1 }
              : product,
          )
        }

        const productDetails = productsQuery.data?.products?.find((product) => product.id === productId)

        if (!productDetails) {
          return currentProducts
        }

        return [
          ...currentProducts,
          {
            id: productDetails.id,
            quantity: 1,
          },
        ]
      }

      if (!existingProduct) {
        return currentProducts
      }

      if (existingProduct.quantity <= 1) {
        return currentProducts.filter((product) => product.id !== productId)
      }

      return currentProducts.map((product) =>
        product.id === productId
          ? { ...product, quantity: product.quantity - 1 }
          : product,
      )
    },
    [productsQuery.data?.products],
  )

  const cartMutation = useMutation({
    mutationFn: ({ cartId, products }) => updateCart(cartId, products),
    onMutate: async ({ productId, action }) => {
      setActiveProductId(productId)

      const previousCartCount = cartCountRef.current
      const previousCartSnapshot = cartSnapshotRef.current
      const nextProducts = buildNextCartProducts(productId, action)
      const nextCartCount = nextProducts.reduce((total, product) => total + product.quantity, 0)

      cartCountRef.current = nextCartCount
      setCartCount(nextCartCount)
      setCartSnapshot((current) => ({
        ...current,
        products: nextProducts,
      }))
      cartSnapshotRef.current = {
        ...previousCartSnapshot,
        products: nextProducts,
      }

      return { previousCartCount, previousCartSnapshot, productId }
    },
    onError: (_error, productId, context) => {
      if (context) {
        cartCountRef.current = context.previousCartCount
        setCartCount(context.previousCartCount)
        cartSnapshotRef.current = context.previousCartSnapshot
        setCartSnapshot(context.previousCartSnapshot)
      }

      setActiveProductId((current) => (current === productId ? null : current))
    },
    onSuccess: (data, productId) => {
      if (data?.id) {
        setCartSnapshot({
          id: data.id,
          products: data.products.map((product) => ({
            id: product.id,
            quantity: product.quantity,
          })),
        })
        cartSnapshotRef.current = {
          id: data.id,
          products: data.products.map((product) => ({
            id: product.id,
            quantity: product.quantity,
          })),
        }
        setCartCount(data.totalQuantity)
        cartCountRef.current = data.totalQuantity
      }

      setActiveProductId((current) => (current === productId ? null : current))
    },
    onSettled: () => {
      cartsQuery.refetch()
    },
  })

  const handleToggleCart = useCallback(
    (productId) => {
      const action = cartProductIds.has(productId) ? 'remove' : 'add'
      cartMutation.mutate({
        cartId: cartSnapshotRef.current.id,
        productId,
        action,
        products: buildNextCartProducts(productId, action),
      })
    },
    [buildNextCartProducts, cartMutation, cartProductIds],
  )

  const filteredProducts = useMemo(() => {
    const sourceProducts = productsQuery.data?.products ?? []
    const filteredBySearch = normalizedSearchQuery
      ? sourceProducts.filter((product) =>
          product.title.toLowerCase().includes(normalizedSearchQuery),
        )
      : sourceProducts

    const productsToSort = [...filteredBySearch]

    if (sortOption === 'price-asc') {
      productsToSort.sort((left, right) => left.price - right.price)
    }

    if (sortOption === 'price-desc') {
      productsToSort.sort((left, right) => right.price - left.price)
    }

    return productsToSort
  }, [normalizedSearchQuery, productsQuery.data, sortOption])

  const featuredProduct = featuredProductQuery.data
  const isInitialLoading = productsQuery.isLoading

  if (isInitialLoading) {
    return (
      <main className="loading-screen" aria-busy="true" aria-live="polite">
        <div className="spinner" />
        <p>Loading products...</p>
      </main>
    )
  }

  if (productsQuery.isError) {
    return (
      <main className="loading-screen loading-screen--error">
        <p>Unable to load products right now.</p>
      </main>
    )
  }

  return (
    <main className="dashboard">
      <header className="topbar">
        <div>
          <p className="eyebrow">React product dashboard</p>
          <h1>Discover, sort, and cart products with React Query.</h1>
        </div>
        <div className="topbar__actions">
          <div className="cart-pill" aria-label={`Cart count ${cartCount}`}>
            Cart Count <strong>{cartCount}</strong>
          </div>
          <button type="button" className="primary-button" onClick={() => setShowCheckout(true)}>
            Proceed to Checkout
          </button>
        </div>
      </header>

      <section className="spotlight-grid">
        <article className="spotlight-card">
          <p className="eyebrow">Featured product</p>
          {featuredProduct ? (
            <>
              <h2>{featuredProduct.title}</h2>
              <p>{featuredProduct.description}</p>
              <div className="spotlight-card__footer">
                <span>${featuredProduct.price}</span>
                <span>{featuredProduct.rating.toFixed(1)} rating</span>
              </div>
            </>
          ) : (
            <p>Loading featured product...</p>
          )}
        </article>

        <article className="filters-card">
          <label>
            Search by name
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search products"
            />
          </label>
          <label>
            Sort by price
            <select value={sortOption} onChange={(event) => setSortOption(event.target.value)}>
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </label>
          <p className="filters-card__count">Showing {filteredProducts.length} products</p>
        </article>
      </section>

      <section className="grid-wrap" aria-label="Products">
        {filteredProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onToggleCart={handleToggleCart}
            isInCart={cartProductIds.has(product.id)}
            isUpdating={activeProductId === product.id && cartMutation.isPending}
          />
        ))}
      </section>

      {showCheckout ? (
        <Suspense fallback={<div className="loading-overlay">Loading checkout...</div>}>
          <CheckoutModal cartCount={cartCount} onClose={() => setShowCheckout(false)} />
        </Suspense>
      ) : null}
    </main>
  )
}

export default App
