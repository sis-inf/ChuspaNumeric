# ==========================================
# Etapa 1: Construcción
# ==========================================
FROM node:22-alpine AS build

WORKDIR /app

# Copiar archivos de dependencias e instalarlas.
COPY package.json package-lock.json ./
RUN npm ci

# Copiar configuración y código fuente.
COPY rollup.config.mjs ./
COPY src/ ./src/

# Generar los bundles de ChuspaNumeric.
RUN npm run build

# Eliminar dependencias de desarrollo.
RUN npm prune --omit=dev --ignore-scripts


# ==========================================
# Etapa 2: Ejecución
# ==========================================
FROM node:22-alpine AS runtime

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=8080

# Copiar dependencias de producción.
COPY --from=build --chown=node:node /app/node_modules ./node_modules

# Copiar archivos necesarios para CLI, benchmarks y Playground.
COPY --from=build --chown=node:node /app/package.json ./package.json
COPY --from=build --chown=node:node /app/src ./src
COPY --from=build --chown=node:node /app/dist ./dist
COPY --chown=node:node scripts/ ./scripts/
COPY --chown=node:node playground/ ./playground/

# Utilizar un usuario sin privilegios de administrador.
USER node

EXPOSE 8080

# ==========================================
# Comandos de ejecución
# ==========================================

# CLI:
# docker run --rm chuspanumeric:local --help
# docker run --rm chuspanumeric:local biseccion --f "x^2-4" --a 0 --b 3

# Benchmarks:
# docker run --rm --entrypoint node chuspanumeric:local scripts/benchmark.js

# Playground:
# docker run --rm -p 8080:8080 -e PORT=8080 --entrypoint node chuspanumeric:local -e 'const http=require("node:http");const fs=require("node:fs");const path=require("node:path");const root=process.cwd();const types={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json; charset=utf-8",".svg":"image/svg+xml"};http.createServer((req,res)=>{const pathname=decodeURIComponent(new URL(req.url,"http://localhost").pathname);if(pathname==="/"){res.writeHead(302,{Location:"/playground/"});return res.end();}const relative=pathname.slice(1);const file=path.resolve(root,relative.endsWith("/")?relative+"index.html":relative);if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end("Forbidden");}fs.readFile(file,(error,data)=>{if(error){res.writeHead(404);return res.end("Not found");}res.writeHead(200,{"Content-Type":types[path.extname(file)]||"application/octet-stream"});res.end(data);});}).listen(Number(process.env.PORT)||8080,"0.0.0.0");'
ENTRYPOINT ["node", "src/cli/trazo-cli.js"]