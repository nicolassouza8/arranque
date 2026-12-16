import { Link, NavLink, Outlet } from 'react-router-dom';
import { BRAND } from '../config/brand';

/** Marca: botão de partida (ignição) estilizado. */
function LogoMark() {
  return (
    <span className="logo__mark" aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <path d="M12 3v8" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M7.1 6.6a7 7 0 1 0 9.8 0" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export function Layout() {
  return (
    <>
      <header className="header">
        <div className="container header__inner">
          <Link to="/" className="logo" aria-label={`${BRAND.name}, início`}>
            <LogoMark />
            <span className="logo__name">{BRAND.name.toLowerCase()}</span>
          </Link>
          <nav className="nav">
            <NavLink to="/" end>
              Comprar
            </NavLink>
            <NavLink to="/anunciar" className="btn btn--primary btn--sm">
              Anunciar carro
            </NavLink>
          </nav>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="footer">
        <div className="container footer__inner">
          <span className="logo logo--footer">
            <LogoMark />
            <span className="logo__name">{BRAND.name.toLowerCase()}</span>
          </span>
          <span>
            Protótipo. Fichas técnicas de exemplo; validação do câmbio por foto é automática e pode errar; isenção de IPVA
            é estimada pelo ano de fabricação e estado.
          </span>
        </div>
      </footer>
    </>
  );
}
