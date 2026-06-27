const FAQ = [
  { q: "Как найти книгу?", a: "Перейдите в раздел «Книжная полка» и воспользуйтесь поиском по автору или названию. Можно также спросить у AI-помощника в чате." },
  { q: "Как зарегистрироваться?", a: "Нажмите кнопку «Войти» в верхнем меню, затем выберите «Регистрация» и заполните форму." },
  { q: "Как оставить рецензию?", a: "Перейдите в раздел «Рецензии» и нажмите кнопку «Написать рецензию». После модерации она появится на сайте." },
  { q: "Как получить доступ к AI-помощнику?", a: "AI-помощник доступен всем зарегистрированным пользователям. В настройках можно указать API-ключ Gemini для расширенных возможностей." },
  { q: "Как следить за новостями музея?", a: "Подпишитесь на нашу email-рассылку в разделе «Новости» или следите за обновлениями в социальных сетях." },
  { q: "Как приобрести сувениры?", a: "Товары из магазина можно забрать в музее по адресу ул. Сибирская, 24. Доставка пока недоступна." },
]

export default function HelpPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <h1 className="text-3xl font-bold text-foreground mb-2">Помощь</h1>
      <p className="text-muted-foreground mb-8">Часто задаваемые вопросы</p>

      <div className="space-y-3">
        {FAQ.map((item, i) => (
          <details key={i} className="bg-card border border-border rounded-xl group">
            <summary className="px-5 py-4 cursor-pointer font-medium text-foreground hover:text-amber-accent transition list-none flex items-center justify-between">
              {item.q}
              <span className="text-muted-foreground group-open:rotate-180 transition-transform">▾</span>
            </summary>
            <div className="px-5 pb-4 text-sm text-muted-foreground leading-relaxed border-t border-border pt-3">
              {item.a}
            </div>
          </details>
        ))}
      </div>

      <div className="mt-8 bg-card border border-border rounded-xl p-5 text-center">
        <h3 className="font-semibold text-foreground mb-2">Не нашли ответа?</h3>
        <p className="text-sm text-muted-foreground mb-4">Напишите нам, и мы поможем</p>
        <a href="mailto:support@litdom.ru" className="px-6 py-2 bg-amber-accent text-primary-foreground rounded-lg text-sm font-medium hover:bg-amber-accent-hover transition inline-block">
          support@litdom.ru
        </a>
      </div>
    </div>
  )
}
