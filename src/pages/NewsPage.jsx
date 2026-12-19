import { useState } from 'react';

const posts = [
  ['2026-10-10', 'Обновления', 'Открыт бета-тест выживания', 'Первые сто игроков получат значок основателя. Он останется в профиле и после окончания теста.', 'experience-bottle'],
  ['2026-10-07', 'События', 'Конкурс построек «Осень»', 'Участникам дали неделю на осеннюю постройку. Три лучшие работы попадут в трейлер сервера, а их авторы получат предметы из лавки.', 'firework-rocket'],
  ['2026-10-02', 'Правила', 'Строительство у спавна', 'В радиусе 200 блоков от точки появления для строительства нужно разрешение модератора. Дальше можно строить как обычно.', 'writable-book'],
  ['2026-09-28', 'Анонсы', 'Режим «Анархия»', 'После запуска выживания откроем отдельный мир без приватов. У него будут свой инвентарь и отдельная экономика.', 'tnt-minecart'],
  ['2026-09-20', 'Обновления', 'Вышел лаунчер 0.1', 'Версия для Windows сама выбирает версию игры и устанавливает моды. Сборки для macOS и Linux ещё в разработке.', 'grass-block'],
  ['2026-09-12', 'Анонсы', 'Начало LightWorld', 'Здесь будем публиковать новости о выживании, событиях и экономике сервера.', 'feather'],
];

export default function NewsPage() {
  const [tag, setTag] = useState('Все');
  return <section className="news">
    <h1 className="page-title">Новости сервера</h1>
    <div className="tabs" role="group" aria-label="Разделы новостей">
      {['Все', ...new Set(posts.map(p => p[1]))].map(t =>
        <button key={t} aria-pressed={t === tag} onClick={() => setTag(t)}>{t}</button>)}
    </div>
    {posts.filter(p => tag === 'Все' || p[1] === tag).map(([date, category, title, text, icon]) =>
      <article className="panel news-item" key={date}>
        <img src={'./images/icons/' + icon + '.png'} width="58" height="58" alt="" />
        <div><p className="eyebrow"><time dateTime={date}>{date.split('-').reverse().join('.')}</time> · {category}</p>
          <h2>{title}</h2><p className="muted">{text}</p>
        </div>
      </article>)}
  </section>;
}
