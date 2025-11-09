import PageLoader from "@/components/PageLoader"
import { ComponentType, LazyExoticComponent, Suspense } from "react"

export const LazyImport: React.FC<{ lazy: LazyExoticComponent<ComponentType> }> = ({ lazy: Component }) => {
  return (
    <Suspense fallback={<PageLoader />}>
      <Component />
    </Suspense>
  )
}
