import PageContainer from '@/components/common/PageContainer';

export default function SearchLoading() {
  return (
    <main className="bg-white min-h-screen">
      <PageContainer className="py-6 lg:py-10">
        <div className="mb-6 lg:mb-8">
          <div className="h-7 w-64 max-w-full animate-pulse rounded-lg bg-gray-200 lg:h-9" />
          <div className="mt-3 h-4 w-40 animate-pulse rounded bg-gray-200" />
        </div>
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
          {Array.from({ length: 8 }).map((_, index) => (
            <li key={index}>
              <div className="aspect-[3/4] lg:aspect-[4/5] animate-pulse rounded-xl bg-gray-200" />
              <div className="mt-2 h-4 animate-pulse rounded bg-gray-200" />
            </li>
          ))}
        </ul>
      </PageContainer>
    </main>
  );
}
