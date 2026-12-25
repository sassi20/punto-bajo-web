// Recibe los pedidos de la web y los anota en esta planilla. Va en Extensiones > Apps Script de la planilla.
// Antes de publicarlo hay que ejecutar preparar() una vez, para darle permiso y armar las columnas.

const AVISAR_POR_MAIL = true;   // un mail a la dueña de la planilla por cada pedido
const TOPE_POR_DIA = 80;        // la web es pública: esto frena a quien quiera llenar la planilla
const HOJA = 'Pedidos', CARPETA = 'punto bajo, fotos de pedidos', ZONA = 'America/Argentina/Buenos_Aires';
const ESTADOS = [['Nuevo', '#F6E3B4'], ['Hablando', '#DBC4A5'], ['Tejiendo', '#C9CBB0'], ['Entregado', '#E4E0DB']];
// Título de la columna y dato de la web que va ahí
const COLUMNAS = [['Número', ''], ['Fecha', ''], ['Estado', ''], ['Nombre', 'nombre'], ['Contacto', 'contacto'], ['Pieza', 'pieza'], ['Tipo', 'tipo'],
  ['La va a usar', 'uso'], ['Color', 'color'], ['Material', 'material'], ['Medidas', 'medidas'], ['Asesor', 'asesor'], ['Horario', 'horario'], ['Notas', 'notas'], ['Foto', '']];

function preparar() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  libro.setSpreadsheetTimeZone(ZONA);
  const hoja = libro.getSheetByName(HOJA) || libro.insertSheet(HOJA, 0), filas = hoja.getMaxRows() - 1;
  hoja.getRange(1, 1, 1, COLUMNAS.length).setValues([COLUMNAS.map((c) => c[0])]).setFontWeight('bold').setBackground('#443223').setFontColor('#FFF9F3');
  hoja.setFrozenRows(1);
  hoja.getRange(2, 2, filas, 1).setNumberFormat('dd/mm/yyyy hh:mm');
  const estado = hoja.getRange(2, 3, filas, 1);
  estado.setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(ESTADOS.map((e) => e[0]), true).build());
  hoja.setConditionalFormatRules(ESTADOS.map(([nombre, color]) => SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(nombre).setBackground(color).setRanges([estado]).build()));
  carpeta();
  MailApp.getRemainingDailyQuota(); // para que pida ahora el permiso de mandar mails
  console.log('Todo listo. Ahora falta publicarlo: Implementar > Nueva implementación.');
}

// Las fotos quedan en una carpeta privada del Drive
function carpeta() {
  const guardado = PropertiesService.getScriptProperties(), id = guardado.getProperty('carpeta');
  if (id) try { return DriveApp.getFolderById(id); } catch (e) { /* la borraron: se arma otra */ }
  const nueva = DriveApp.createFolder(CARPETA);
  guardado.setProperty('carpeta', nueva.getId());
  return nueva;
}

const responder = (x) => ContentService.createTextOutput(JSON.stringify(x)).setMimeType(ContentService.MimeType.JSON);

// Si alguien abre el link en el navegador. Nunca muestra pedidos.
function doGet() { return responder({ ok: true, mensaje: 'La planilla de punto bajo está conectada.' }); }

function doPost(e) {
  try {
    const envio = JSON.parse(e.postData.contents), d = envio.datos || {};
    const intento = String(envio.intento || '').replace(/[^\w-]/g, '').slice(0, 60);
    // Todo entra como texto, con un largo máximo. El apóstrofo evita que algo que empiece con = o + se tome como fórmula.
    const limpio = (k) => String(d[k] == null ? '' : d[k]).trim().slice(0, k === 'notas' ? 2000 : 300);
    if (!intento || !limpio('nombre') || !limpio('contacto')) return responder({ ok: false, error: 'faltan datos' });

    const turno = LockService.getScriptLock(); // de a uno por vez, para que dos pedidos no se lleven el mismo número
    turno.waitLock(20000);
    try {
      const memoria = CacheService.getScriptCache(), repetido = memoria.get(intento);
      if (repetido) return responder(JSON.parse(repetido)); // ya se había guardado y la respuesta no llegó

      const guardado = PropertiesService.getScriptProperties(), dia = Utilities.formatDate(new Date(), ZONA, 'yyyy-MM-dd');
      const [ultimoDia, cuantos] = (guardado.getProperty('hoy') || '|0').split('|'), van = ultimoDia === dia ? Number(cuantos) : 0;
      if (van >= TOPE_POR_DIA) return responder({ ok: false, error: 'tope del día' });

      const n = Number(guardado.getProperty('ultimo') || 0) + 1, numero = String(n).padStart(4, '0');
      const foto = guardarFoto(envio.foto, numero), faltaFoto = !!envio.quiereFoto && !foto;
      const hoja = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(HOJA);
      const fila = COLUMNAS.map(([titulo, dato]) => {
        if (dato) return limpio(dato) ? "'" + limpio(dato) : '';
        return { 'Número': "'" + numero, Fecha: new Date(), Estado: ESTADOS[0][0], Foto: foto || (faltaFoto ? 'No se pudo guardar, pedísela' : '') }[titulo];
      });
      hoja.getRange(hoja.getLastRow() + 1, 1, 1, fila.length).setValues([fila]);
      SpreadsheetApp.flush();
      guardado.setProperties({ ultimo: String(n), hoy: dia + '|' + (van + 1) });
      const respuesta = { ok: true, numero, faltaFoto };
      memoria.put(intento, JSON.stringify(respuesta), 21600);
      avisar(numero, limpio, foto);
      return responder(respuesta);
    } finally { turno.releaseLock(); }
  } catch (error) {
    console.error(error);
    return responder({ ok: false, error: 'no se pudo guardar' });
  }
}

function guardarFoto(foto, numero) {
  const partes = /^data:image\/jpeg;base64,([\w+/=]+)$/.exec(foto || '');
  if (!partes || partes[1].length > 6000000) return '';
  try { return carpeta().createFile(Utilities.newBlob(Utilities.base64Decode(partes[1]), 'image/jpeg', `pedido-${numero}.jpg`)).getUrl(); }
  catch (error) { console.error(error); return ''; }
}

// Si el mail falla, el pedido ya quedó guardado
function avisar(numero, limpio, foto) {
  if (!AVISAR_POR_MAIL) return;
  try {
    const datos = COLUMNAS.filter(([, dato]) => dato && limpio(dato)).map(([titulo, dato]) => `${titulo}: ${limpio(dato)}`);
    MailApp.sendEmail(Session.getEffectiveUser().getEmail(), `Pedido ${numero}, punto bajo`, [...datos, ...(foto ? [`Foto: ${foto}`] : []), '', `Planilla: ${SpreadsheetApp.getActiveSpreadsheet().getUrl()}`].join('\n'));
  } catch (error) { console.error(error); }
}
