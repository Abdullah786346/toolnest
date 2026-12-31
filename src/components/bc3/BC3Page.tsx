import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { checkBC3, diagnosticsCSV, MAX_BYTES, SAMPLE } from './check'
import type { Result } from './check'

export const BC3_TOOL = '/es/tools/comprobar-bc3'
export const BC3_BLOG = '/es/blog/comprobar-archivo-bc3-antes-importar'
export const SPEC = 'https://www.fiebdc.es/web2/datos/uploads/Formato-FIEBDC-3-2024.pdf'
export const PRESTO = 'https://rib-software.es/pdf/Notas-tecnicas/Exportacion-e-importacion-del-formato-FIEBDC.pdf'
const MAX_FILES = 12
const MAX_TOTAL = 48 * 1024 * 1024

export function BC3Page() {
  const [results, setResults] = useState<Result[]>([])
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const worker = useRef<Worker | null>(null)
  const generation = useRef(0)
  const rejectPending = useRef<((error: Error) => void) | null>(null)
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => () => {
    generation.current++
    worker.current?.terminate()
    rejectPending.current?.(new Error('Cancelado'))
  }, [])

  function stop() {
    generation.current++
    worker.current?.terminate()
    worker.current = null
    rejectPending.current?.(new Error('Cancelado'))
    rejectPending.current = null
    setBusy(false)
    setMessage('Análisis cancelado.')
  }

  async function inspect(files: File[]) {
    if (busy || !files.length) return
    if (files.length > MAX_FILES || files.reduce((sum,f)=>sum+f.size,0)>MAX_TOTAL) {
      setMessage('Elija hasta 12 archivos y 48 MiB en total. Cada archivo debe ocupar como máximo 8 MiB.');return
    }
    const id = ++generation.current
    setBusy(true);setResults([]);setMessage('Analizando…')
    const complete: Result[] = []
    try {
      const w = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
      worker.current = w
      for (const file of files) {
        if (generation.current !== id) return
        if (!/\.bc3$/i.test(file.name) || file.size > MAX_BYTES || !file.size) {
          const invalid = checkBC3(file.name,new Uint8Array(0));invalid.bytes=file.size
          complete.push(invalid)
        } else {
          const bytes = await file.arrayBuffer()
          if (generation.current !== id) return
          const result = await new Promise<Result>((resolve,reject) => {
            rejectPending.current=reject
            w.onmessage = (e: MessageEvent<Result>) => { rejectPending.current=null; resolve(e.data) }
            w.onerror = () => { rejectPending.current=null;reject(new Error('No se pudo completar el análisis local.')) }
            w.postMessage({nombre:file.name,bytes},[bytes])
          })
          if (generation.current !== id) return
          complete.push(result)
        }
        setResults([...complete])
        setMessage('Analizados: '+complete.length+' de '+files.length)
      }
      if (generation.current === id) setMessage('Análisis terminado. Cada archivo se comprobó por separado.')
    } catch {
      if (generation.current === id) setMessage('No se pudo completar el análisis local. Pruebe con menos archivos o uno más pequeño.')
    } finally {
      if (generation.current === id) { worker.current?.terminate();worker.current=null;rejectPending.current=null;setBusy(false) }
    }
  }

  function sample() {
    if (busy) return
    void inspect([new File([SAMPLE],'ejemplo-ficticio.bc3',{type:'text/plain'})])
  }
  function download() {
    const url=URL.createObjectURL(new Blob([diagnosticsCSV(results)],{type:'text/csv;charset=utf-8'}))
    const a=document.createElement('a');a.href=url;a.download='informe-bc3.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
  }
  return <div className="page-wrap blog-page" lang="es">
    <nav className="breadcrumbs" aria-label="Ruta"><Link to="/" lang="en">ToolNest</Link><span>/ Comprobar BC3</span></nav>
    <div className="page-intro"><div className="eyebrow">HERRAMIENTAS PARA CONSTRUCCIÓN</div><h1>Comprobar archivos BC3 antes de importar</h1><p>Revisa varios archivos FIEBDC-3 de forma independiente. Detecta problemas de estructura, codificación declarada, conceptos y referencias, antes de abrirlos en tu programa de presupuestos.</p></div>
    <section className="blog-card" aria-labelledby="select-bc3">
      <h2 id="select-bc3">Selecciona archivos BC3</h2>
      <div style={{border:'2px dashed var(--line)',padding:'24px',borderRadius:'12px',textAlign:'center'}} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(!busy)void inspect(Array.from(e.dataTransfer.files))}}>
        <input ref={input} type="file" multiple accept=".bc3" disabled={busy} aria-label="Seleccionar archivos BC3" style={{maxWidth:'100%'}} onChange={e=>{void inspect(Array.from(e.target.files ?? []));e.target.value=''}} />
        <p>También puedes arrastrar archivos aquí.</p>
      </div>
      <p>12 archivos por lote, 8 MiB por archivo, 48 MiB en total. Máximo 100.000 registros y 200 incidencias detalladas por archivo. El archivo no se envía ni modifica. No se cargan vínculos ni se ejecutan fórmulas o DLL.</p>
      <div style={{display:'flex',flexWrap:'wrap',gap:'8px'}}>
        <button className="button button-ghost" type="button" onClick={sample} disabled={busy}>Probar ejemplo ficticio</button>
        {busy && <button className="button button-ghost" type="button" onClick={stop}>Cancelar</button>}
        {!busy && results.length>0 && <><button className="button button-primary" type="button" onClick={download}>Descargar informe CSV</button><button type="button" className="button button-ghost" onClick={()=>{setResults([]);setMessage('');if(input.current)input.current.value=''}}>Limpiar</button></>}
      </div>
      <p role="status" aria-live="polite">{message}</p>
    </section>
    {results.length>0 && <section className="article-content" aria-labelledby="results-bc3" style={{marginTop:'24px'}}><h2 id="results-bc3">Resultados por archivo</h2>
      {results.map((r,index)=><article className="blog-card" style={{marginBottom:'12px',overflowWrap:'anywhere'}} key={index}><h3>{r.nombre}</h3>
        <p><strong>{r.errores} errores · {r.avisos} avisos</strong> {r.incompleto?'· Análisis parcial':''}</p>
        <dl><dt>Versión y tipo</dt><dd>{r.version} · {r.tipo}</dd><dt>Codificación y saltos</dt><dd>{r.codificacion} · {r.saltos}</dd><dt>Registros y conceptos</dt><dd>{r.registros} · {r.conceptos}</dd></dl>
        {r.incidencias.length ? <details open={index===0}><summary>Ver incidencias ({r.incidencias.length})</summary><ul>{r.incidencias.map((i,k)=><li key={k}><strong>{i.nivel}</strong> {i.registro? '· Registro '+i.registro : ''}: {i.mensaje}</li>)}</ul>{r.errores+r.avisos>r.incidencias.length&&<p>Se muestran las primeras 200 incidencias; los totales incluyen las demás.</p>}</details> : <p>Sin incidencias detectadas en estas comprobaciones básicas. No es una garantía de importación.</p>}
      </article>)}
    </section>}
    <section className="article-content" style={{marginTop:'28px'}}><h2>Qué comprueba este verificador BC3</h2><p>La cabecera ~V identifica la versión, el tipo de información y el juego de caracteres. Los registros ~C describen conceptos, y ~D y ~Y describen descomposiciones. El informe distingue referencias ausentes, campos inusuales y avisos de formato; una referencia ausente no siempre es un error, especialmente si hay varias partes o actualizaciones.</p>
      <h2>Presupuesto, base de precios o certificación</h2><p>El tipo de información declarado diferencia estas categorías. No se deduce el tipo por la extensión. No se recalculan importes, rendimientos, porcentajes, mediciones ni certificaciones. La herramienta no sustituye la validación del software de origen o destino ni certifica conformidad FIEBDC.</p>
      <h2>Preguntas frecuentes</h2><h3>¿Puedo revisar varios archivos a la vez?</h3><p>Sí, se muestran informes independientes; no se resuelven referencias entre archivos de un mismo conjunto.</p><h3>¿Se repara el original?</h3><p>No. Descarga las incidencias y revisa el archivo con el emisor o en tu programa.</p><h3>¿Qué significa ANSI o 850?</h3><p>Son juegos de caracteres del formato. El informe muestra la declaración y la interpretación utilizada; no puede identificar con certeza todos los archivos ambiguos.</p><p><Link to={BC3_BLOG}>Guía: cómo comprobar un archivo BC3 antes de importar</Link> · <a href={SPEC}>Especificación FIEBDC-3</a></p>
    </section>
  </div>
}

