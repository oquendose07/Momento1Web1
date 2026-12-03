const VIGILANTE_AUTORIZADO = "vigilante_sebastian";
const LLAVE_DE_CASETA_AUTORIZADA = "Llave1234";

const MAXIMO_INTENTOS_CASETA = 3;
const CAPACIDAD_TOTAL_CUPOS = 20;

const TARIFA_HORA_CARRO = 4000;
const TARIFA_HORA_MOTO = 2000;
const RECARGO_TIQUETE_EXTRAVIADO = 15000;

const OPCION_REGISTRAR_INGRESO = 1;
const OPCION_REGISTRAR_SALIDA = 2;
const OPCION_CONSULTAR_CUPOS = 3;
const OPCION_VER_RESUMEN = 4;
const OPCION_CERRAR_CASETA = 5;

const calcularCuposLibresDelPatio = (capacidadTotal, cuposOcupados) => {
  return capacidadTotal - cuposOcupados;
};

const calcularCobroDeEstadia = (minutosEstacionado, tarifaPorHora, recargoAplicado) => {
  const horasACobrar = Math.ceil(minutosEstacionado / 60);
  return horasACobrar * tarifaPorHora + recargoAplicado;
};

const calcularPromedioPorVehiculoAtendido = (totalRecaudado, vehiculosAtendidos) => {
  if (vehiculosAtendidos === 0) {
    return 0;
  }
  return totalRecaudado / vehiculosAtendidos;
};

const informarAlVigilante = (mensaje) => {
  console.log(mensaje);
  alert(mensaje);
};

function autenticarVigilanteDeCaseta() {
  let intentosUsadosEnCaseta = 0;
  let accesoConcedido = false;

  while (intentosUsadosEnCaseta < MAXIMO_INTENTOS_CASETA && !accesoConcedido) {
    const vigilanteDigitado = (prompt("CASETA · Digite el usuario del vigilante:") ?? "").trim();
    const llaveDigitada = prompt("CASETA · Digite la llave de la caseta:") ?? "";

    intentosUsadosEnCaseta++;

    const intentosRestantesEnCaseta = MAXIMO_INTENTOS_CASETA - intentosUsadosEnCaseta;
    const datosIncompletos = vigilanteDigitado === "" || llaveDigitada === "";
    const credencialesValidas =
      vigilanteDigitado === VIGILANTE_AUTORIZADO && llaveDigitada === LLAVE_DE_CASETA_AUTORIZADA;

    if (credencialesValidas) {
      accesoConcedido = true;
      informarAlVigilante(`[CASETA] Acceso concedido. Bienvenido, ${vigilanteDigitado}.`);
    } else if (intentosRestantesEnCaseta > 0) {
      const motivoDelFallo = datosIncompletos ? "faltan datos" : "vigilante o llave incorrectos";
      informarAlVigilante(`[CASETA] Intento ${intentosUsadosEnCaseta} fallido (${motivoDelFallo}). Intentos restantes: ${intentosRestantesEnCaseta}.`);
    } else {
      informarAlVigilante(`[CASETA] Intento ${intentosUsadosEnCaseta} fallido. Caseta bloqueada tras ${MAXIMO_INTENTOS_CASETA} intentos.`);
    }
  }

  return accesoConcedido;
}

function iniciarJornadaDelParqueadero() {
  console.log("===== PARQUEADERO: INICIO DE JORNADA =====");

  const accesoConcedido = autenticarVigilanteDeCaseta();

  if (accesoConcedido) {
    informarAlVigilante("[PARQUEADERO] Acceso validado.");
  } else {
    informarAlVigilante("[PARQUEADERO] La jornada no puede iniciar: caseta bloqueada.");
  }
}

iniciarJornadaDelParqueadero();