import { useLayoutEffect, useRef, useState } from 'react'

const root = { tab: 'home', view: null, productId: null, sheet: null, depth: 0, epoch: 0 }

// Only navigation identifiers enter browser history. Cart and AI state stay in memory.
export function useNavigation(tab, view, productId, setTab, setView, setProductId) {
  const current = useRef(root)
  const positions = useRef(new Map())
  const [sheet, setSheet] = useState(null)
  const [depth, setDepth] = useState(0)

  useLayoutEffect(() => {
    const previous = history.scrollRestoration
    history.scrollRestoration = 'manual'
    current.current = root
    history.replaceState(root, '', location.pathname)
    const saveScroll = () => positions.current.set(current.current.depth, window.scrollY)
    window.addEventListener('scroll', saveScroll, { passive: true })
    function restore({ state }) {
      if (state?.setup && !state.depth) return
      const old = current.current
      positions.current.set(old.depth, window.scrollY)
      let next = state
      if (!next || next.epoch !== old.epoch) {
        next = { ...root, epoch: old.epoch }
        history.replaceState(next, '', location.pathname)
      }
      current.current = next
      setSheet(next.sheet)
      setTab(next.tab)
      setView(next.view)
      setProductId(next.productId)
      setDepth(next.depth)
      requestAnimationFrame(() => window.scrollTo(0, positions.current.get(next.depth) || 0))
    }
    window.addEventListener('popstate', restore)
    return () => {
      history.scrollRestoration = previous
      window.removeEventListener('popstate', restore)
      window.removeEventListener('scroll', saveScroll)
    }
  }, [setTab, setView, setProductId])

  useLayoutEffect(() => {
    const old = current.current
    if (old.tab === tab && old.view === view && old.productId === productId && old.sheet === sheet) return
    if (!positions.current.has(old.depth)) positions.current.set(old.depth, window.scrollY)
    const submitted = view === 'confirmed' && old.view === 'review'
    const next = { tab, view, productId, sheet, depth: submitted ? 1 : old.depth + 1, epoch: old.epoch + Number(submitted) }
    if (submitted) {
      positions.current.clear()
      history.replaceState({ ...root, epoch: next.epoch }, '', location.pathname)
    }
    history.pushState(next, '', productId ? '?item=' + encodeURIComponent(productId) : location.pathname)
    const offset = sheet ? window.scrollY : 0
    positions.current.set(next.depth, offset)
    current.current = next
    setDepth(next.depth)
    window.scrollTo(0, offset)
  }, [tab, view, productId, sheet])

  return { back: depth ? () => history.back() : undefined, sheet, setSheet }
}
