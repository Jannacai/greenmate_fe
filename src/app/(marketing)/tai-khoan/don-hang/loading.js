import PageContainer from '@/components/common/PageContainer';

export default function MyOrdersLoading() {
  return (
    <main className="min-h-[60vh] bg-brand-gray py-8 lg:py-12">
      <PageContainer className="animate-pulse space-y-4">
        <div className="h-8 w-48 rounded-lg bg-gray-200" />
        <div className="h-4 w-64 rounded bg-gray-200" />
        <div className="h-28 rounded-xl bg-gray-200" />
        <div className="h-28 rounded-xl bg-gray-200" />
      </PageContainer>
    </main>
  );
}
