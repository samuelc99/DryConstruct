import { paths } from '../../config/routes';
import { ButtonLink } from '../../components/Button/Button';
import { Seo } from '../../components/Seo/Seo';

export function NotFound() {
  return (
    <section className="textura-linhas bg-marinho-900 text-white">
      <Seo title="Página não encontrada" description="A página procurada não existe." path="/404" noindex />
      <div className="container-site flex min-h-[60vh] flex-col items-start justify-center py-20">
        <p className="rotulo rotulo-claro">Erro 404</p>
        <h1 className="mt-6 text-h1">Esta página não existe.</h1>
        <p className="mt-4 max-w-lg text-lead text-white/80">
          O endereço pode ter mudado com o novo site. Volte ao início ou veja nossos serviços.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink to={paths.home}>Ir para o início</ButtonLink>
          <ButtonLink to={paths.services} variant="ghost-light">
            Ver serviços
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
