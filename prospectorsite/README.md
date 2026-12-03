# ProspectorSite

Aplicativo Next.js (App Router) para encontrar estabelecimentos locais e preparar uma primeira abordagem comercial.

## Requisitos
- Node.js 20.9+
- npm

## Instalação e execução
```bash
npm install
```

Configure a chave do Google Places API (New) somente no ambiente do servidor:

```bash
# .env.local
GOOGLE_PLACES_API_KEY=sua_chave
```

No Netlify, defina `GOOGLE_PLACES_API_KEY` nas variáveis de ambiente do site e habilite a Places API (New) no projeto Google Cloud associado. Não use prefixo `NEXT_PUBLIC_` nem inclua a chave no código-fonte.

Depois, execute:

```bash
npm run dev
```
Abra http://localhost:3000.

Para produção:
```bash
npm run build
npm start
```

## Como funciona
- O endpoint `/api/search` envia o nome ou nicho e a cidade à busca textual oficial do Google Places API (New).
- Cada busca solicita no máximo 20 estabelecimentos e retorna, quando disponível, nome, endereço, telefone, site, avaliação, quantidade de avaliações, coordenadas e link do Google Maps.
- Resultados sem site listado continuam identificados para prospecção; a ausência de um site no Google Places não prova que o negócio não tenha site.
- O botão **Gerar Site + Roteiro** cria uma landing page HTML de demonstração, permite visualizá-la/baixá-la e gera um texto de primeiro contato.
- O botão do WhatsApp usa o telefone fornecido pelo Google Places.

## Observações importantes
- A Places API exige chave e tem limites/quota definidos no Google Cloud. A aplicação limita cada resposta a 20 resultados e mostra erros seguros quando a configuração, quota ou serviço estiverem indisponíveis.
- Restrinja a chave no Google Cloud à Places API (New), configure cotas/alertas de uso e mantenha-a somente nas variáveis de ambiente do servidor.
- Telefone e endereço podem não estar cadastrados. O WhatsApp só é exibido como ação quando existe telefone.
- Cada resultado pode ser aberto no Google Maps ou usado como destino de uma rota no Maps.
- O modelo de site gerado é um ponto de partida e deve ser revisado, preenchido com serviços/fotos reais e aprovado pelo estabelecimento antes de publicação.
- Respeite os termos de uso e as políticas da Google Maps Platform ao usar e exibir os dados.

## Gerador de landing pages por nicho

Ao selecionar **Gerar Site + Roteiro**, use **Abrir landing page profissional** para abrir `/site/[slug]`. A rota recebe `empresa`, `nicho`, `telefone`, `cidade` e `endereco` pela query string e monta uma página responsiva com conteúdo adaptado ao segmento, imagem do Unsplash, serviços, diferenciais, área institucional de prova social, localização e atalhos de WhatsApp.

Na própria landing page, **Exportar HTML** baixa um arquivo independente pronto para hospedar. O HTML mantém a imagem remota do Unsplash e o link do WhatsApp. Antes de publicar, revise os textos, endereço, telefone e substitua qualquer conteúdo demonstrativo por informações e avaliações reais autorizadas pelo estabelecimento.

Exemplo de rota:

```text
/site/barbearia-do-centro?empresa=Barbearia%20do%20Centro&nicho=barbearia&telefone=15999999999&cidade=Boituva%2C%20SP&endereco=Centro
```
