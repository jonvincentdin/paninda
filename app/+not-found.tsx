import { ActionLink, Page } from '@/components/ui';
export const generateMetadata = () => ({ title: 'Page not found · Paninda' });
export default function NotFound() {
  return (
    <Page
      title="This page isn’t here"
      description="The link may be incomplete, or this page may have moved. Return to Home to find your way."
    >
      <ActionLink href="/">Back to Home</ActionLink>
    </Page>
  );
}
