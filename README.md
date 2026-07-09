# Goal: Build a performant product dashboard with an optimistically updating shopping cart and memoized filtering

Use React Query (useQuery) to fetch and display the list of products in a grid.
Show a loading spinner while the initial data is being fetched.
Implement a search input (by name) and a sort dropdown (Price: Low to High, Price: High to Low).
 Use useMemo to filter and sort the product list. Ensure this expensive calculation only runs when the search query, sort option, or the raw product data changes.
Create a ProductCard component to display individual products.
 Wrap ProductCard in React.memo. Prove that typing in the search bar does  re-render ProductCard components that haven't changed.
If passing an "Add to Cart" function as a prop to ProductCard, use useCallback to maintain referential equality.
Implement a "Cart Count" in the header.
When a user clicks "Add to Cart" on a ProductCard, use useMutation.
 Use onMutate to  increment the cart count in the UI before the server responds.
 Handle the onError callback to roll back the cart count to its previous state if the addToCart API call fails.
 Extract the local state logic for the search input and sort dropdown into a clean custom hook called useProductFilters.
 Create a CheckoutModal component. Load it dynamically using React.lazy() and <Suspense> so it is only downloaded when the user clicks a "Proceed to Checkout" button.
