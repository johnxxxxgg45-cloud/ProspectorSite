# ProspectorSite

Aplicativo Next.js (App Router) para encontrar estabelecimentos locais sem website cadastrado no OpenStreetMap e preparar uma primeira abordagem comercial.

## Requisitos
- Node.js 20.9+
- npm

## Instalação e execução
```bash
npm install
npm run dev
```
Abra http://localhost:3000.

Para produção:
```bash
npm run build
npm start
```

## Como funciona
- O endpoint `/api/search` consulta o Nominatim para localizar a cidade e a Overpass API para buscar estabelecimentos dentro do bounding box retornado.
- São exibidos objetos com nome e coordenadas que não tenham `website`, `contact:website`, `url` ou `contact:url` cadastrados.
- O botão **Gerar Site + Roteiro** cria uma landing page HTML de demonstração, permite visualizá-la/baixá-la e gera um texto de primeiro contato.
- O botão do WhatsApp usa o telefone público cadastrado no OSM.

## Observações importantes
- Nominatim e Overpass são serviços públicos, sem chave de API, mas têm limites de uso e podem ficar indisponíveis. Evite buscas automatizadas em grande volume; implemente cache/filas e um proxy próprio se for escalar.
- A ausência de website no OpenStreetMap **não prova** que a empresa não tenha site. Os dados podem estar incompletos ou desatualizados.
- Telefone e endereço podem não estar cadastrados. O WhatsApp só é exibido como ação quando existe telefone.
- A busca depende das tags OSM. Para nichos pouco padronizados, use um termo mais comum ou amplie o mapeamento em `app/api/search/route.ts`.
- O modelo de site gerado é um ponto de partida e deve ser revisado, preenchido com serviços/fotos reais e aprovado pelo estabelecimento antes de publicação.
- Respeite os termos de uso e a política de uso dos serviços OpenStreetMap/Nominatim/Overpass.

## Gerador de landing pages por nicho

Ao selecionar **Gerar Site + Roteiro**, use **Abrir landing page profissional** para abrir `/site/[slug]`. A rota recebe `empresa`, `nicho`, `telefone`, `cidade` e `endereco` pela query string e monta uma página responsiva com conteúdo adaptado ao segmento, imagem do Unsplash, serviços, diferenciais, área institucional de prova social, localização e atalhos de WhatsApp.

Na própria landing page, **Exportar HTML** baixa um arquivo independente pronto para hospedar. O HTML mantém a imagem remota do Unsplash e o link do WhatsApp. Antes de publicar, revise os textos, endereço, telefone e substitua qualquer conteúdo demonstrativo por informações e avaliações reais autorizadas pelo estabelecimento.

Exemplo de rota:

```text
/site/barbearia-do-centro?empresa=Barbearia%20do%20Centro&nicho=barbearia&telefone=15999999999&cidade=Boituva%2C%20SP&endereco=Centro
```
