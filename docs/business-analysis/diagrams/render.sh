#!/usr/bin/env bash
# Renders the business analysis diagrams to SVG and PNG.
#
#   Mermaid  : extracted from the ```mermaid blocks in the .md files, rendered with mmdc
#   PlantUML : the .puml files under use-cases/, rendered with plantuml
#
# The .md and .puml files stay the only editable source. Re-run this after editing them.
#
# Usage:  docs/business-analysis/diagrams/render.sh [mermaid|plantuml|all]
#
# Tools (see README.md in this folder for installation):
#   MMDC      Mermaid CLI command          (default: mmdc)
#   PUPPETEER Puppeteer config JSON, e.g. to use the installed Chrome (optional)
#   PLANTUML  PlantUML command             (default: plantuml)
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/.." && pwd)"
OUT_BP="$HERE/business-processes"
OUT_UC="$HERE/use-cases"
MMDC="${MMDC:-mmdc}"
PLANTUML="${PLANTUML:-plantuml}"
WHAT="${1:-all}"

need() {
  if ! command -v "${1%% *}" >/dev/null 2>&1; then
    echo "Missing tool: $1 ($2). See $HERE/README.md for installation." >&2
    exit 1
  fi
}

# "<markdown file>|<block number>|<output name>" — block numbers count ```mermaid blocks from the top of the file.
MERMAID_MAP=(
  "overall-business-lifecycle.md|1|overall-business-lifecycle"
  "actors-and-roles.md|1|actor-role-mapping"
  "business-processes/backlog-action-plan.md|1|backlog-action-plan-flow"
  "business-processes/backlog-action-plan.md|2|backlog-unplanned-request-flow"
  "business-processes/backlog-action-plan.md|3|backlog-assign-teams-flow"
  "business-processes/backlog-action-plan.md|4|backlog-team-assignment-states"
  "business-processes/business-analysis.md|1|business-analysis-flow"
  "business-processes/project-management.md|1|project-initialization-flow"
  "business-processes/project-management.md|2|project-charter-flow"
  "business-processes/project-management.md|3|project-records-flow"
  "business-processes/version-management.md|1|project-version-flow"
  "business-processes/version-management.md|2|version-dashboard-stage-flow"
  "business-processes/sdlc-workflow.md|1|sdlc-activity-dependencies"
  "business-processes/sdlc-workflow.md|2|sdlc-setup-flow"
  "business-processes/sdlc-workflow.md|3|sdlc-progress-flow"
  "business-processes/sdlc-workflow.md|4|sdlc-activity-states"
  "business-processes/sdlc-workflow.md|5|sdlc-release-signoff-flow"
  "business-processes/development-integration.md|1|development-team-flow"
  "business-processes/development-integration.md|2|development-jenkins-build-flow"
  "business-processes/qa-uat.md|1|qa-uat-flow"
  "business-processes/qa-uat.md|2|qa-request-states"
  "business-processes/reporting.md|1|reporting-dashboard-flow"
  "business-processes/reporting.md|2|reporting-timesheet-flow"
  "business-processes/administration.md|1|administration-officer-accounts-flow"
)

# "<puml file under use-cases/>|<output name>"
PLANTUML_MAP=(
  "overall-use-cases.puml|overall-use-cases"
  "module-use-cases/work-queue.puml|backlog-use-cases"
  "module-use-cases/business-analysis.puml|business-analysis-use-cases"
  "module-use-cases/initiation-planning.puml|initiation-planning-use-cases"
  "module-use-cases/project-version.puml|project-version-use-cases"
  "module-use-cases/sdlc-workflow.puml|sdlc-workflow-use-cases"
  "module-use-cases/development-jenkins.puml|development-integration-use-cases"
  "module-use-cases/qa-uat-release.puml|qa-uat-use-cases"
  "module-use-cases/reporting-timesheet.puml|reporting-timesheet-use-cases"
  "module-use-cases/administration.puml|administration-use-cases"
)

extract_block() { # file, n -> prints the n-th mermaid block
  awk -v n="$2" '/^```mermaid/{c++; inb=(c==n); next} /^```/{if(inb){exit}} inb' "$1"
}

render_mermaid() {
  need "$MMDC" "Mermaid CLI"
  mkdir -p "$OUT_BP"
  local tmp cfg=()
  tmp="$(mktemp -d)"
  [ -n "${PUPPETEER:-}" ] && cfg=(-p "$PUPPETEER")
  printf '{"theme":"default","flowchart":{"htmlLabels":true,"useMaxWidth":false},"state":{"useMaxWidth":false}}' > "$tmp/config.json"
  for row in "${MERMAID_MAP[@]}"; do
    IFS='|' read -r file n name <<<"$row"
    extract_block "$ROOT/$file" "$n" > "$tmp/$name.mmd"
    if [ ! -s "$tmp/$name.mmd" ]; then echo "No mermaid block $n in $file" >&2; exit 1; fi
    "$MMDC" ${cfg[@]+"${cfg[@]}"} -q -c "$tmp/config.json" -b white -i "$tmp/$name.mmd" -o "$OUT_BP/$name.svg"
    "$MMDC" ${cfg[@]+"${cfg[@]}"} -q -c "$tmp/config.json" -b white -s 2 -i "$tmp/$name.mmd" -o "$OUT_BP/$name.png"
    echo "mermaid  $name"
  done
  rm -rf "$tmp"
}

render_plantuml() {
  need "$PLANTUML" "PlantUML CLI"
  mkdir -p "$OUT_UC"
  local tmp
  tmp="$(mktemp -d)"
  for row in "${PLANTUML_MAP[@]}"; do
    IFS='|' read -r file name <<<"$row"
    # Drop the diagram name after @startuml so the output file takes the descriptive name.
    sed "s/^@startuml.*/@startuml/" "$ROOT/use-cases/$file" > "$tmp/$name.puml"
    $PLANTUML -tsvg -o "$OUT_UC" "$tmp/$name.puml"
    $PLANTUML -tpng -Sdpi=150 -o "$OUT_UC" "$tmp/$name.puml"
    echo "plantuml $name"
  done
  rm -rf "$tmp"
}

case "$WHAT" in
  mermaid) render_mermaid ;;
  plantuml) render_plantuml ;;
  all) render_mermaid; render_plantuml ;;
  *) echo "Usage: $0 [mermaid|plantuml|all]" >&2; exit 2 ;;
esac
