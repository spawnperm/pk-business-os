'use client';
import { useState } from 'react';

export default function JoinPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [result, setResult] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/lit_house/members', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Tenant': 'lit_house' },
      body: JSON.stringify({ name, email }),
    });
    if (res.ok) {
      const data = await res.json();
      setResult(`Добро пожаловать, ${data.attributes.name}! ID: ${data.id}`);
    } else {
      setResult('Ошибка при регистрации. Попробуйте позже.');
    }
  };

  return (
    <div className="container mx-auto px-4 py-16 max-w-md">
      <h1 className="text-3xl font-bold mb-8 text-amber-900">Вступить в клуб</h1>
      {result ? (
        <div className="p-6 bg-green-50 border border-green-200 rounded-lg text-green-800">{result}</div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Имя</label>
            <input value={name} onChange={e => setName(e.target.value)} required className="w-full p-3 border rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full p-3 border rounded-lg" />
          </div>
          <button type="submit" className="w-full py-3 bg-amber-800 text-white rounded-lg hover:bg-amber-900 transition">
            Вступить
          </button>
        </form>
      )}
    </div>
  );
}
