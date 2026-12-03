package com.Golds_Gym.Gimnasio.application.service;

import com.Golds_Gym.Gimnasio.application.dto.*;
import com.Golds_Gym.Gimnasio.application.dto.IoDtos.InformeIa;
import com.Golds_Gym.Gimnasio.application.dto.IoDtos.Panel;
import com.Golds_Gym.Gimnasio.application.dto.IoDtos.Recomendacion;
import com.Golds_Gym.Gimnasio.domain.model.*;
import com.Golds_Gym.Gimnasio.domain.repository.IoInformeRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

/**
 * Genera recomendaciones de Investigación Operativa a partir de datos reales,
 * reutilizando los modelos ya existentes (EOQ, probabilístico/ROP y colas M/M/c).
 * Solo lectura: no crea compras ni modifica stock o turnos.
 */
@Service
public class IoRecomendacionService {
    private static final Logger LOG = LoggerFactory.getLogger(IoRecomendacionService.class);

    @PersistenceContext
    private EntityManager em;

    private final InventarioEoqService eoq;
    private final InventarioProbabilisticoService reorden;
    private final ColasService colas;
    private final IoInformeRepository informes;

    private final int ventanaDias;
    private final int colasVentanaDias;
    private final int tiempoEntregaDias;
    private final int servidoresConfig;
    private final double costoPedido;
    private final double tasaMantenimiento;
    private final double costoInsumoDefecto;
    private final double nivelServicio;
    private final double tasaServicio;
    private final double esperaObjetivoMin;

    public IoRecomendacionService(
            InventarioEoqService eoq,
            InventarioProbabilisticoService reorden,
            ColasService colas,
            IoInformeRepository informes,
            @Value("${app.io.ventana-dias:90}") int ventanaDias,
            @Value("${app.io.colas-ventana-dias:30}") int colasVentanaDias,
            @Value("${app.io.tiempo-entrega-dias:2}") int tiempoEntregaDias,
            @Value("${app.io.costo-pedido:30}") double costoPedido,
            @Value("${app.io.tasa-mantenimiento:0.20}") double tasaMantenimiento,
            @Value("${app.io.costo-insumo-defecto:15}") double costoInsumoDefecto,
            @Value("${app.io.nivel-servicio:0.95}") double nivelServicio,
            @Value("${app.io.recepcion.tasa-servicio:20}") double tasaServicio,
            @Value("${app.io.recepcion.espera-objetivo-min:3}") double esperaObjetivoMin,
            @Value("${app.io.recepcion.servidores:0}") int servidoresConfig) {
        this.eoq = eoq;
        this.reorden = reorden;
        this.colas = colas;
        this.informes = informes;
        this.ventanaDias = Math.max(7, ventanaDias);
        this.colasVentanaDias = Math.max(1, colasVentanaDias);
        this.tiempoEntregaDias = Math.max(1, tiempoEntregaDias);
        this.costoPedido = costoPedido;
        this.tasaMantenimiento = tasaMantenimiento;
        this.costoInsumoDefecto = costoInsumoDefecto;
        this.nivelServicio = nivelServicio;
        this.tasaServicio = tasaServicio;
        this.esperaObjetivoMin = esperaObjetivoMin;
        this.servidoresConfig = servidoresConfig;
    }

    // ------------------------------------------------------------------ API

    @Transactional(readOnly = true)
    public Panel panel() {
        List<Recomendacion> lista = new ArrayList<>();
        lista.addAll(inventarioBar());
        lista.addAll(inventarioInsumos());
        lista.addAll(colasRecepcion());
        lista.sort(Comparator.comparingInt((Recomendacion r) -> peso(r.severidad()))
                .thenComparing(Recomendacion::titulo));

        Map<String, Long> resumen = new LinkedHashMap<>();
        for (String s : List.of("ALTA", "MEDIA", "BAJA", "INFO")) {
            resumen.put(s, lista.stream().filter(r -> r.severidad().equals(s)).count());
        }
        InformeIa ia = informes.findFirstByOrderByGeneradoEnDesc()
                .map(i -> new InformeIa(i.getGeneradoEn(), i.getOrigen(), actualizarTituloResumen(i.getResumen())))
                .orElse(null);
        return new Panel(LocalDateTime.now(), ventanaDias, colasVentanaDias, supuestos(), resumen, lista, ia);
    }

    @Transactional
    public InformeIa guardarInforme(String resumen, String origen) {
        IoInforme i = new IoInforme();
        i.setResumen(actualizarTituloResumen(resumen.trim()));
        i.setOrigen(origen);
        i = informes.save(i);
        return new InformeIa(i.getGeneradoEn(), i.getOrigen(), i.getResumen());
    }

    private static String actualizarTituloResumen(String resumen) {
        return resumen.replaceFirst(
                "(?i)^\\s*Resumen ejecutivo de Investigación Operativa para Gold's Gym\\.",
                "Resumen general para Gold's Gym.");
    }

