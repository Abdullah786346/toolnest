import { test } from 'node:test'
import assert from 'node:assert/strict'
import { checkBC3, diagnosticsCSV, SAMPLE, MAX_BYTES } from '../src/components/bc3/check.ts'
const check = (s,name='example.bc3')=>checkBC3(name,new TextEncoder().encode(s))
const header=(type='2',encoding='ANSI',version='FIEBDC-3/2016')=>'~V|Demo|'+version+'|Test||'+encoding+'||'+type+'|\r\n'
test('synthetic sample valid, budget and CRLF',()=>{const r=check(SAMPLE);assert.equal(r.tipo,'Presupuesto');assert.equal(r.errores,0);assert.equal(r.avisos,0);assert.equal(r.conceptos,2)})
test('malformed and unsupported binary input',()=>{assert.equal(check('not a bc3').errores,1);assert.equal(check('~bad|abc|').errores,1);assert.equal(checkBC3('x.bc3',new Uint8Array([0])).incompleto,true);assert.equal(checkBC3('x.bc3',new Uint8Array(MAX_BYTES+1)).incompleto,true)})
test('optional missing header partial and unresolved reference',()=>{const r=check('~D|X|Y\\1\\1\\|\x1a');assert.equal(r.incompleto,true);assert.ok(r.incidencias.some(i=>i.mensaje.includes('no definido')));assert.ok(r.incidencias.some(i=>i.mensaje.includes('cabecera ~V')))})
test('concept aliases, root suffix and conflicts',()=>{const r=check(header()+'~C|X##||Root|1|\r\n~C|Y\\Z|ud|A|1|\r\n~C|Y|ud|B|2|\r\n~D|X|Z\\1\\1\\|\x1a');assert.ok(r.incidencias.some(i=>i.mensaje.includes('repetido')));assert.ok(!r.incidencias.some(i=>i.mensaje.includes('no definido')))})
test('type distinction, update and unsupported version',()=>{assert.equal(check(header('1')).tipo,'Base de datos');assert.equal(check(header('3')).tipo,'Certificación a origen');assert.equal(check(header('4')).incompleto,true);assert.equal(check(header('2','ANSI','FIEBDC-3/9999')).incompleto,true)})
test('UTF-8 mismatch, mixed lines and declared OEM encodings',()=>{let r=check(header()+'~C|X|m|Cañería|1|\n\x1a');assert.equal(r.codificacion,'UTF-8 probable');assert.equal(r.saltos,'Mixtos');r=checkBC3('x.bc3',Uint8Array.from([...new TextEncoder().encode(header('1','437')+'~C|X|m|'),0xa4,...new TextEncoder().encode('|1|\x1a')]));assert.equal(r.codificacion,'437')})
test('CSV diagnostics escape formula and preserve separators',()=>{const csv=diagnosticsCSV([check(SAMPLE,' =SUM(1;2).bc3')]);assert.ok(csv.includes('"\' =SUM(1;2).bc3"'));assert.ok(csv.startsWith('\uFEFF'));assert.ok(csv.includes('Sin incidencias'))})
