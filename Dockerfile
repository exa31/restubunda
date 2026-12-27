# ==============================================================================
# Restu Bunda Copy Center — Static Nginx Alpine Production Container
# ==============================================================================
FROM public.ecr.aws/nginx/nginx:alpine

# Remove default nginx static files
RUN rm -rf /usr/share/nginx/html/*

# Copy static website assets, self-hosted fonts, and responsive WebP images
COPY index.html fotocopy-warna-a3-tarub.html bikin-undangan-tarub-tegal.html cetak-buku-yasin-tarub-tegal.html 404.html app.css app.js robots.txt sitemap.xml favicon.svg site.webmanifest /usr/share/nginx/html/
COPY fonts/ /usr/share/nginx/html/fonts/
COPY img/ /usr/share/nginx/html/img/

# Copy custom Nginx SEO, security & 1-year caching config
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

HEALTHCHECK --interval=15s --timeout=3s --start-period=5s --retries=3 \
    CMD wget --quiet --tries=1 --spider http://127.0.0.1/healthz || exit 1

CMD ["nginx", "-g", "daemon off;"]
