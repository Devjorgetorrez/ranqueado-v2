#!/usr/bin/env python3
"""
preflight.py — Contrato de Entrega do claude-ranqueado.

Inspirado no delivery contract da referencia (claude-blog): roda TODOS os gates
de uma vez antes de qualquer entrega a voce. Se qualquer gate bloquear, o
artigo NAO e entregue — volta para correcao.

FILOSOFIA (igual a referencia): "O voce NUNCA e o primeiro revisor. Os gates sao."

Roda os checkers ja existentes conforme o modelo:
  - Discover  -> checker_discover.py
  - Demais    -> checker_seo.py

E consolida o resultado num unico veredito BLOCKING: true/false.

Uso:
    python3 preflight.py --arquivo artigo.md --kw "melhores fogoes" \\
        --modelo blog-fdf --secundarias "fogao 5 bocas" --strict

--strict  => qualquer gate critico reprovado bloqueia a entrega (recomendado)
Exit code 0 = liberado para entrega, 1 = BLOQUEADO (volta para correcao).
"""

import argparse
import json
import subprocess
import sys
import os

AQUI = os.path.dirname(os.path.abspath(__file__))


def rodar_checker(script, args_extra):
    """Roda um checker e captura o JSON de saida."""
    cmd = [sys.executable, os.path.join(AQUI, script)] + args_extra + ["--formato", "json"]
    try:
        r = subprocess.run(cmd, capture_output=True, text=True)
        saida = r.stdout.strip()
        if not saida:
            return {"checker": "erro", "erro": "sem saida", "stderr": r.stderr[:300]}
        return json.loads(saida)
    except json.JSONDecodeError:
        return {"checker": "erro", "erro": "json invalido", "raw": r.stdout[:300]}
    except Exception as e:
        return {"checker": "erro", "erro": str(e)}


def main():
    p = argparse.ArgumentParser(description="Contrato de entrega do claude-ranqueado")
    p.add_argument("--arquivo", required=True)
    p.add_argument("--kw", default="")
    p.add_argument("--modelo", default="blog-search")
    p.add_argument("--secundarias", default="")
    p.add_argument("--strict", action="store_true",
                   help="qualquer gate critico reprovado bloqueia (recomendado)")
    p.add_argument("--formato", default="texto", choices=["texto", "json"])
    args = p.parse_args()

    gates = []  # cada um: (nome_do_gate, resultado_dict)

    # GATE 1 — Checker tecnico (SEO ou Discover conforme o modelo)
    if args.modelo == "discover":
        res = rodar_checker("checker_discover.py", ["--arquivo", args.arquivo])
        gates.append(("Checker Discover", res))
    else:
        extra = ["--arquivo", args.arquivo, "--kw", args.kw, "--modelo", args.modelo]
        if args.secundarias:
            extra += ["--secundarias", args.secundarias]
        res = rodar_checker("checker_seo.py", extra)
        gates.append(("Checker SEO", res))

    # (Espaco reservado para gates futuros: ai_detector, evidence_check, meta_validator)
    # Conforme cada script da Fase 3.5 ficar pronto, adicionar aqui como novo gate.

    # Consolidar veredito
    bloqueado = False
    problemas = []
    for nome, res in gates:
        status = res.get("checker")
        if status == "fail":
            bloqueado = True
            criticos = res.get("criticos_reprovados", [])
            for c in criticos:
                # tenta achar o detalhe do item
                detalhe = ""
                for item in res.get("itens", []):
                    if item.get("nome") == c:
                        detalhe = item.get("detalhe", "")
                        break
                problemas.append(f"[{nome}] {c}: {detalhe}")
        elif status == "erro":
            bloqueado = True
            problemas.append(f"[{nome}] ERRO ao rodar: {res.get('erro')}")

    liberado = not bloqueado

    if args.formato == "json":
        print(json.dumps({
            "blocking": bloqueado,
            "liberado": liberado,
            "gates_rodados": [n for (n, _) in gates],
            "problemas": problemas,
            "acao": "ENTREGAR a voce" if liberado
                    else "BLOQUEAR — voltar ao redator com os problemas (ate 3x)",
        }, ensure_ascii=False, indent=2))
    else:
        print("=" * 60)
        print("CONTRATO DE ENTREGA — claude-ranqueado")
        print("=" * 60)
        print(f"BLOCKING: {'true' if bloqueado else 'false'}")
        print(f"Gates rodados: {', '.join(n for (n, _) in gates)}")
        if problemas:
            print("\nProblemas que BLOQUEIAM a entrega:")
            for pr in problemas:
                print(f"  - {pr}")
            print("\nAcao: voltar ao redator com este diagnostico (max 3 iteracoes).")
            print("O voce NAO recebe o artigo enquanto nao passar.")
        else:
            print("\nTodos os gates passaram. LIBERADO para entrega a voce.")
        print("=" * 60)

    sys.exit(1 if bloqueado else 0)


if __name__ == "__main__":
    main()
