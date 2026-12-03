import SiteBuilder from './site-builder';

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ empresa?: string; nicho?: string; telefone?: string; cidade?: string; endereco?: string }>;
};

export default async function SitePage({ params, searchParams }: Props) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  return <SiteBuilder slug={slug} empresa={query.empresa ?? slug} nicho={query.nicho ?? 'negócio local'} telefone={query.telefone ?? ''} cidade={query.cidade ?? ''} endereco={query.endereco ?? ''} />;
}
