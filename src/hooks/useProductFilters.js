import { useMemo, useState } from 'react'

export function useProductFilters() {
  const [searchQuery, setSearchQuery] = useState('')
  const [sortOption, setSortOption] = useState('featured')

  const normalizedSearchQuery = useMemo(() => searchQuery.trim().toLowerCase(), [searchQuery])

  return {
    searchQuery,
    setSearchQuery,
    sortOption,
    setSortOption,
    normalizedSearchQuery,
  }
}
