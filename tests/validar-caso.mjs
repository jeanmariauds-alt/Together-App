#!/usr/bin/env node
/** Comprueba que los misterios de teléfono se puedan terminar. Uso: node tests/validar-caso.mjs */
import { execSync } from 'node:child_process'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { readdirSync } from 'node:fs'
import { join } from 'node:path'

const out = mkdtempSync(join(tmpdir(), 'caso-'))
// Todos los casos de este formato, para que añadir uno no se quede sin revisar.
const archivos = readdirSync('src/content').filter((f) => /^case-.+\.ts$/.test(f) && f !== 'case-format.ts')
execSync(`npx esbuild src/content/case-format.ts ${archivos.map((f) => 'src/content/' + f).join(' ')} --format=esm --outdir=${out} --log-level=error`, { stdio: 'inherit' })
const { auditCase } = await import(join(out, 'case-format.js'))
const casos = []
for (const f of archivos) casos.push(...Object.values(await import(join(out, f.replace(/\.ts$/, '.js')))))

let mal = 0
for (const c of casos) {
  if (!c?.entries) continue
  const problemas = auditCase(c)
  const lado = (s) => c.entries.filter((e) => e.side === s).length
  console.log(`\n${c.title}`)
  console.log(`  piezas: ${c.entries.length} (${lado(1)} / ${lado(2)}) · candados: ${c.locks.length} · cruces: ${c.links.length} · callejones: ${c.entries.filter((e) => e.red).length} · preguntas: ${c.verdicts.length}`)
  const cruzados = c.links.filter((l) => l.needs.length >= 2).length
  console.log(`  cruces que piden dos piezas o más: ${cruzados}`)
  if (problemas.length) { mal++; console.log('  PROBLEMAS:'); problemas.forEach((p) => console.log('   - ' + p)) }
  else console.log('  se puede terminar')
}
process.exit(mal ? 1 : 0)