    // ------------------------------------------------------------ inventario

    private record Articulo(String clave, String nombre, double stock, double minimo,
                            double costoUnit, Map<LocalDate, Double> consumo) {}

    private List<Recomendacion> inventarioBar() {
        LocalDateTime desde = LocalDate.now().minusDays(ventanaDias - 1L).atStartOfDay();
        List<Object[]> filas = em.createQuery(
                "select d.producto.id, d.pedido.fechaPedido, d.cantidad from PedidoBarDetalle d "
                        + "where d.pedido.fechaPedido >= :desde", Object[].class)
                .setParameter("desde", desde).getResultList();
        Map<Long, Map<LocalDate, Double>> consumo = new HashMap<>();
        for (Object[] f : filas) {
            acumular(consumo, ((Number) f[0]).longValue(), ((LocalDateTime) f[1]).toLocalDate(),
                    ((Number) f[2]).doubleValue());
        }
        List<ProductoBar> productos = em.createQuery(
                "select p from ProductoBar p where p.estado = :e", ProductoBar.class)
                .setParameter("e", (byte) 1).getResultList();
        List<Articulo> arts = new ArrayList<>();
        for (ProductoBar p : productos) {
            arts.add(new Articulo("bar-" + p.getId(), p.getNombre(),
                    p.getStock() == null ? 0 : p.getStock(), 0,
                    p.getPrecio() == null ? 0 : p.getPrecio().doubleValue(),
                    consumo.getOrDefault(p.getId().longValue(), Map.of())));
        }
        return analizar(arts, "INVENTARIO_BAR", "productos del bar");
    }

    private List<Recomendacion> inventarioInsumos() {
        LocalDateTime desde = LocalDate.now().minusDays(ventanaDias - 1L).atStartOfDay();
        List<Object[]> filas = em.createQuery(
                "select m.item.id, m.fecha, m.cantidad from MovimientoInventario m "
                        + "where m.tipo = 'SALIDA' and m.fecha >= :desde", Object[].class)
                .setParameter("desde", desde).getResultList();
        Map<Long, Map<LocalDate, Double>> consumo = new HashMap<>();
        for (Object[] f : filas) {
            acumular(consumo, ((Number) f[0]).longValue(), ((LocalDateTime) f[1]).toLocalDate(),
                    ((Number) f[2]).doubleValue());
        }
        List<ItemInventario> items = em.createQuery(
                "select i from ItemInventario i where i.activo = true", ItemInventario.class).getResultList();
        List<Articulo> arts = new ArrayList<>();
        for (ItemInventario i : items) {
            arts.add(new Articulo("insumo-" + i.getId(), i.getNombre(),
                    i.getExistencia().doubleValue(), i.getMinimo().doubleValue(), 0,
                    consumo.getOrDefault(i.getId(), Map.of())));
        }
        return analizar(arts, "INVENTARIO_INSUMOS", "insumos");
    }

