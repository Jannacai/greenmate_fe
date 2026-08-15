import PageContainer from '@/components/common/PageContainer';

export default function MyOrderDetailLoading() {
  return (
    <main className="min-h-[60vh] bg-brand-gray py-8 lg:py-12">
      <PageContainer className="animate-pulse space-y-4">
        <div className="h-6 w-40 rounded bg-gray-200" />
        <div className="h-40 rounded-xl bg-gray-200" />
        <div className="h-32 rounded-xl bg-gray-200" />
      </PageContainer>
    </main>
  );
}
