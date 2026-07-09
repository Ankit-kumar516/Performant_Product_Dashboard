const BASE_URL = 'https://dummyjson.com'

async function request(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  })

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`)
  }

  return response.json()
}

export function fetchProducts() {
  return request('/products?limit=1000')
}

export function fetchProduct(id) {
  return request(`/products/${id}`)
}

export function fetchCarts() {
  return request('/carts')
}

export function addToCart(productId) {
  return request('/carts/add', {
    method: 'POST',
    body: JSON.stringify({
      userId: 1,
      products: [{ id: productId, quantity: 1 }],
    }),
  })
}

export function updateCart(cartId, products) {
  return request(`/carts/${cartId}`, {
    method: 'PUT',
    body: JSON.stringify({
      userId: 1,
      products,
    }),
  })
}
