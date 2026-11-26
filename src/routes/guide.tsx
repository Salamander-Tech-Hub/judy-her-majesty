import { createFileRoute } from '@tanstack/react-router'

import { GuideContent } from '../components/guide-content'
import { PageTitle, Shell } from '../components/shell'

export const Route = createFileRoute('/guide')({
  component: GuidePage,
})

function GuidePage() {
  const { user } = Route.useRouteContext()
  return (
    <Shell user={user}>
      <PageTitle
        title="Platform guide"
        description="How to create a campaign, invite judges, score teams, and read the results."
      />
      <GuideContent />
    </Shell>
  )
}
