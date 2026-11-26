import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'

import { Shell } from '../components/shell'
import { getSession } from '../server/auth'
import appCss from '../styles.css?url'

export const Route = createRootRoute({
  beforeLoad: async () => {
    const user = await getSession()
    return { user }
  },
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Judy, Her Majesty' },
      {
        name: 'description',
        content: 'Collaborative hackathon adjudication',
      },
    ],
    links: [{ rel: 'stylesheet', href: appCss }],
  }),
  shellComponent: RootDocument,
  errorComponent: ({ error }) => (
    <Shell
      user={{
        id: '',
        email: 'Not signed in',
        linkedInvitations: 0,
        dev: false,
      }}
    >
      <div className="mx-auto max-w-lg rounded-2xl border border-stone-200 bg-white p-6">
        <h1 className="text-2xl font-semibold">
          Judy could not open this page
        </h1>
        <p className="mt-2 text-stone-600">
          {error instanceof Error ? error.message : 'Something went wrong'}
        </p>
        <a href="/" className="mt-4 inline-block text-sm underline">
          Back home
        </a>
      </div>
    </Shell>
  ),
  notFoundComponent: () => (
    <div className="mx-auto max-w-lg px-4 py-16">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <a href="/" className="mt-4 inline-block text-sm underline">
        Back home
      </a>
    </div>
  ),
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        {import.meta.env.DEV ? (
          <TanStackDevtools
            config={{ position: 'bottom-right' }}
            plugins={[
              {
                name: 'Tanstack Router',
                render: <TanStackRouterDevtoolsPanel />,
              },
            ]}
          />
        ) : null}
        <Scripts />
      </body>
    </html>
  )
}
