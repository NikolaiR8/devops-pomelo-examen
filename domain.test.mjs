import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Script} from 'node:vm'
import {example,validate} from './server/domain.mjs'

const withProject = update => ({
  ...structuredClone(example),
  projects: example.projects.map(project => ({...project,...update}))
})
const withSession = update => ({
  ...structuredClone(example),
  sessions: example.sessions.map(session => ({...session,...update}))
})

test('acepta los datos de ejemplo', () => {
  assert.equal(validate(example), undefined)
})

test('rechaza presupuestos inferiores a 0.5 y colores hexadecimales inválidos', () => {
  assert.match(validate(withProject({budget:0.49})), /presupuesto/)
  assert.match(validate(withProject({color:'rojo'})), /color/)
})

test('rechaza duraciones de sesión fuera del rango o decimales', () => {
  for (const minutes of [0,1441,1.5]) {
    assert.match(validate(withSession({minutes})), /duración válida/)
  }
})

test('rechaza proyectos inexistentes y fechas imposibles', () => {
  assert.match(validate(withSession({projectId:'inexistente'})), /proyecto/)
  assert.match(validate(withSession({date:'2026-02-30'})), /fecha/)
})

test('calcula el porcentaje de uso real, incluso por encima del 100 %', () => {
  const source = readFileSync('dashboard.js','utf8')
  const expression = source.match(/const percent = (Math\.round\(100\*used\/\(60\*p\.budget\)\))/)?.[1]
  assert.ok(expression, 'No se encontró la expresión de porcentaje usada por el dashboard')
  const calculate = (used,budget) => new Script(expression).runInNewContext({used,p:{budget}})
  assert.equal(calculate(30,2),25)
  assert.equal(calculate(150,1),250)
})

test('prueba temporal para demostrar bloqueo de despliegue', () => {
  assert.equal(1, 2)
})