    private List<Recomendacion> analizar(List<Articulo> arts, String modulo, String etiqueta) {
        List<Recomendacion> out = new ArrayList<>();
        int sinConsumo = 0;
        for (Articulo a : arts) {
            double total = a.consumo().values().stream().mapToDouble(Double::doubleValue).sum();
            if (total <= 0) { sinConsumo++; continue; }

            double d = total / ventanaDias;
            double sigma = desviacion(a.consumo(), d);
            double costoUnit = a.costoUnit() > 0 ? a.costoUnit() : costoInsumoDefecto;
            try {
                CalcularEoqRespuesta e = eoq.calcular(new CalcularEoqRequest(
                        d * 365.0, costoPedido, costoUnit * tasaMantenimiento));

                int stockEntero = (int) Math.max(0, Math.min(Integer.MAX_VALUE, Math.floor(a.stock())));
                InventarioProbabilisticoRequest q = new InventarioProbabilisticoRequest();
                q.setDemandaDiaria(d);
                q.setDesviacionDiaria(sigma);
                q.setTiempoEntregaDias((double) tiempoEntregaDias);
                q.setNivelServicio(nivelServicio);
                q.setStockActual(stockEntero);
                InventarioProbabilisticoRespuesta p = reorden.calcular(q);

                double cobertura = a.stock() / d;
                long eoqUnid = e.cantidadSugeridaUnidades();
                int rop = p.getPuntoReordenUnidades();
                String sev = null;
                if (a.stock() <= p.getDemandaDuranteEntrega()) sev = "ALTA";
                else if (Boolean.TRUE.equals(p.getRequiereReposicion())) sev = "MEDIA";
                else if (a.stock() > rop + 2.0 * eoqUnid) sev = "BAJA";
                if (sev == null) continue;

                Map<String, Object> datos = new LinkedHashMap<>();
                datos.put("stockActual", r2(a.stock()));
                datos.put("consumoDiario", r2(d));
                datos.put("desviacionDiaria", r2(sigma));
                datos.put("coberturaDias", r2(cobertura));
                datos.put("puntoReorden", rop);
                datos.put("stockSeguridad", p.getStockSeguridadUnidades());
                datos.put("eoqUnidades", eoqUnid);
                datos.put("pedidosPorAnio", r2(e.pedidosPorAnio()));
                datos.put("diasEntrePedidos", r2(e.diasEntrePedidos()));
                datos.put("costoAnualRelevante", r2(e.costoAnualRelevante()));

                String titulo, detalle, accion;
                if (sev.equals("BAJA")) {
                    titulo = "Sobreinventario: " + a.nombre();
                    detalle = "Stock " + fmt(a.stock()) + " supera el punto de reorden (" + rop
                            + ") más dos lotes EOQ. Cobertura estimada: " + fmt(cobertura) + " días.";
                    accion = "No hagas nuevos pedidos hasta acercarte al punto de reorden.";
                } else {
                    long cantidad = Math.max(eoqUnid, rop - stockEntero);
                    datos.put("cantidadSugerida", cantidad);
                    titulo = (sev.equals("ALTA") ? "Reponer YA: " : "Reponer: ") + a.nombre();
                    detalle = "Stock " + fmt(a.stock()) + " <= punto de reorden " + rop
                            + ". Consumo ~" + fmt(d) + "/día; cobertura ~" + fmt(cobertura)
                            + " días (entrega " + tiempoEntregaDias + " días)."
                            + (a.minimo() > 0 && a.stock() <= a.minimo() ? " Además está bajo el mínimo configurado." : "");
                    accion = "Pedir aproximadamente " + cantidad + " unidades (EOQ " + eoqUnid + ").";
                }
                out.add(new Recomendacion(a.clave(), modulo, sev, titulo, detalle, accion, datos));
            } catch (ResponseStatusException ex) {
                LOG.warn("IO: no se pudo calcular {} ({}): {}", a.nombre(), a.clave(), ex.getReason());
            }
        }
        if (sinConsumo > 0) {
            out.add(new Recomendacion(modulo + "-sin-consumo", modulo, "INFO",
                    sinConsumo + " " + etiqueta + " sin consumo en " + ventanaDias + " días",
                    "No se calculó EOQ ni punto de reorden porque no hay demanda registrada.",
                    "Verifica si siguen vigentes o si faltan registros de ventas/salidas.",
                    Map.of("articulos", sinConsumo)));
        }
        return out;
    }

    // ---------------------------------------------------------------- colas