export function BC3Blog() {
  return <article className="page-wrap blog-article" lang="es"><nav className="breadcrumbs" aria-label="Ruta"><Link to="/">ToolNest</Link><span>/ Guía BC3</span></nav><header className="blog-article-header"><span className="blog-category">Construcción</span><h1>Cómo comprobar un archivo BC3 antes de importar un presupuesto</h1><p className="blog-article-summary">Una revisión previa de la cabecera, los conceptos y las referencias te ayuda a localizar problemas de intercambio FIEBDC-3 sin tocar el original.</p><time dateTime="2026-12-27">27 de diciembre de 2026</time></header>
      <div className="article-content blog-article-content">
      <h2>1. Identifica el origen del archivo y el tipo de información</h2><p>BC3 es un formato de intercambio utilizado para presupuestos, bases de precios y certificaciones de construcción. La extensión por sí sola no indica qué contiene el archivo. Pregunta al emisor qué aplicación, versión y opción de exportación utilizó. Conserva el original y anota si la entrega incluye una carpeta con varios archivos o documentación adjunta.</p><p>En el registro ~V puede figurar un índice del tipo de información: base de datos, presupuesto, certificación a origen o actualización de una base de datos. Verifica que corresponda a lo que quieres importar; no trates una actualización parcial como presupuesto completo.</p>
      <h2>2. Comprueba los registros y los caracteres</h2><p>El formato emplea marcas de inicio de registro y separadores de campos y subcampos. Un archivo recortado o un separador final ausente puede provocar una importación incompleta. Los caracteres de fin de línea y fin de archivo también forman parte de la especificación. Una comprobación útil distingue los posibles problemas de compatibilidad de aquellos que indican datos estructuralmente ausentes.</p><p>El juego de caracteres declarado puede ser ANSI, 850 o 437, según la especificación consultada. Los archivos que parecen UTF-8 requieren especial atención: comprueba tildes, eñes y símbolos en el programa que los recibe. No cambies la codificación a ciegas ni guardes el original desde un editor sin conocer sus opciones de exportación.</p>
      <h2>3. Revisa las referencias a conceptos</h2><p>Los registros ~C identifican conceptos, y las descomposiciones ~D y ~Y hacen referencia a conceptos padre e hijo. Si una referencia no se puede encontrar en el mismo archivo, solicita el conjunto completo antes de borrar o sustituir el código. Una base distribuida por partes o una actualización pueden depender de datos que no están en el BC3 individual.</p><p>El formato admite varios códigos asociados al mismo concepto. También distingue la raíz y los capítulos mediante sufijos. Las definiciones repetidas pueden representar actualizaciones intencionadas: antes de cambiar un precio, confirma cómo interpreta el importador la secuencia de registros.</p>
      <h2>4. Analiza varios archivos sin mezclarlos</h2><p>Si recibes presupuestos de distintos contratistas, abre la herramienta de comprobación BC3 de ToolNest y selecciona los archivos en un lote. Compara la versión y el tipo declarado de cada uno. Los informes son independientes; no se fusionan presupuestos ni se supone que una referencia de un contratista pertenezca al archivo de otro.</p><p>Descarga el informe CSV para registrar qué incidencias requieren consultar al emisor. Un aviso no significa que un archivo sea necesariamente inválido. Si aparece una versión no contemplada, una referencia externa o registros paramétricos, la herramienta no puede completar todas las comprobaciones posibles.</p>
      <h3>Dos presupuestos BC3, un solo informe de incidencias</h3><p>En una prueba con dos archivos ficticios de cuatro registros y dos conceptos, seleccionamos ambos a la vez. El primero contenía el concepto A01 y lo utilizaba en la descomposición ~D; el segundo conservaba la definición de A01, pero su descomposición hacía referencia a A02.</p><ul><li><code>presupuesto-limpio.bc3</code>: 0 errores y 0 avisos.</li><li><code>presupuesto-referencia.bc3</code>: 0 errores y 1 aviso en el registro 4, por una referencia a un concepto no definido localmente.</li></ul><p>El botón «Descargar informe CSV» generó un único archivo con dos filas de resultados, identificadas por el nombre de cada presupuesto. La fila del segundo archivo señalaba el registro 4. Revisa si A02 pertenece a otra parte de la entrega antes de modificar los datos. No elimines una referencia solo por este aviso.</p><p>Puedes revisar hasta 12 archivos por lote; cada uno se comprueba por separado. Este ejemplo demuestra una comprobación básica, no una validación completa ni una garantía de que los importes se importen correctamente.</p>
      <p><Link className="button button-primary" to={BC3_TOOL}>Comprobar archivos BC3</Link></p>
      <h2>5. Haz una importación de prueba</h2><p>Importa una copia en un entorno de prueba con la aplicación de destino. Comprueba las unidades, la jerarquía de capítulos, las cantidades, los importes y las mediciones respecto a una referencia proporcionada por el emisor. Revisa también los parámetros de decimales y las opciones del importador. Si trabajas con una certificación, comprueba su número, fecha y relación con el presupuesto de origen.</p><p>No decidas la aceptación económica de un presupuesto únicamente a partir de un aviso estructural. La herramienta no ejecuta fórmulas, no calcula precios, no abre adjuntos y no garantiza que el importe importado sea correcto. Confirma las diferencias con el equipo responsable.</p>
      <h2>Preguntas frecuentes</h2><h3>¿Un BC3 sin avisos importará correctamente?</h3><p>No necesariamente. La prueba local no sustituye las reglas del programa ni una validación completa de FIEBDC.</p><h3>¿Por qué aparece un concepto no definido?</h3><p>Puede faltar una definición, o encontrarse en otra parte de la entrega o en la base que se quiere actualizar.</p><h3>¿Puedo modificar los archivos con esta herramienta?</h3><p>No. Es de solo lectura y genera un informe separado.</p>
      <h2>Fuentes</h2><ul><li><a href={SPEC}>Asociación FIEBDC: especificación de intercambio, edición 2024.</a></li><li><a href={PRESTO}>RIB: guía de exportación e importación de FIEBDC en Presto.</a></li></ul>
      </div></article>
}
