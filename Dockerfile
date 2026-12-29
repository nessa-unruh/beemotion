# Site do Beemotion: compila as páginas, junta o instalador e serve tudo com um servidor pequeno.
# Não precisa de nenhuma chave nem senha.
FROM node:24-alpine AS montagem
WORKDIR /obra
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund
COPY instalador ./instalador
COPY ferramentas/instalador.mjs ./ferramentas/
RUN node ferramentas/instalador.mjs juntar /pronto/instalador
COPY . .
ARG PUBLIC_API=https://vsglmmeyieagueovksvj.supabase.co/functions/v1/api
ENV PUBLIC_API=$PUBLIC_API ASTRO_TELEMETRY_DISABLED=1
RUN node ferramentas/publicar.mjs --imagem && node ferramentas/comprimir.mjs dist-publico

FROM node:24-alpine
ARG PUBLIC_API=https://vsglmmeyieagueovksvj.supabase.co/functions/v1/api
ARG SITE_URL=https://beemotion.pro
ENV NODE_ENV=production PORT=3000 PUBLIC_API=$PUBLIC_API SITE_URL=$SITE_URL
WORKDIR /app
COPY --from=montagem /obra/servidor/servidor.mjs ./
COPY --from=montagem /obra/dist-publico ./publico
COPY --from=montagem /pronto/instalador ./instalador
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s CMD node -e "fetch('http://127.0.0.1:'+process.env.PORT+'/saude').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
CMD ["node", "servidor.mjs"]
