const API = process.env.NEXT_PUBLIC_CORE_API_URL || 'http://localhost:4000'

async function getMembers() {
  try {
    const res = await fetch(`${API}/api/v1/lit_house/objects?type=member`, {
      headers: { 'X-Tenant': 'lit_house' },
      cache: 'no-store',
    });
    if (!res.ok) return [];
    return res.json();
  } catch (err) {
    console.error('Failed to fetch members:', err);
    return [];
  }
}

export default async function MembersPage() {
  const members = await getMembers();

  return (
    <div className="container mx-auto px-4 py-16 max-w-4xl">
      <h1 className="text-3xl font-bold mb-8 text-amber-900">Читатели</h1>
      {members.length === 0 ? (
        <div className="p-8 bg-white border rounded-lg text-center text-stone-500">
          Пока нет участников
        </div>
      ) : (
        <div className="bg-white border rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-stone-100">
              <tr>
                <th className="text-left p-4">Имя</th>
                <th className="text-left p-4">Email</th>
                <th className="text-left p-4">Уровень</th>
                <th className="text-left p-4">Статус</th>
              </tr>
            </thead>
            <tbody>
              {members.map((m: any) => (
                <tr key={m.id} className="border-t">
                  <td className="p-4">{m.attributes.name}</td>
                  <td className="p-4">{m.attributes.email}</td>
                  <td className="p-4">{m.attributes.tier}</td>
                  <td className="p-4">{m.attributes.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