    private List<Recomendacion> colasRecepcion() {
        LocalDate desde = LocalDate.now().minusDays(colasVentanaDias - 1L);
        List<LocalDateTime> entradas = em.createQuery(
                "select a.horaEntrada from Asistencia a where a.fecha >= :desde", LocalDateTime.class)
                .setParameter("desde", desde).getResultList();
        if (entradas.isEmpty()) {
            return List.of(new Recomendacion("recepcion-sin-datos", "RECEPCION", "INFO",
                    "Sin asistencias para analizar recepción",
                    "No hay ingresos registrados en los últimos " + colasVentanaDias + " días.",
                    "Registra asistencias para estimar la carga en recepción.", Map.of()));
        }
        Set<LocalDate> dias = new HashSet<>();
        int[] porHora = new int[24];
        for (LocalDateTime t : entradas) { dias.add(t.toLocalDate()); porHora[t.getHour()]++; }

        int pico = 0;
        for (int h = 1; h < 24; h++) if (porHora[h] > porHora[pico]) pico = h;
        double lambda = porHora[pico] / (double) dias.size();

        long recep = em.createQuery(
                "select count(u) from Usuario u where u.rol = :r and u.activo = true", Long.class)
                .setParameter("r", Rol.RECEPCIONISTA).getSingleResult();
        int actual = servidoresConfig > 0 ? servidoresConfig : (int) Math.max(1, recep);

        int requerido = 20;
        ColasRespuesta conRequerido = null;
        for (int c = 1; c <= 20; c++) {
            ColasRespuesta r = evaluar(lambda, c);
            if (r != null && r.getTiempoPromedioColaMinutos() <= esperaObjetivoMin) {
                requerido = c; conRequerido = r; break;
            }
        }
        ColasRespuesta m = evaluar(lambda, actual);

        Map<String, Object> datos = new LinkedHashMap<>();
        datos.put("horaPico", String.format("%02d:00", pico));
        datos.put("llegadasPorHoraEnPico", r2(lambda));
        datos.put("tasaServicioSupuesta", tasaServicio);
        datos.put("servidoresActuales", actual);
        datos.put("servidoresRecomendados", requerido);
        datos.put("esperaObjetivoMin", esperaObjetivoMin);
        datos.put("diasAnalizados", dias.size());
        if (m != null) {
            datos.put("utilizacion", r2(m.getUtilizacion()));
            datos.put("esperaPromedioMin", r2(m.getTiempoPromedioColaMinutos()));
            datos.put("probabilidadEsperar", r2(m.getProbabilidadEsperar()));
        }

        String sev, titulo, detalle, accion;
        String hora = String.format("%02d:00", pico);
        if (m == null) {
            sev = "ALTA";
            titulo = "Recepción saturada en hora pico (" + hora + ")";
            detalle = "Con " + actual + " servidor(es) la demanda estimada (" + fmt(lambda)
                    + " ingresos/h) supera la capacidad (" + fmt(actual * tasaServicio) + "/h): la cola crece sin control.";
            accion = "Refuerza recepción con " + (requerido - actual) + " persona(s) más en ese horario.";
        } else if (m.getTiempoPromedioColaMinutos() > esperaObjetivoMin) {
            sev = m.getTiempoPromedioColaMinutos() > 2 * esperaObjetivoMin ? "ALTA" : "MEDIA";
            titulo = "Espera elevada en recepción a las " + hora;
            detalle = "Espera estimada " + fmt(m.getTiempoPromedioColaMinutos()) + " min (objetivo "
                    + fmt(esperaObjetivoMin) + " min), utilización " + fmt(m.getUtilizacion() * 100) + "%.";
            accion = "Pasar de " + actual + " a " + requerido + " servidores en hora pico"
                    + (conRequerido != null ? " (espera ~" + fmt(conRequerido.getTiempoPromedioColaMinutos()) + " min)." : ".");
        } else if (actual > requerido && actual >= 2) {
            sev = "BAJA";
            titulo = "Capacidad de recepción holgada";
            detalle = "Con " + requerido + " servidor(es) ya se cumple el objetivo de espera en el pico (" + hora + ").";
            accion = "Considera reasignar personal fuera de las horas pico.";
        } else {
            sev = "INFO";
            titulo = "Atención en recepción adecuada";
            detalle = "En la hora pico (" + hora + ") la espera estimada es " + fmt(m.getTiempoPromedioColaMinutos()) + " min.";
            accion = "Sin cambios necesarios por ahora.";
        }
        return List.of(new Recomendacion("recepcion-pico", "RECEPCION", sev, titulo, detalle, accion, datos));
    }

    private ColasRespuesta evaluar(double lambda, int c) {
        if (lambda >= c * tasaServicio) return null;
        ColasRequest r = new ColasRequest();
        r.setTasaLlegadas(lambda);
        r.setTasaServicio(tasaServicio);
        r.setServidores(c);
        r.setClientes(0);
        return colas.calcular(r);
    }

    // -------------------------------------------------------------- helpers

    private List<String> supuestos() {
        return List.of(
                "Demanda y desviación diaria medidas de los últimos " + ventanaDias + " días (pedidos del bar y salidas de insumos).",
                "Costo por pedido " + costoPedido + " Bs, costo de mantener " + Math.round(tasaMantenimiento * 100)
                        + "% anual del costo unitario, entrega " + tiempoEntregaDias + " días, nivel de servicio "
                        + Math.round(nivelServicio * 100) + "% (configurables en application.properties, prefijo app.io.*).",
                "En el bar se usa el precio de venta como costo unitario; en insumos, " + costoInsumoDefecto + " Bs por unidad (no hay costo en la BD).",
                "Se cuentan todos los pedidos del bar sin distinguir su estado.",
                "Recepción: llegadas medidas de asistencias reales (" + colasVentanaDias + " días); la tasa de servicio ("
                        + tasaServicio + " clientes/h por persona) es un supuesto, no una medición.",
                "Son estimaciones matemáticas, no datos medidos en tiempo real.");
    }

    private void acumular(Map<Long, Map<LocalDate, Double>> m, long id, LocalDate dia, double cant) {
        m.computeIfAbsent(id, k -> new HashMap<>()).merge(dia, cant, Double::sum);
    }

    private double desviacion(Map<LocalDate, Double> consumo, double media) {
        double ss = 0;
        LocalDate hoy = LocalDate.now();
        for (int i = 0; i < ventanaDias; i++) {
            double x = consumo.getOrDefault(hoy.minusDays(i), 0.0);
            ss += (x - media) * (x - media);
        }
        return Math.sqrt(ss / (ventanaDias - 1));
    }

    private int peso(String s) {
        return switch (s) { case "ALTA" -> 0; case "MEDIA" -> 1; case "BAJA" -> 2; default -> 3; };
    }

    private double r2(double v) { return Math.round(v * 100.0) / 100.0; }

    private String fmt(double v) { return String.format(Locale.ROOT, "%.1f", v); }
}