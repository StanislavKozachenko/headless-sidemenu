export function PageStub({ title }: { title: string }) {
  return (
    <div>
      <h1 className="text-lg font-medium text-gray-900">{title}</h1>
      <p className="mt-1 text-sm text-gray-500">
        Routed via React Router — the sidebar never imports it.
      </p>
    </div>
  )
}
