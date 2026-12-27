#!/usr/bin/env bash
set -euo pipefail

APP_DIR="${APP_DIR:-/opt/uits/backend}"
WAIT_TIMEOUT="${WAIT_TIMEOUT:-240}"
KEEP_RELEASES="${KEEP_RELEASES:-3}"

compose_yml=docker-compose.prod.yml

cd "$APP_DIR"

compose() {
  docker compose -f "$compose_yml" "$@"
}

start() {
  compose up -d --wait --wait-timeout "$WAIT_TIMEOUT"
}

image_tag() {
  sed -n 's/^IMAGE_TAG=//p' "$1" | tr -d "'\""
}

save_previous() {
  if [ -f .env.previous ] || [ ! -f .env ] || [ ! -f "$compose_yml" ]; then
    return
  fi

  cp -p "$compose_yml" "$compose_yml.previous"
  cp -p .env .env.previous
}

remove_old_images() {
  local image repository tag

  for image in $(compose config --images | sort -u | grep -F ":$current_tag"); do
    repository="${image%":$current_tag"}"

    docker images "$repository" --format '{{.Tag}}' \
      | grep -vxF -e "$current_tag" -e "$previous_tag" -e '<none>' \
      | tail -n "+$((KEEP_RELEASES - 1))" \
      | while IFS= read -r tag; do
          docker rmi "$repository:$tag" || true
        done
  done

  docker image prune -f
}

current_tag="$(image_tag .env.next)"
save_previous

previous_tag=""
if [ -f .env.previous ]; then
  previous_tag="$(image_tag .env.previous)"
fi

mv "$compose_yml.next" "$compose_yml"
mv .env.next .env

echo "Выкладка версии $current_tag, прежняя версия: ${previous_tag:-нет}"

if start; then
  rm -f .env.previous "$compose_yml.previous"
  remove_old_images || echo "::warning::Старые образы удалены не полностью"
  exit 0
fi

compose ps || true
compose logs --tail 200 backend || true

if [ ! -f .env.previous ]; then
  echo "::error::Версия $current_tag не запустилась, прежней версии на сервере нет"
  exit 1
fi

mv "$compose_yml.previous" "$compose_yml"
mv .env.previous .env

if start; then
  echo "::error::Версия $current_tag не запустилась, возвращена версия $previous_tag"
else
  compose ps || true
  compose logs --tail 200 backend || true
  echo "::error::Версия $current_tag не запустилась, прежняя версия $previous_tag тоже не поднялась"
fi

exit 1
