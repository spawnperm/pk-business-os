const API = process.env.NEXT_PUBLIC_CORE_API_URL || 'http://localhost:4000'

async function getProposals() {
  try {
    const res = await fetch(`${API}/api/v1/lit_house/inbox/pending`, {
      headers: { 'X-Tenant': 'lit_house' },
      cache: 'no-store',
    });
    if (!res.ok) return [];
    return res.json();
  } catch (err) {
    console.error('Failed to fetch proposals:', err);
    return [];
  }
}

export default async function InboxPage() {
  const proposals = await getProposals();

  return (
    <div className="container mx-auto px-4 py-16 max-w-3xl">
      <h1 className="text-3xl font-bold mb-8 text-amber-900">Инбокс агента</h1>
      {proposals.length === 0 ? (
        <div className="p-8 bg-white border rounded-lg text-center text-stone-500">
          Нет ожидающих предложений
        </div>
      ) : (
        <div className="space-y-4">
          {proposals.map((p: any) => (
            <div key={p.id} className="p-6 bg-white border rounded-lg">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-semibold text-lg">{p.action}</p>
                  <p className="text-stone-600 mt-1">{p.reasoning}</p>
                  <p className="text-sm text-stone-400 mt-2">Объект: {p.objectId}</p>
                </div>
                <div className="flex gap-2">
                  <form action={`/api/inbox/${p.id}/review`} method="POST">
                    <input type="hidden" name="status" value="approved" />
                    <button className="px-4 py-2 bg-green-600 text-white rounded text-sm hover:bg-green-700">
                      Одобрить
                    </button>
                  </form>
                  <form action={`/api/inbox/${p.id}/review`} method="POST">
                    <input type="hidden" name="status" value="rejected" />
                    <button className="px-4 py-2 bg-red-600 text-white rounded text-sm hover:bg-red-700">
                      Отклонить
                    </button>
                  </form>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
