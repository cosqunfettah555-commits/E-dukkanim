#!/usr/bin/env bash
# Canlıya giden site dosyalarının TEK listesi (depo köküne göre yollar). Yayın, ön kontrol ve sunucu betiği bunu kullanır.
# Depo içi çalışma klasörleri ve belgeler ASLA gönderilmez.
set -euo pipefail
cd "${1:-.}"
find . -type f \
  -not -path './.git/*' -not -path './.github/*' -not -path './supabase/*' -not -path './kaynak/*' \
  -not -path './deploy/*' -not -path './canli_gecis/*' -not -path './nginx/*' -not -path './geri_donus/*' \
  -not -name '.gitignore' -not -name '*.md' -not -name '.DS_Store' \
  | sed 's#^\./##' | LC_ALL=C sort
