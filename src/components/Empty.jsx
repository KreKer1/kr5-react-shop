import { Link } from 'react-router-dom';

export function Empty({ title, text, to = '/catalog', action = 'В каталог', onReset }) {
  return <section className="panel state-box">
    <img src="./images/icons/chest-minecart.png" width="64" height="64" alt="" />
    <h2>{title}</h2><p className="muted">{text}</p>
    {onReset ? <button className="btn primary" onClick={onReset}>{action}</button> :
      <Link to={to} className="btn primary">{action}</Link>}
  </section>;
}
