import { Skeleton } from "@/components/ui/skeleton"

export function TableSkeleton() {
  return (
    <div className="container mx-auto py-10">
      <div className="flex items-center py-4">
        <Skeleton className="h-10 w-[320px] bg-gray-200 animate-pulse" />
      </div>

      <div className="rounded-md border">
        <div className="border-b">
          <div className="flex h-12">
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="flex-1 p-4">
                <Skeleton className="h-4 w-[80%] bg-gray-200 animate-pulse" />
              </div>
            ))}
          </div>
        </div>

        {Array.from({ length: 5 }).map((_, rowIndex) => (
          <div key={rowIndex} className="border-b">
            <div className="flex h-16">
              {Array.from({ length: 7 }).map((_, colIndex) => (
                <div key={colIndex} className="flex-1 p-4">
                  <Skeleton className="h-4 w-[90%] bg-gray-200 animate-pulse" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-end space-x-2 py-4">
        <Skeleton className="h-8 w-[80px] bg-gray-200 animate-pulse" />
        <Skeleton className="h-8 w-[80px] bg-gray-200 animate-pulse" />
      </div>
    </div>
  )
} 