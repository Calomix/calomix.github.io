# Calomix

Sitio personal estático. El inicio está en `index.html` y el CV en `work/`. El inicio usa `css/party.css` y `js/party.js`. Los controles visuales y los idiomas que también usa el CV tienen sus propios archivos.

## Probar localmente

Ejecutá `python -m http.server 8000` desde este repositorio y abrí `http://localhost:8000/` y `http://localhost:8000/work/`.

Para probar el contenedor, ejecutá `docker compose up -d --build --wait` y
abrí `http://localhost:18081/`. Nginx de Ubuntu usa ese mismo puerto de
loopback.

## Publicar

Revisá `git status` y `git diff`, seleccioná los archivos que correspondan y creá el commit. `git push origin main` o `push.bat` sube los commits al repositorio.
El despliegue en la VM se opera desde el runbook de `calomix-infra`.
