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

function operarCasetaDelParqueadero() {
  let vehiculosEnPatio = [];
  let vehiculosAtendidosEnJornada = 0;
  let totalRecaudadoEnJornada = 0;
  let opcionElegida;

  const textoDelMenu =
    "========== CASETA DEL PARQUEADERO ==========\n" +
    "1. Registrar ingreso de vehículo\n" +
    "2. Registrar salida de vehículo\n" +
    "3. Consultar cupos del patio\n" +
    "4. Ver resumen de la jornada\n" +
    "5. Cerrar caseta (salir)\n\n" +
    "Digite el número de la opción:";

  do {
    const respuestaMenu = prompt(textoDelMenu);

    if (respuestaMenu === null) {
      opcionElegida = OPCION_CERRAR_CASETA;
    } else {
      opcionElegida = Number(respuestaMenu.trim());
    }
    console.log(`\n[MENÚ] Opción digitada: ${respuestaMenu}`);

    switch (opcionElegida) {
      case OPCION_REGISTRAR_INGRESO: {
        const placaIngresada = (prompt("INGRESO · Placa del vehículo:") ?? "").trim().toUpperCase();
        const tipoIngresado = (prompt('INGRESO · Tipo de vehículo ("carro" o "moto"):') ?? "").trim().toLowerCase();
        const placaYaRegistrada = vehiculosEnPatio.some((vehiculo) => vehiculo.placa === placaIngresada);

        if (placaIngresada === "") {
          informarAlVigilante("[ALERTA] La placa no puede estar vacía.");
        } else if (tipoIngresado !== "carro" && tipoIngresado !== "moto") {
          informarAlVigilante(`[ALERTA] Tipo de vehículo no válido: "${tipoIngresado}". Use "carro" o "moto".`);
        } else if (placaYaRegistrada) {
          informarAlVigilante(`[ALERTA] La placa ${placaIngresada} ya se encuentra dentro del patio.`);
        } else if (vehiculosEnPatio.length >= CAPACIDAD_TOTAL_CUPOS) {
          informarAlVigilante(`[PATIO LLENO] No hay cupos disponibles para la placa ${placaIngresada}.`);
        } else {
          vehiculosEnPatio.push({ placa: placaIngresada, tipo: tipoIngresado });
          informarAlVigilante(`[INGRESO] ${tipoIngresado} con placa ${placaIngresada} registrado. Cupos ocupados: ${vehiculosEnPatio.length}.`);
        }
        break;
      }

      case OPCION_REGISTRAR_SALIDA: {
        if (vehiculosEnPatio.length === 0) {
          informarAlVigilante("[SALIDA] No hay vehículos en el patio para registrar una salida.");
          break;
        }

        const placaSaliente = (prompt("SALIDA · Placa del vehículo que sale:") ?? "").trim().toUpperCase();
        const posicionDelVehiculo = vehiculosEnPatio.findIndex((vehiculo) => vehiculo.placa === placaSaliente);

        if (posicionDelVehiculo === -1) {
          informarAlVigilante(`[ALERTA] La placa ${placaSaliente} no está registrada dentro del patio.`);
          break;
        }

        const minutosEstacionado = Number(prompt("SALIDA · Minutos que estuvo estacionado:"));

        if (Number.isNaN(minutosEstacionado) || minutosEstacionado <= 0) {
          informarAlVigilante("[ALERTA] El tiempo de estadía no es válido. Debe ser un número de minutos mayor que 0.");
        } else {
          const tiqueteExtraviado = confirm("SALIDA · ¿El cliente perdió su tiquete?\n(Aceptar = Sí, Cancelar = No)");
          const tipoVehiculo = vehiculosEnPatio[posicionDelVehiculo].tipo;

          const tarifaPorHora = tipoVehiculo === "carro" ? TARIFA_HORA_CARRO : TARIFA_HORA_MOTO;
          const recargoAplicado = tiqueteExtraviado ? RECARGO_TIQUETE_EXTRAVIADO : 0;

          const valorACobrar = calcularCobroDeEstadia(minutosEstacionado, tarifaPorHora, recargoAplicado);

          vehiculosEnPatio.splice(posicionDelVehiculo, 1);
          vehiculosAtendidosEnJornada++;
          totalRecaudadoEnJornada += valorACobrar;

          const notaDeRecargo = tiqueteExtraviado ? " (incluye recargo por tiquete extraviado)" : "";
          informarAlVigilante(
            `[SALIDA] Placa ${placaSaliente} (${tipoVehiculo}) estuvo ${minutosEstacionado} min.\n` +
            `[COBRO] Valor a pagar: $${valorACobrar}${notaDeRecargo}`
          );
        }
        break;
      }

      case OPCION_CONSULTAR_CUPOS: {
        const cuposLibres = calcularCuposLibresDelPatio(CAPACIDAD_TOTAL_CUPOS, vehiculosEnPatio.length);
        informarAlVigilante(`[CUPOS] Libres: ${cuposLibres} de ${CAPACIDAD_TOTAL_CUPOS} (ocupados: ${vehiculosEnPatio.length}).`);
        break;
      }

      case OPCION_VER_RESUMEN: {
        const promedioPorVehiculo = calcularPromedioPorVehiculoAtendido(totalRecaudadoEnJornada, vehiculosAtendidosEnJornada);
        informarAlVigilante(
          `[RESUMEN] Vehículos atendidos: ${vehiculosAtendidosEnJornada}. Cupos ocupados ahora: ${vehiculosEnPatio.length}.\n` +
          `[RESUMEN] Total recaudado: $${totalRecaudadoEnJornada}. Promedio por vehículo: $${Math.round(promedioPorVehiculo)}.`
        );
        break;
      }

      case OPCION_CERRAR_CASETA:
        informarAlVigilante("[CASETA] Cerrando caseta. Fin de la jornada.");
        break;

      default:
        informarAlVigilante(`[ALERTA] La opción "${respuestaMenu}" no es válida. Elija un número del 1 al 5.`);
    }
  } while (opcionElegida !== OPCION_CERRAR_CASETA);
}

function iniciarJornadaDelParqueadero() {
  console.log("===== PARQUEADERO: INICIO DE JORNADA =====");

  const accesoConcedido = autenticarVigilanteDeCaseta();

  if (accesoConcedido) {
    operarCasetaDelParqueadero();
  } else {
    informarAlVigilante("[PARQUEADERO] La jornada no puede iniciar: caseta bloqueada.");
  }
}

iniciarJornadaDelParqueadero();

