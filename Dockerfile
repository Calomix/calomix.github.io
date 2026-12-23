FROM nginx:1.30.9-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html page1.html /usr/share/nginx/html/
COPY assets /usr/share/nginx/html/assets
COPY css /usr/share/nginx/html/css
COPY js /usr/share/nginx/html/js
COPY mockups /usr/share/nginx/html/mockups
COPY work /usr/share/nginx/html/work
